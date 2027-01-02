import { delay, inject, singleton } from 'tsyringe';
import { safeStorage } from 'electron';
import type Store from 'electron-store';
import type { ElectronLog } from 'electron-log';
import { debounce, escape, escapeRegExp, isPlainObject, mapKeys } from 'lodash';
import { scopedLog } from '../utils/logger';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { NotificationType } from '../../frontend/src/lib/models/enum';
import type { FlowOAuth } from '../../frontend/src/lib/models/types/flow';
import { fillSecrets, looksRandom, nameFor, needWords, secretKey, secretProblem, siteOf, sitesWith, type PutAway, type SecretInfo, type SecretSite } from '../../frontend/src/lib/utils/secrets';
import { MessageHandler } from './messageHandler';

const KEY = 'secrets';
/** The longest answer a flow saves. */
const MOST_BYTES = 1_000_000;

interface Secret {
	value: string;
	sites: string[];
	own?: string | null;
}
/** A value however a site writes its signs: as they are, in an address (%2F, + for a space, and a space for a +), in JSON, also twice
 *  (\/, \u002f), or in HTML (&#47;, &quot;). */
const inAnyForm = (value: string) =>
	new RegExp([...value].map((sign) => {
		if (/\w/.test(sign)) return sign;
		const code = sign.codePointAt(0)!, inJson = sign.split('').map((unit) => `\\\\{1,3}u${unit.charCodeAt(0).toString(16).padStart(4, '0')}`).join('');
		const forms = [`\\\\{0,3}${escapeRegExp(sign)}`, inJson, Buffer.from(sign).toString('hex').replace(/../g, '%$&'), escapeRegExp(escape(sign)), `&#0*${code};`, `&#x0*${code.toString(16)};`];
		return `(?:${[...forms, ...(sign === ' ' ? ['\\+'] : sign === '+' ? [' '] : [])].join('|')})`;
	}).join(''), 'gi');
/** An address, with what `secret` gives in the place of each of its secrets. */
type Address = (secret: (name: string) => string) => string;
interface Login {
	token: string;
	until: number;
}

/** A secret that may not go there (yet). `secret` = what the person can allow. */
export class NotAllowed extends Error {
	constructor(readonly secret?: SecretSite) {
		super(secret ? needWords({ name: secret.name, added: true, sites: [secret.site] }) : `A secret can't be a part of the site's name. Put a "/" after the site, or make the whole address the secret`);
	}
}

/**
 * The secrets of flows and webhooks ({{secret.name}}, utils/secrets.ts). Values are encrypted with the computer's own
 * password store and never leave this process, except in the request itself (SecretRequest): everybody else, also Froggi's
 * own window, only gets names and sites.
 */
