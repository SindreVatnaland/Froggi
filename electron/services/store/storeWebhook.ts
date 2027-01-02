import Store from 'electron-store';
import type { WebhookProfile } from '../../../frontend/src/lib/models/types/webhook';
import { hideWebhook, secretsIn, TYPED_LOOK, typedGoes, TypedSecrets, webhookProblems, webhookRequest } from '../../../frontend/src/lib/utils/secrets';
import { isEqual, omitBy } from 'lodash';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { MessageHandler } from '../messageHandler';
import { SecretService } from '../secretService';
import { SqliteOrm } from '../sqlite/initiSqlite';
import { WebhookProfileEntity } from '../sqlite/entities/automation/automationEntities';

const LEGACY_PROFILES_KEY = 'webhook.profiles';
const ENABLED_KEY = 'webhook.enabled';
const MIGRATED_KEY = 'migrations.webhookProfilesSqlite';

/**
 * Webhook profiles live in SQLite (WebhookProfileEntity); kept in memory for the synchronous callers
 * (webhookService dispatch). The global on/off switch stays in electron-store. Profiles saved by
 * older versions in electron-store are copied over once. Tokens and private addresses in them become secrets.
 */
@singleton()
export class ElectronWebhookStore {
	private profiles: WebhookProfile[] = [];

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(SqliteOrm) private sqlite: SqliteOrm,
		@inject(delay(() => SecretService)) private secrets: SecretService,
	) {
		this.log.info('Initializing Webhook Store');
		this.secrets.usedNames.push(() => secretsIn(this.profiles.map(webhookRequest)));
		this.initEventListeners();
		void this.load();
	}

	private repo() {
		return this.sqlite.getRepository(WebhookProfileEntity);
	}

	private async load() {
		await this.sqlite.initializing;
		try {
			if (!this.store.get(MIGRATED_KEY)) {
				const legacy = (this.store.get(LEGACY_PROFILES_KEY) ?? []) as WebhookProfile[];
				for (const p of legacy) await this.repo().save(this.repo().create({ ...p, id: p.id || crypto.randomUUID() }));
				this.store.set(MIGRATED_KEY, true);
				if (legacy.length) this.log.info(`Moved ${legacy.length} webhook profile(s) to SQLite`);
			}
			this.profiles = ((await this.repo().find()) ?? []) as WebhookProfile[];
			await this.hideOldSecrets();
		} catch (err) {
			this.log.error('Could not load webhook profiles:', err);
			this.profiles = (this.store.get(LEGACY_PROFILES_KEY) ?? []) as WebhookProfile[];
		}
		this.messageHandler.sendMessage('WebhookProfiles', this.profiles);
	}

	/** Profiles from before secrets still hold tokens as text, and so does the copy an older version left behind. */
	private async hideOldSecrets() {
		const hidden = this.profiles.map((p) => this.hide(p));
		const old = hidden.filter((p, i) => JSON.stringify(p) !== JSON.stringify(this.profiles[i]));
		for (const p of old) await this.repo().save(this.repo().create(p));
		this.profiles = hidden;
		if (old.length) void this.sqlite.forgetOldText();
		this.store.delete(LEGACY_PROFILES_KEY as never);
	}

	private hide(profile: WebhookProfile): WebhookProfile {
		return hideWebhook(profile, this.secrets.putAway, this.secrets.list());
	}

	getProfiles(): WebhookProfile[] {
		return this.profiles;
	}

	setProfile(profile: WebhookProfile): WebhookProfile {
		const saved = this.hide({ ...profile, id: profile.id || crypto.randomUUID() });
		const idx = this.profiles.findIndex((p) => p.id === saved.id);
		this.profiles = idx >= 0 ? this.profiles.map((p, i) => (i === idx ? saved : p)) : [...this.profiles, saved];
		void this.repo().save(this.repo().create(saved)).catch((err) => this.log.error('Saving webhook profile failed:', err));
		this.messageHandler.sendMessage('WebhookProfiles', this.profiles);
		return saved;
	}

	// ── The form that is open in Froggi's window ─────────────────────────────────────────────────────
	private form: WebhookProfile | null = null;
	/** The same as the person left it last, without what an AI filled in since. */
	private own: WebhookProfile | null = null;
	/** The form as each kind of AI read it last. */
	private read = new Map<string, WebhookProfile>();
	private typed = new TypedSecrets();

	/** For an AI: what is typed there, without the values of passwords. */
	readForm(caller: string): WebhookProfile | null {
		if (!this.form) return null;
		this.read.set(caller, this.form);
		return hideWebhook(this.form, this.typed.hide, [], true);
	}

	/** Is this the one in the form? A new one has no id yet. */
	isInForm = (id?: string) => !!this.form && (id === 'new' ? '' : (id ?? '')) === this.form.id;

	/** An AI fills in the open form. What the person wrote since it read it stays (`kept`). `use`: it saves it too, because they said so. */
	fillForm(input: Partial<WebhookProfile>, { caller, by, use }: { caller: string; by: string; use: boolean }) {
		const form = this.form!, read = this.read.get(caller), given = this.typed.back(input);
		const theirs = (key: keyof WebhookProfile) => !isEqual(form[key], given[key]) && (read?.id === form.id ? !isEqual(read[key], form[key]) : typeof form[key] === 'string' ? !!form[key] : key === 'events' && !!form.events.length);
		const kept = (Object.keys(given) as (keyof WebhookProfile)[]).filter(theirs);
		const changes: Partial<WebhookProfile> = omitBy(given, (value, key) => kept.includes(key as keyof WebhookProfile) || isEqual(value, form[key as keyof WebhookProfile]));
		const filled = { ...form, ...changes }, hide = (p: WebhookProfile) => hideWebhook(p, this.typed.hide, [], true);
		const goes = typedGoes([webhookRequest(hide(filled))], [webhookRequest(hide(this.own ?? form))], [webhookRequest(hide(form))]);
		if (goes === 'moved' || this.typed.shows(input, hide({ ...form, ...given }))) return null;
		const missing = [...webhookProblems(filled), ...(use && goes === 'look' ? [TYPED_LOOK] : [])], isSaved = use && !missing.length;
		this.messageHandler.sendHostMessage('WebhookFilled', { changes, by, isSaved });
		this.form = isSaved ? null : filled;
		this.read.set(caller, filled);
		return { profile: isSaved ? this.setProfile(filled) : filled, isSaved, kept, missing };
	}

	deleteProfile(id: string) {
		this.profiles = this.profiles.filter((p) => p.id !== id);
		void this.repo().delete({ id }).catch((err) => this.log.error('Deleting webhook profile failed:', err));
		this.messageHandler.sendMessage('WebhookProfiles', this.profiles);
	}

	getEnabled(): boolean {
		return (this.store.get(ENABLED_KEY) ?? true) as boolean;
	}

	setEnabled(enabled: boolean) {
		this.store.set(ENABLED_KEY, enabled);
		this.messageHandler.sendMessage('WebhooksEnabled', enabled);
	}

	private initEventListeners() {
		this.clientEmitter.on('SetWebhookProfile', (profile) => {
			this.setProfile(profile);
		});
		this.clientEmitter.on('WebhookEdit', (form) => {
			if (!isEqual(form, this.form)) this.own = form;
			this.form = form;
		});
		this.clientEmitter.on('DeleteWebhookProfile', (id) => {
			this.deleteProfile(id);
		});
		this.clientEmitter.on('SetWebhooksEnabled', (enabled) => {
			this.setEnabled(enabled);
		});
	}
}
