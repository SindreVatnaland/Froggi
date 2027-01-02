import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import { nativeImage } from 'electron';
import type { ElectronLog } from 'electron-log';
import type Store from 'electron-store';
import { NotificationType } from '../../../frontend/src/lib/models/enum';
import { CHAT_AIS, PHONE_ABILITIES, type ChatAi, type ChatModel, type ChatPhone, type PhoneAbility } from '../../../frontend/src/lib/models/types/chat';
import type { MessageEvents, TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { MOST_ATTACHED, MOST_ATTACHED_BYTES, reportFileKind, sizeInWords } from '../../../frontend/src/lib/utils/reportFiles';
import type { McpTokens } from '../mcp/mcpTokens';
import type { MessageHandler } from '../messageHandler';
import { Conversation, ENGINES, isAi, saidIn, shrink, type Message } from './conversation';
import type { ChatAccess, ChatQuestion } from './engine';
import type { ChatServers } from './servers';
import type { OwnChat } from './web';
import { attachedLine, freeName, type FilePart } from './files';

/** A phone that may use the chat. `hash` = its own id, as deviceAccess.ts tells it; `id` = made up, for the list in Settings. */
interface AllowedPhone {
	id: string;
	hash: string;
	name: string;
	since: number;
	/** The AI it picked. */
	ai?: ChatAi;
	/** Switched off for it in Settings. */
	without?: PhoneAbility[];
}
const KEY = 'chat.devices';
/** What is off for phones whose chat was taken away: it stays off for their buttons, and for the chat when they are let in again. */
const KEPT = 'chat.devicesWithout';
const AIS = Object.keys(CHAT_AIS) as ChatAi[];
const LONGEST_MESSAGE = 20_000;
/** Looking starts every AI's own program, so what it found counts for a while: shorter while none is ready, somebody may be signing in. */
const LOOK_AGAIN_MS = 5 * 60_000;
const NONE_READY_MS = 60_000;
/** What one phone's chat keeps of its files; the oldest go first. */
const MOST_KEPT_BYTES = 4 * MOST_ATTACHED_BYTES;
/** How long the computer shows that a phone asks. */
const TOAST_MS = 15_000;

/** What all chats share: the person's AIs, and what is picked and typed in for them at the computer. */
interface Shared {
	/** The one picked there. */
	readonly ai: ChatAi;
	/** An AI can do nothing here while Froggi's MCP server is off. */
	readonly mcpOn: boolean;
	access(ai: ChatAi): ChatAccess;
	picked(ai: ChatAi, models: ChatModel[]): Pick<ChatQuestion, 'model' | 'effort'>;
	readonly memory: { words(): string | Promise<string>; look(): Promise<void> };
	readonly servers: Pick<ChatServers, 'used' | 'ready' | 'forAi'>;
	own(talk: Conversation, uses: () => { ai: ChatAi; models: ChatModel[] }, may: OwnChat['may']): OwnChat;
	allow(talk: Conversation, id: string, yes: boolean, always: boolean): void;
}

/**
 * The chat on phones: only on those somebody at the computer allowed. Every message is looked up here for the phone it came
 * from; messageHandler lets it this far only with the host password. Each phone has a conversation of its own, beside the
 * window's, and its AI can do the same (user, 2026-12-28). Nothing of it is in the database: it ends with Froggi.
 * Neither a phone's name nor its hash is ever logged. See .claude/rules/chat.md.
 */
export class PhoneChats {
	/** Those that asked and aren't allowed, by hash. One question each, a newer one takes its place. */
	private asking = new Map<string, { id: string; name: string; at: number; refused?: boolean }>();
	/** The open pages of each phone. */
	private pages = new Map<string, Set<string>>();
	private talks = new Map<string, Conversation>();
	/** What was attached on each phone, by name, for that phone's own answers. */
	private files = new Map<string, Map<string, { data: Buffer; isPhoto: boolean }>>();
	/** The models of each AI that was looked at; null = it can't answer. */
	private found = new Map<ChatAi, ChatModel[] | null>();
	private lookedAt = 0;
	private looking = false;

	constructor(
		private readonly shared: Shared,
		private readonly log: ElectronLog,
		private readonly store: Store,
		private readonly tokens: McpTokens,
		private readonly messageHandler: MessageHandler,
		clientEmitter: TypedEmitter,
		localEmitter: TypedEmitter,
	) {
		localEmitter.on('ChatFromPhone', (device, phone, topic, ...said) => this.hear(device, phone, topic, ...said));
		localEmitter.on('DeviceGone', (device) => {
			for (const [phone, pages] of this.pages) if (pages.delete(device) && !pages.size) this.pages.delete(phone);
		});
		localEmitter.on('PasswordChanged', () => this.stop()); // who doesn't know the new one is out
		clientEmitter.on('InitElectron', () => this.sendDevices());
		clientEmitter.on('ChatAccessAnswer', (id, yes) => this.decide(id, yes === true));
		clientEmitter.on('ChatAccessTake', (id) => this.takeAway(id));
		clientEmitter.on('ChatAccessSwitch', (id, ability, on) => this.setAbility(id, ability, on));
	}

	/** A switch for AIs in Settings was used. Without them nothing answers a phone, and it says why. */
	switched() {
		if (!this.shared.mcpOn) this.stop();
		for (const phone of this.pages.keys()) this.sendState(phone);
	}

	/** Ends every answer that is being written. */
	stop() {
		for (const talk of this.talks.values()) {
			talk.paused = true; // also for what waits
			talk.answer?.stop();
		}
	}

	/** An AI keeps its conversations in another place with another key: the next message tells it what was said so far. */
	keyChanged() {
		for (const talk of this.talks.values()) talk.aiId = null;
	}

	everyTalk = () => [...this.talks.values()];

	/** An AI was asked whether it can answer (null = no), also by the chat in the window: somebody signed in there, or typed in a key. */
	saw(ai: ChatAi, models: ChatModel[] | null) {
		this.found.set(ai, models);
		for (const phone of this.pages.keys()) this.sendState(phone);
	}

	private get allowed(): AllowedPhone[] {
		const stored = this.store.get(KEY);
		return Array.isArray(stored) ? stored : [];
	}

	isAllowed = (phone: string): boolean => this.allowed.some((p) => p.hash === phone);
	private get kept(): Record<string, PhoneAbility[]> {
		return (this.store.get(KEPT) ?? {}) as Record<string, PhoneAbility[]>;
	}
	isWithout = (phone: string, ability: PhoneAbility): boolean => !!(this.allowed.find((p) => p.hash === phone) ?? { without: this.kept[phone] }).without?.includes(ability);

	private hear(device: string, phone: string, topic?: string, value?: unknown, second?: unknown, third?: unknown) {
		this.pages.set(phone, (this.pages.get(phone) ?? new Set()).add(device));
		const allowed = this.allowed.find((p) => p.hash === phone);
		// It just arrived, maybe with a chat on its screen that ended with Froggi.
		if (allowed && !topic && !this.talks.get(phone)?.messages.length) this.messageHandler.sendInitMessage(device, 'ChatMessages', []);
		if (topic === 'ChatAccessAsk') this.askAccess(phone, value);
		else if (allowed && topic === 'ChatRequest') {
			this.send(phone, 'ChatMessages', this.talk(phone).messages);
			void this.look();
		} else if (allowed && topic === 'ChatSend') this.say(allowed, value, third);
		else if (allowed && topic === 'ChatWaiting') this.talk(phone).change(String(value), second, typeof third === 'string' ? third.trim().slice(0, LONGEST_MESSAGE) : undefined);
		else if (allowed && topic === 'ChatAllow') this.shared.allow(this.talk(phone), String(value), second === true, third === true);
		else if (allowed && topic === 'ChatStop') this.talk(phone).answer?.stop();
		else if (allowed && topic === 'ChatNew') {
			this.talk(phone).restart();
			this.files.delete(phone);
			this.send(phone, 'ChatMessages', []);
		} else if (allowed && topic === 'ChatPick') this.pick(allowed, value);
		this.sendState(phone);
	}

	private askAccess(phone: string, value: unknown) {
		const name = [...(typeof value === 'string' ? value : '').replace(/[\s\p{C}\p{Default_Ignorable_Code_Point}\u2800]+/gu, ' ').trim()].slice(0, 40).join(''); // nothing unseen
		const before = this.asking.get(phone);
		const isNew = !before || !!before.refused;
		if (!name || this.isAllowed(phone)) return;
		if (isNew) this.asking.delete(phone); // one that was refused is a new question, behind the others
		const again = isNew || Date.now() - before.at > TOAST_MS; // nobody saw the last one
		this.asking.set(phone, { id: isNew ? randomUUID() : before.id, name, at: again ? Date.now() : before.at });
		this.sendDevices();
		if (again) this.messageHandler.sendHostMessage('Notification', `${name} wants to use the chat`, NotificationType.Warning, TOAST_MS, '/');
	}

	/** No or Allow, from the window. */
	private decide(id: string, yes: boolean) {
		const [phone, question] = [...this.asking].find(([, q]) => q.id === id && !q.refused) ?? [];
		if (!phone || !question) return;
		if (yes) {
			this.asking.delete(phone);
			const { [phone]: without, ...others } = this.kept;
			this.store.set(KEY, [...this.allowed, { id, hash: phone, name: question.name, since: Date.now(), ...(without && { without }) } satisfies AllowedPhone]);
			if (without) this.store.set(KEPT, others);
		} else question.refused = true;
		this.log.info(`The chat on a phone was ${yes ? 'allowed' : 'refused'}`);
		this.sendDevices();
		this.sendState(phone);
	}

	private takeAway(id: string) {
		const { hash: phone, without } = this.allowed.find((p) => p.id === id) ?? {};
		if (!phone) return;
		if (without?.length) this.store.set(KEPT, { ...this.kept, [phone]: without });
		this.store.set(KEY, this.allowed.filter((p) => p.id !== id));
		this.talks.get(phone)?.restart();
		this.talks.delete(phone);
		this.files.delete(phone);
		this.log.info('The chat on a phone was taken away');
		this.sendDevices();
		this.send(phone, 'ChatMessages', []);
		this.sendState(phone);
	}

	private setAbility(id: string, ability: PhoneAbility, on: boolean) {
		if (!Object.hasOwn(PHONE_ABILITIES, ability)) return;
		this.store.set(KEY, this.allowed.map((p) => (p.id === id ? { ...p, without: [...(p.without ?? []).filter((a) => a !== ability), ...(on ? [] : [ability])] } : p)));
		this.sendDevices();
		const phone = this.allowed.find((p) => p.id === id)?.hash;
		if (phone) this.sendState(phone);
	}

	private pick(phone: AllowedPhone, ai: unknown) {
		if (!isAi(ai) || !this.found.get(ai) || this.talk(phone.hash).busy) return;
		this.store.set(KEY, this.allowed.map((p) => (p.id === phone.id ? { ...p, ai } : p)));
	}

	private talk(phone: string): Conversation {
		const before = this.talks.get(phone);
		if (before) return before;
		const talk: Conversation = new Conversation({
			log: this.log,
			store: this.store,
			send: (topic, ...payload) => this.send(phone, topic, ...payload),
			changed: () => this.sendState(phone),
			ready: () => this.allowed.some((p) => p.hash === phone && !!this.aisFor(p).ai),
			ask: (message) => this.ask(phone, message),
			token: () => this.tokens.temporary('phone', (name) => {
				const found = this.files.get(phone)?.get(name);
				return found ? { read: () => found.data, file: () => onDisk(name, found.data), picture: found.isPhoto ? asUrl(found.data) : undefined } : null;
			}, own),
		});
		const own = this.shared.own(talk, () => {
			const allowed = this.allowed.find((p) => p.hash === phone), ai = (allowed && this.aisFor(allowed).ai) ?? this.shared.ai;
			return { ai, models: this.found.get(ai) ?? [] };
		}, (ability) => !this.isWithout(phone, ability));
		this.talks.set(phone, talk);
		return talk;
	}

	/** A photo drawn anew, or a file that a report can take. null = neither: the page says so before it sends one. */
	private keep(phone: string, file: { name?: unknown; data?: unknown } | null): FilePart | null {
		const files = this.files.get(phone) ?? new Map();
		const name = freeName(String(file?.name).slice(-100), (taken) => files.has(taken)), kind = reportFileKind(name);
		let data: Buffer = Buffer.from(String(file?.data ?? ''), 'base64'), about = `${kind}, ${sizeInWords(data.length)}`;
		if (!kind) {
			const photo = nativeImage.createFromBuffer(data), { width, height } = photo.getSize();
			if (photo.isEmpty()) return null;
			[data, about] = [isPng(data) ? photo.toPNG() : photo.toJPEG(85), `image, ${width}×${height}`]; // a PNG can be see-through
		}
		if (!data.length || data.length > MOST_ATTACHED_BYTES) return null;
		this.files.set(phone, files.set(name, { data, isPhoto: !kind }));
		let bytes = [...files.values()].reduce((sum, kept) => sum + kept.data.length, 0);
		for (const [oldest, kept] of files) {
			if (bytes <= MOST_KEPT_BYTES) break;
			files.delete(oldest);
			bytes -= kept.data.length;
		}
		return { kind: 'file', name, about, ...(!kind && { picture: shrink(asUrl(data)) }) };
	}

	private say(phone: AllowedPhone, value: unknown, files: unknown) {
		const text = typeof value === 'string' ? value.trim().slice(0, LONGEST_MESSAGE) : '';
		if (!this.aisFor(phone).ai) return;
		const attached = (Array.isArray(files) ? files : []).slice(0, MOST_ATTACHED).flatMap((file) => this.keep(phone.hash, file) ?? []);
		if (text || attached.length) this.talk(phone.hash).say({ id: randomUUID(), text, attached });
	}

	private async ask(hash: string, message: Message) {
		const phone = this.allowed.find((p) => p.hash === hash)!, { ai } = this.aisFor(phone); // it is ready: `next` in conversation.ts asked
		if (!ai) return;
		const { attached, text } = message, talk = this.talk(hash);
		const models = this.found.get(ai) ?? [];
		const picked = this.shared.picked(ai, models);
		const wrong = await talk.ask({
			ai, ...picked, phone: true, blind: models.find((m) => m.id === picked.model)?.blind,
			said: saidIn(message),
			hears: [attachedLine(attached, true), text].filter(Boolean).join('\n\n'),
			ready: this.shared.servers.used && !phone.without?.includes('servers') ? this.shared.servers.ready() : undefined,
			access: () => ({ ...this.shared.access(ai), servers: phone.without?.includes('servers') ? [] : this.shared.servers.forAi() }),
			without: phone.without,
			knows: () => this.shared.memory.words(),
		});
		void this.shared.memory.look(); // it can have made an overlay or a flow
		if (!wrong) return;
		this.lookedAt = 0; // maybe signed out, or the program is gone
		void this.look();
	}

	/** Which AIs can answer now? All are asked at once, and each counts as soon as it said so. */
	private async look() {
		const known = [...this.found.values()].some(Boolean) ? LOOK_AGAIN_MS : NONE_READY_MS;
		if (this.looking || Date.now() - this.lookedAt < known || !this.shared.mcpOn) return;
		this.looking = true;
		await Promise.all(AIS.map(async (ai) => {
			const { setup, models } = await ENGINES[ai].check(this.shared.access(ai)).catch((err) => {
				this.log.warn(`Check of ${ai} failed:`, err);
				return { setup: 'not-installed' as const, models: [] };
			});
			this.saw(ai, setup === 'ready' ? models : null);
		}));
		this.looking = false;
		this.lookedAt = Date.now();
	}

	/** The AIs a phone can pick from, and the one that answers it: its own pick, else the computer's, else the first that is ready. */
	private aisFor({ ai }: AllowedPhone): Pick<ChatPhone, 'ais' | 'ai' | 'off'> {
		if (!this.shared.mcpOn) return { ais: [], ai: null, off: true };
		const ais = AIS.filter((id) => this.found.get(id));
		const first = ai ?? this.shared.ai;
		if (!ais.includes(first) && this.found.size < AIS.length) return { ais: null, ai: null }; // still looking
		return { ais, ai: [first, this.shared.ai].find((id) => ais.includes(id)) ?? ais[0] ?? null };
	}

	private sendState(phone: string) {
		const allowed = this.allowed.find((p) => p.hash === phone);
		const question = this.asking.get(phone);
		const access = allowed ? 'yes' : !question ? 'none' : question.refused ? 'no' : 'asked';
		this.send(phone, 'ChatPhone', {
			access, name: (allowed ?? question)?.name ?? '',
			...(allowed ? { ...this.aisFor(allowed), without: allowed.without } : { ais: null, ai: null }),
			busy: !!this.talks.get(phone)?.busy,
			waiting: this.talks.get(phone)?.waiting ?? [],
		});
	}

	/** To every open page of one phone. sendInitMessage leaves out one that doesn't know today's password. */
	private send<J extends 'ChatPhone' | 'ChatMessages' | 'ChatPart'>(phone: string, topic: J, ...payload: Parameters<MessageEvents[J]>) {
		for (const device of this.pages.get(phone) ?? []) this.messageHandler.sendInitMessage(device, topic, ...payload);
	}

	private sendDevices() {
		this.messageHandler.sendHostMessage('ChatDevices', [
			...[...this.asking.values()].filter(({ refused }) => !refused).map(({ id, name }) => ({ id, name, since: null })),
			...this.allowed.map(({ id, name, since, without }) => ({ id, name, since, without })),
		]);
	}
}

const isPng = (image: Buffer) => image[0] === 0x89;
const asUrl = (image: Buffer) => `data:image/${isPng(image) ? 'png' : 'jpeg'};base64,${image.toString('base64')}`;
/** A tool that puts it into an overlay copies it from the disk: it is there for a minute. */
const onDisk = (name: string, data: Buffer) => {
	const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-phone-'));
	setTimeout(() => fs.rm(folder, { recursive: true, force: true }, () => {}), 60_000).unref();
	fs.writeFileSync(path.join(folder, path.basename(name)), data);
	return path.join(folder, path.basename(name));
};