@singleton()
export class SecretService {
	/** By name. `value` is encrypted (base64), '' = this computer can't encrypt it (see `unsaved`). */
	private stored: Map<string, Secret>;
	/** What this computer can't encrypt: until Froggi closes, never written down. */
	private unsaved = new Map<string, string>();
	/** Couldn't be decrypted: another computer or user, or the person said no. Kept, the next start tries again. */
	private unreadable = new Set<string>();
	private logins = new Map<string, Login>();
	/** The names flows and webhooks use, also of secrets that aren't added yet. A new secret never gets one of those by itself. */
	readonly usedNames: (() => string[])[] = [];

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('ClientEmitter') clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
	) {
		this.log = scopedLog(this.log, 'Secrets');
		this.stored = new Map(Object.entries((this.store.get(KEY) ?? {}) as Record<string, Secret>));
		// All three only from Froggi's own window (HOST_ONLY_TOPICS).
		clientEmitter.on('SecretSave', (name, value, sites) => {
			const problem = secretProblem(name, value);
			if (problem) this.messageHandler.sendHostMessage('Notification', problem, NotificationType.Warning, 5000);
			else {
				this.save(name, value, sites);
				if (this.unsaved.has(name)) this.messageHandler.sendHostMessage('Notification', `This computer can't store "${name}" safely, so Froggi keeps it until you close it.`, NotificationType.Warning, 8000);
			}
		});
		clientEmitter.on('SecretAllow', (name, site) => this.allow(name, site));
		clientEmitter.on('SecretDelete', (name) => this.remove(name));
	}

	list(): SecretInfo[] {
		return [...this.stored]
			.map(([name, { value, sites, own }]) => ({ name, sites, own, added: this.unsaved.has(name) || (!!value && !this.unreadable.has(name)) }))
			.sort((a, b) => a.name.localeCompare(b.name));
	}

	/** Names that are taken, also by a flow or webhook that still waits for its secret. */
	takenNames(): string[] {
		return [...this.stored.keys(), ...this.usedNames.flatMap((names) => names())];
	}

	/** null = no password store on this computer, or the person said no when it asked. */
	private encrypt(text: string): string | null {
		try {
			return safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(text).toString('base64') : null;
		} catch (err) {
			this.log.warn('This computer did not encrypt a secret:', err);
			return null;
		}
	}

	/** Text with typed passwords in it that isn't saved yet (a flow's draft). null = this computer can't encrypt. */
	lock = (text: string) => this.encrypt(text);
	unlock(locked: string): string | null {
		try {
			return safeStorage.decryptString(Buffer.from(locked, 'base64'));
		} catch {
			return null;
		}
	}

	save(name: string, value: string, sites: string[], locked = this.encrypt(value.trim())) {
		const text = value.trim();
		const all = sitesWith(text, sites, this.stored.get(name));
		this.unsaved.delete(name);
		this.unreadable.delete(name);
		if (!locked) this.unsaved.set(name, text);
		this.stored.set(name, { value: locked ?? '', sites: all, own: siteOf(text) });
		this.changed();
	}

	allow(name: string, site: string) {
		const secret = this.stored.get(name);
		const origin = siteOf(site);
		if (!secret || !origin || secret.sites.includes(origin)) return;
		secret.sites = [...secret.sites, origin];
		this.changed();
	}

	remove(name: string) {
		this.unsaved.delete(name);
		this.unreadable.delete(name);
		if (this.stored.delete(name)) this.changed();
	}

	private changed() {
		this.store.set(KEY, Object.fromEntries(this.stored));
		this.messageHandler.sendMessage('Secrets', this.list());
	}

	private valueOf(name: string): string | null {
		const unsaved = this.unsaved.get(name);
		const stored = this.stored.get(name)?.value;
		if (unsaved || !stored) return unsaved ?? null;
		try {
			return safeStorage.decryptString(Buffer.from(stored, 'base64'));
		} catch {
			if (!this.unreadable.has(name)) {
				this.unreadable.add(name);
				this.log.warn(`"${name}" can't be decrypted on this computer`);
				this.messageHandler.sendMessage('Secrets', this.list());
			}
			return null;
		}
	}

	private open = (name: string): Secret => {
		const value = this.valueOf(name);
		if (!value) throw new Error(needWords({ name, added: false, sites: [] }));
		const secret = this.stored.get(name)!;
		if (secret.own === undefined) {
			secret.own = siteOf(value); // kept since before beta.101
			this.changed();
		}
		return { ...secret, value };
	};

	/** For hideFlow / hideWebhook: a typed value becomes a secret, or gets the name of the one that holds it already. */
	readonly putAway: PutAway = (value, sites) => {
		if (/[\x00-\x1f\x7f]/.test(value)) return null;
		const same = [...this.stored].find(([name, secret]) => sites.every((s) => secret.sites.includes(s)) && this.valueOf(name) === value);
		if (same) return same[0];
		// Not encrypted it would be gone after a restart, so it stays in the flow, as before.
		const locked = this.encrypt(value);
		if (!locked) return null;
		const name = nameFor(sites[0], this.takenNames());
		this.save(name, value, sites, locked);
		this.fresh.push(name);
		this.tell();
		return name;
	};

	private fresh: string[] = [];
	private tell = debounce(() => {
		const names = this.fresh.splice(0).join(', ');
		this.messageHandler.sendHostMessage('Notification', `Stored safely: ${names}. From now on only the name is shown.`, NotificationType.Success, 8000, '/obs/secrets');
	}, 500);

	/** A web request that may hold secrets. `keys` = what else in it is nobody's business: it is taken out of the answer too. */
	request(keys: string[] = []): SecretRequest {
		return new SecretRequest(this.open, this.logins, keys);
	}
}

/**
 * One web request of a flow or webhook, and the only place that uses the values of secrets. The caller fills them in with
 * `inContent`, `send` in the address. It refuses a site that one of them may not go to, and what comes back has their
 * names where it repeats their values.
 */
export class SecretRequest {
	private used = new Map<string, Secret>();
	private follow = true;

	constructor(
		private open: (name: string) => Secret,
		private logins: Map<string, Login>,
		/** Taken out of the answer like the secrets: other keys, and what is made from a secret (an access token, a Basic sign-in). */
		private made: string[] = [],
	) {}

	private inAddress = (name: string): string => {
		const secret = this.open(name);
		this.used.set(name, secret);
		return secret.value;
	};

	/** In the body or a header. When a site sends the request on, those would go along to the next one: it isn't sent on. */
	readonly inContent = (name: string): string => {
		this.follow = false;
		return this.inAddress(name);
	};

	/** Returns the answer in short. Throws when it isn't a good one. `answered` gets all of it first, a bad one too: JSON as it
	 *  is, else text, and null when it is neither (a picture, a file, nothing). */
	async send(
		to: Address,
		{ method, headers = {}, body, bearerToken, oauth, seconds = 5, answered }: { method: string; headers?: Record<string, string>; body?: string | FormData; bearerToken?: string; oauth?: FlowOAuth; seconds?: number; answered?: (status: number, value: unknown) => void },
	): Promise<string> {
		const address = to(this.inAddress);
		const other = to(() => 'x');
		// Nor does a file or another key go along to the next site.
		const follow = this.follow && !(body instanceof FormData) && !this.made.some((key) => `${body}${Object.values(headers)}`.includes(key));
		let signal: AbortSignal | undefined;
		const call = async (newLogin: boolean) => {
			signal = AbortSignal.timeout(seconds * 1000);
			const bearer = oauth ? '' : fillSecrets(bearerToken, this.inAddress);
			this.check(address, other);
			const token = oauth ? await this.login(oauth, address, other, newLogin, signal) : bearer;
			return fetch(address, { method, headers: { ...(token && { Authorization: `Bearer ${token}` }), ...headers }, body, signal, redirect: follow ? 'follow' : 'manual' });
		};
		try {
			let res = await call(false);
			// The access token ran out or was taken back: a new one, and once more.
			if (res.status === 401 && oauth) res = await call(true);
			const whole = (answered ? await textOf(res) : await res.text().catch(() => '')) ?? '';
			const value = answered || this.values().length ? this.read(whole) : whole;
			answered?.(res.status, value === '' ? null : value);
			if (!follow && res.status >= 300 && res.status < 400) throw new Error(`${res.status} ${res.statusText}: this address sends on to another one. Use that one instead.`);
			const text = (typeof value === 'string' ? value : JSON.stringify(value)).slice(0, 500);
			const answer = `${res.status} ${this.clean(res.statusText)}${text ? `: ${text}` : ''}`;
			if (!res.ok) throw new Error(answer);
			return answer;
		} catch (err) {
			if (err instanceof NotAllowed) throw err;
			// "fetch failed" says nothing by itself: with what the computer says (ECONNREFUSED = nothing there answers).
			const { message = String(err), cause } = err as { message?: string; cause?: { code?: string } };
			throw new Error(signal?.aborted ? `No answer within ${seconds}s` : this.clean(cause?.code ? `${message} (${cause.code})` : message));
		}
	}

	/**
	 * The words only name a site that no secret is a part of: with other text in their place (`other`) it stays the same. Or
	 * the own site of a whole address, which everybody sees anyway.
	 */
	private check(address: string, other: string) {
		const site = siteOf(address);
		if (!site) throw new Error('That is no web address. It has to start with http:// or https://');
		const isSeen = site === siteOf(other) || [...this.used.values()].some(({ own }) => own === site);
		for (const [name, { sites }] of this.used) if (!sites.includes(site)) throw new NotAllowed(isSeen ? { name, site } : undefined);
	}

	/** An OAuth 2 access token (client credentials), kept until shortly before it runs out. */
	private async login(oauth: FlowOAuth, address: string, other: string, again: boolean, signal: AbortSignal): Promise<string> {
		const own = new SecretRequest(this.open, this.logins);
		const [tokenUrl, clientId, clientSecret, scope] = [oauth.tokenUrl, oauth.clientId, oauth.clientSecret, oauth.scope?.trim()].map((text) => fillSecrets(text, own.inContent));
		own.check(tokenUrl, fillSecrets(oauth.tokenUrl, () => 'x'));
		// From here they are this request's too. Checked with a token at hand as well: it opens what the secret opens, so it only
		// goes where the secret may go. And their values are taken out of what the address answers.
		for (const [name, secret] of own.used) this.used.set(name, secret);
		this.check(address, other);
		const key = JSON.stringify([tokenUrl, clientId, clientSecret, scope, oauth.credentials]);
		const known = this.logins.get(key);
		if (!again && known && known.until > Date.now()) {
			this.made.push(known.token);
			return known.token;
		}
		const basic = oauth.credentials === 'basic' && Buffer.from(`${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`).toString('base64');
		if (basic) [own, this].forEach((r) => r.made.push(basic));
		try {
			const res = await fetch(tokenUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json', ...(basic && { Authorization: `Basic ${basic}` }) },
				body: new URLSearchParams({ grant_type: 'client_credentials', ...(scope && { scope }), ...(!basic && { client_id: clientId, client_secret: clientSecret }) }).toString(),
				signal,
				redirect: own.follow ? 'follow' : 'manual',
			});
			const data = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
			if (!res.ok || !data.access_token) throw new Error(`OAuth token request failed: ${res.status} ${data.error_description || data.error || res.statusText}`);
			this.logins.set(key, { token: data.access_token, until: Date.now() + Math.max(0, (data.expires_in ?? 3600) - 30) * 1000 });
			this.made.push(data.access_token);
			return data.access_token;
		} catch (err) {
			throw new Error(own.clean(err instanceof Error ? err.message : String(err)));
		}
	}

	private clean(text: string, values = this.values()): string {
		for (const [value, name] of values) text = text.replace(value, () => name);
		return text;
	}

	/** Every way a site may write a secret, and what stands there instead. */
	private values(): [RegExp, string][] {
		const values = [...this.used].flatMap(([name, { value }]) => [value, ...partsOf(value)].map((v) => [v, secretKey(name)]));
		values.push(...this.made.map((v) => [v, '•••']));
		return values
			.sort((a, b) => b[0].length - a[0].length)
			.map(([value, name]) => [inAnyForm(value), name]);
	}

	/** An answer as values. JSON is read before it is cleaned: a secret can stand in it as \u0061\u0062 or with \/, as a number and in a name. */
	private read(text: string): unknown {
		const values = this.values(), clean = (part: string) => this.clean(part, values);
		try {
			return JSON.parse(text, (_, value) => {
				if (typeof value === 'string') return clean(value);
				if (typeof value === 'number') return clean(String(value)) === String(value) ? value : clean(String(value));
				return isPlainObject(value) ? mapKeys(value, (_v, key) => clean(key)) : value;
			});
		} catch {
			return clean(text).trim(); // no JSON
		}
	}
}

/** What a site sends back, if it is text. null = a picture, a file. */
async function textOf(res: Response): Promise<string | null> {
	if (/^(image|audio|video)\//i.test(res.headers.get('content-type') ?? '')) {
		void res.body?.cancel().catch(() => undefined);
		return null;
	}
	const parts: Uint8Array[] = [];
	let size = 0;
	for await (const part of (res.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
		parts.push(part);
		if ((size += part.length) > MOST_BYTES) throw new Error('The answer is too long (over 1 MB)');
	}
	const bytes = Buffer.concat(parts);
	return bytes.includes(0) ? null : new TextDecoder().decode(bytes);
}

/** What a site may repeat of a secret that is a whole address: the way without the site, and its private parts. */
function partsOf(value: string): string[] {
	if (!siteOf(value)) return [];
	const { pathname, search } = new URL(value);
	return [pathname + search, pathname, ...`${pathname}${search}`.split(/[/?&=]/).filter(looksRandom)].filter((part) => part.length > 1);
}
