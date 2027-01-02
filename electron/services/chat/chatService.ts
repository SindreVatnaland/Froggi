import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { safeStorage } from 'electron';
import type { BrowserWindow } from 'electron';
import type { ElectronLog } from 'electron-log';
import type Store from 'electron-store';
import { delay, inject, singleton } from 'tsyringe';
import type { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { CHAT_AIS, CHAT_PROVIDERS, type AiAtHand, type ChatAi, type ChatEffort, type ChatFile, type ChatMessage, type ChatModel, type ChatProvider, type ChatSetup, type ChatUsage, type ChatStatus, type PhoneAbility } from '../../../frontend/src/lib/models/types/chat';
import type { FlowTokens } from '../../../frontend/src/lib/models/types/flow';
import { aiMissing, effortOf, type AiPick, type AiField } from '../../../frontend/src/lib/utils/askAi';
import { scopedLog } from '../../utils/logger';
import { mcpContext } from '../mcp/mcpContext';
import { McpTokens } from '../mcp/mcpTokens';
import { MessageHandler } from '../messageHandler';
import { SqliteChats } from '../sqlite/sqliteChats';
import { ElectronFroggiStore } from '../store/storeFroggi';
import { ChatWindow } from './chatWindow';
import { Conversation, ENGINES, isAi, saidIn, type Message } from './conversation';
import type { TokensUsed } from '../../../frontend/src/lib/utils/flowRun';
import type { ChatAccess, Running } from './engine';
import { attachedLine, ChatFiles, type FilePart } from './files';
import { FlowQuestions } from './flowQuestions';
import { install, installCommand } from './install';
import { chatAsText, forHistory, titleOf } from './history';
import { PhoneChats } from './phoneChats';
import { ChatMemory } from './memory';
import { ChatServers } from './servers';
import { ownChat, type OwnChat } from './web';

/**
 * The chat inside Froggi: one conversation at a time with the AI the person picked. The AI is a program (or LM Studio)
 * they already have; it only ever sees Froggi's MCP server, which also passes on the tools of the servers the person
 * added (servers.ts). Every chat is kept in the database (sqliteChats.ts).
 * Everything goes to Froggi's own window only (HOST_ONLY_TOPICS + sendHostMessage). A phone the person allowed has a chat
 * of its own (phoneChats.ts) with the same AIs. See .claude/rules/chat.md.
 */
@singleton()
export class ChatService {
	private readonly folder: string;
	private readonly files: ChatFiles;
	readonly servers: ChatServers;
	private readonly talk: Conversation;
	private readonly phones: PhoneChats;
	private readonly flowQuestions: FlowQuestions;
	readonly memory: ChatMemory;
	readonly ownHere: OwnChat;
	/** This chat in the database; null = nothing was said yet. */
	private id: string | null = null;
	private saving: Promise<void> = Promise.resolve();
	/** What the AI's program or app said. */
	private found: ChatSetup = 'checking';
	private models: ChatModel[] = [];
	/** Every AI as it was when a card of a flow last needed it. */
	private ais = new Map<ChatAi, AiAtHand>();
	private lookingAtAll = false;
	private checks = 0;
	/** When the newest check began, 0 = done. */
	private checking = 0;
	private signingIn: Running | null = null;
	private signInPage: string | undefined;
	/** Installers the person started, and how that went. */
	private installs = new Map<ChatAi, { running: boolean; problem: string }>();
	/** Keys that can't be stored safely on this computer, for as long as Froggi is open. */
	private unsavedKeys = new Map<ChatAi, string>();

	constructor(
		@inject('AppDir') appDir: string,
		@inject('App') app: Electron.App,
		@inject('BrowserWindow') window: BrowserWindow,
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(ElectronFroggiStore) private froggiStore: ElectronFroggiStore,
		@inject(McpTokens) private tokens: McpTokens,
		@inject(SqliteChats) private chats: SqliteChats,
		@inject('LocalEmitter') localEmitter: TypedEmitter,
	) {
		this.log = scopedLog(this.log, 'Chat');
		mcpContext.chatService = this;
		this.folder = path.join(appDir, 'chat');
		this.files = new ChatFiles(path.join(this.folder, 'files'));
		this.servers = new ChatServers(store, path.join(this.folder, 'servers'), this.log, () => this.sendServers());
		this.talk = new Conversation({
			log: this.log,
			store,
			send: (topic, ...payload) => this.messageHandler.sendHostMessage(topic, ...payload),
			changed: () => {
				this.save();
				this.sendStatus();
			},
			ready: () => this.setup === 'ready',
			ask: (message) => this.ask(message),
			token: () => this.tokens.temporary('window', (name) => {
				const found = this.attachedFile(name);
				return found && { read: () => fs.readFileSync(found.file), file: () => found.file, picture: found.picture, large: found.large };
			}, this.ownHere),
		});
		this.ownHere = this.own(this.talk, () => ({ ai: this.ai, models: this.models }));
		this.memory = new ChatMemory(this.chats, (notes, forgotten) => {
			if (forgotten) for (const talk of [this.talk, ...this.phones.everyTalk()]) talk.knows = null; // the next message goes without it
			this.messageHandler.sendHostMessage('ChatNotes', notes);
		});
		this.phones = new PhoneChats(this, this.log, store, tokens, messageHandler, clientEmitter, localEmitter);
		this.flowQuestions = new FlowQuestions(this.log, store, async (wish) => {
			const ai = wish.ai ?? this.ai;
			if (ai === this.ai && this.found !== 'ready') await this.check(); // nobody opened the chat yet, or it was set up meanwhile
			const { setup, models } = ai === this.ai ? { setup: this.found, models: this.models } : await this.atHand(ai);
			const missing = aiMissing(ai, setup);
			if (missing) throw new Error(`${missing}. Open the chat in Froggi to set it up`);
			const model = models.find((m) => m.id === wish.model) ?? (wish.model && ai === 'opencode' ? undefined : models.find((m) => m.id === this.picked(ai, models).model)); // as in `picked`
			return { ai, ...this.access(ai), model: model?.id ?? '', effort: effortOf(model?.efforts ?? [], wish.effort) };
		});
		this.prepareFolder();
		const chatWindow = new ChatWindow(window);
		this.clientEmitter.on('ChatOpen', (open) => chatWindow.show(open === true));
		// The panel asks every few seconds until the AI is ready. A slow computer needs longer, so a running check goes on.
		this.clientEmitter.on('ChatRequest', () => {
			void this.memory.look();
			this.sendAll(Date.now() - this.checking > 45_000);
		});
		this.clientEmitter.on('ChatModelsRequest', () => void this.sendModels());
		this.clientEmitter.on('ChatSend', (text, open, files) => this.say(text, open, files));
		this.clientEmitter.on('ChatWaiting', (id, does, text) => this.talk.change(String(id), does, typeof text === 'string' ? text.trim() : undefined));
		this.clientEmitter.on('ChatStop', () => this.talk.answer?.stop());
		this.clientEmitter.on('ChatNew', () => this.newChat());
		this.clientEmitter.on('ChatHistoryRequest', () => void this.sendHistory());
		this.clientEmitter.on('ChatShow', (id) => void this.showChat(id));
		this.clientEmitter.on('ChatDelete', (id) => void this.deleteChat(id));
		this.clientEmitter.on('ChatPick', (ai, model, effort) => this.pick(ai, model, effort));
		this.clientEmitter.on('ChatKey', (key, provider) => this.setKey(key, provider));
		this.clientEmitter.on('ChatUsageRequest', () => void this.freshUsage());
		this.clientEmitter.on('ChatSignIn', (on) => (on === false ? this.signingIn?.stop() : void this.signIn()));
		this.clientEmitter.on('ChatInstall', () => void this.install());
		this.clientEmitter.on('ChatServersRequest', () => {
			this.sendServers();
			void this.servers.ready();
		});
		this.clientEmitter.on('ChatServerAdd', (name, place, key) => this.addServer(name, place, key));
		this.clientEmitter.on('ChatServerTick', (id, on) => this.servers.tick(id, on === true));
		this.clientEmitter.on('ChatServerSignIn', (id) => void this.servers.signIn(id));
		this.clientEmitter.on('ChatServerRemove', (id) => this.servers.remove(id));
		this.clientEmitter.on('ChatAllow', (id, yes, always) => this.allow(this.talk, id, yes === true, always === true));
		this.clientEmitter.on('ChatNotesRequest', () => void this.memory.all().then((notes) => this.messageHandler.sendHostMessage('ChatNotes', notes)));
		this.clientEmitter.on('ChatNoteForget', (id) => void this.memory.forget(String(id)).catch((err) => this.log.warn('Could not forget a note:', err)));
		for (const topic of ['SetMcpReadEnabled', 'SetMcpWriteEnabled'] as const) this.clientEmitter.on(topic, () => {
			this.sendStatus();
			this.phones.switched();
		});
		app.on('before-quit', () => {
			chatWindow.show(false); // before the window's size is saved for the next start
			this.keepWaiting();
			this.talk.answer?.stop();
			this.phones.stop();
			this.flowQuestions.stop();
			this.signingIn?.stop();
			this.servers.close();
		});
	}

	/** Froggi keeps the chats itself, so what the programs wrote down about older ones goes (not Codex's login). */
	private prepareFolder() {
		try {
			fs.mkdirSync(path.join(this.folder, 'empty'), { recursive: true });
			fs.rmSync(path.join(this.folder, 'claude'), { recursive: true, force: true });
			for (const program of ['codex', 'opencode']) {
				const folder = path.join(this.folder, program);
				for (const name of fs.existsSync(folder) ? fs.readdirSync(folder) : []) {
					if (/^(sessions|history\.jsonl)$|\.(sqlite|db)(-\w+)?$/.test(name)) fs.rmSync(path.join(folder, name), { recursive: true, force: true });
				}
			}
		} catch (err) {
			this.log.warn('Could not prepare the chat folder:', err);
		}
	}

	get ai(): ChatAi {
		const ai = this.store.get('chat.ai');
		return isAi(ai) ? ai : 'claude';
	}

	/** What the person calls it: "Claude". */

	/** What is picked for an AI, out of the models it has now. */
	picked(ai: ChatAi, models: ChatModel[]): { model: string; effort: ChatEffort | '' } {
		const wish = this.store.get(`chat.models.${ai}`);
		// OpenCode's models can cost money for each question: only the person's own default is used without being picked, and nothing takes the place of a pick that is gone.
		const standard = ai === 'opencode' ? models.find((m) => m.theirs && !wish) : models[0];
		const model = models.find((m) => m.id === wish) ?? standard;
		const effort = this.store.get(`chat.efforts.${ai}`);
		return { model: model?.id ?? '', effort: model?.efforts.find((e) => e === effort) ?? '' };
	}

	private get hasKey(): boolean {
		return this.hasKeyFor(this.ai);
	}

	private hasKeyFor(ai: ChatAi): boolean {
		return this.unsavedKeys.has(ai) || !!this.store.get(`chat.keys.${ai}`);
	}

	/** Kept, so the number is there before the first answer of the day. A limit that started again since then is left out. */
	private get usage(): ChatUsage | null {
		const known = this.hasKey ? undefined : (this.store.get(`chat.usage.${this.ai}`) as ChatUsage | undefined);
		const limits = known?.limits.filter((l) => l.resetsAt > Date.now()) ?? [];
		return known && limits.length ? { limits, at: known.at } : null;
	}

	/** The plan is used outside Froggi too, so the numbers of the last answer get old (user, 2026-12-28). Claude's program tells the newest. */
	private async freshUsage() {
		const { ai } = this;
		if (this.hasKey || this.found !== 'ready') return;
		const limits = await ENGINES[ai].usage?.(this.access(ai)).catch(() => []);
		if (!limits?.length) return;
		this.store.set(`chat.usage.${ai}`, { limits, at: Date.now() });
		this.sendStatus();
	}

	/** OpenCode takes a key for each provider: kept together, as JSON. */
	private get providerKeys(): Partial<Record<ChatProvider, string>> {
		return JSON.parse(this.readKey('opencode') ?? '{}');
	}

	access(ai: ChatAi): ChatAccess {
		return { key: this.readKey(ai), folder: this.folder };
	}

	private readKey(ai: ChatAi): string | null {
		const stored = this.store.get(`chat.keys.${ai}`);
		if (typeof stored !== 'string' || !stored) return this.unsavedKeys.get(ai) ?? null;
		try {
			return safeStorage.decryptString(Buffer.from(stored, 'base64'));
		} catch {
			this.store.delete(`chat.keys.${ai}`); // from another computer or user: it has to be typed in again
			return null;
		}
	}

	private setKey(typed: string, provider?: ChatProvider) {
		const { ai } = this;
		let key = typed;
		if (ai === 'opencode') {
			if (!provider || !Object.hasOwn(CHAT_PROVIDERS, provider)) return;
			const { [provider]: _, ...others } = this.providerKeys;
			const keys = { ...others, ...(typed.trim() && { [provider]: typed.trim() }) };
			key = Object.keys(keys).length ? JSON.stringify(keys) : '';
		}
		this.unsavedKeys.delete(ai);
		this.store.delete(`chat.keys.${ai}`);
		if (key.trim() && safeStorage.isEncryptionAvailable()) this.store.set(`chat.keys.${ai}`, safeStorage.encryptString(key.trim()).toString('base64'));
		else if (key.trim()) this.unsavedKeys.set(ai, key.trim());
		this.phones.keyChanged();
		this.newChat(); // a key keeps its conversations in another place than a plan
	}

	/** An AI can do nothing here while Froggi's MCP server is off. */
	get mcpOn(): boolean {
		return this.froggiStore.getMcpReadEnabled() || this.froggiStore.getMcpWriteEnabled();
	}

	private get setup(): ChatSetup {
		return this.found === 'ready' && !this.mcpOn ? 'mcp-off' : this.found;
	}

	/** A free plan is known after its first answer. */
	private get free(): boolean {
		const { ai, models } = this;
		if (ai === 'chatgpt') return !this.hasKey && !!(this.store.get('chat.usage.chatgpt') as ChatUsage | undefined)?.free;
		return ai === 'lm-studio' || !!models.find((m) => m.id === this.picked(ai, models).model)?.free;
	}

	private get installer(): ChatStatus['install'] {
		const command = installCommand(this.ai);
		return command && ['not-installed', 'unsupported'].includes(this.found) ? { command, running: false, problem: '', ...this.installs.get(this.ai) } : undefined;
	}

	/** The person pressed Install. */
	private async install() {
		const { ai } = this;
		const command = installCommand(ai);
		if (!command || this.installs.get(ai)?.running) return;
		this.log.info('Installing:', command);
		this.installs.set(ai, { running: true, problem: '' });
		this.sendStatus();
		const problem = await install(command, path.join(this.folder, 'empty'));
		this.log.info(`${CHAT_AIS[ai].program}:`, problem || 'installed');
		this.installs.set(ai, { running: false, problem });
		if (ai !== this.ai) return;
		await this.check();
		if (!this.installer || this.installs.get(ai)!.problem) return;
		this.installs.set(ai, { running: false, problem: "it is installed, but Froggi doesn't see it yet. Close Froggi and open it again" });
		this.sendStatus();
	}

	private sendStatus() {
		const { ai, setup, models, hasKey, usage, talk, free, installer } = this;
		const cost = hasKey || ai === 'opencode' ? talk.cost : null; // Claude names a price with a plan too
		this.messageHandler.sendHostMessage('ChatStatus', { ai, setup, models, ...this.picked(ai, models), hasKey, ...(ai === 'opencode' && { providers: Object.keys(this.providerKeys) as ChatProvider[] }), busy: talk.busy, waiting: talk.waiting, signingIn: !!this.signingIn, signInPage: this.signInPage, cost, usage, free, install: installer });
	}

	private sendServers(problem?: string) {
		this.messageHandler.sendHostMessage('ChatServers', this.servers.list(), problem);
	}

	private addServer(name: string, place: string, key: string) {
		try {
			this.servers.add(name, place, key);
		} catch (err) {
			this.sendServers((err as Error).message);
		}
	}

	private sendAll(check = true) {
		this.messageHandler.sendHostMessage('ChatMessages', this.talk.messages);
		this.sendStatus();
		if (check && !this.talk.answer) void this.check();
	}

	/** The newest look at the picked AI. */
	private checked = Promise.resolve();

	/** Is the picked AI ready to answer? Done when that is known, also if another look took the place of this one. */
	private check(): Promise<void> {
		const run = ++this.checks;
		this.checking = Date.now();
		this.checked = this.look(this.ai).then(async ({ setup, models }) => {
			if (run !== this.checks) return await this.checked; // another AI or key since then
			this.checking = 0;
			this.models = models;
			this.found = setup;
			this.phones.saw(this.ai, setup === 'ready' ? models : null);
			this.sendStatus();
			void this.freshUsage();
		});
		return this.checked;
	}

	/** Can this AI answer now, and with which models? */
	private look(ai: ChatAi): Promise<Pick<AiAtHand, 'setup' | 'models'>> {
		return ENGINES[ai].check(this.access(ai)).catch((err) => {
			this.log.warn(`Check of ${ai} failed:`, err);
			if (!this.installs.get(ai)?.running) this.installs.set(ai, { running: false, problem: /did not start/.test(err?.message) ? err.message : `${CHAT_AIS[ai].program} didn't start: ${err?.message ?? err}` });
			return { setup: 'not-installed' as const, models: [] };
		});
	}

	/** An AI for a card that names it, whatever the chat uses. Asked again until it is ready. */
	private async atHand(ai: ChatAi, again = false): Promise<AiAtHand> {
		const known = this.ais.get(ai);
		if (known?.setup === 'ready' && !again) return known;
		const now = { ai, ...(await this.look(ai)), hasKey: this.hasKeyFor(ai) };
		this.ais.set(ai, now);
		return now;
	}

	/** Every AI and its models, each as soon as it said so: a card's form is open. */
	private async sendModels() {
		if (this.lookingAtAll) return;
		this.lookingAtAll = true;
		const all = Object.keys(CHAT_AIS) as ChatAi[];
		await Promise.all(all.map(async (ai) => {
			await this.atHand(ai, true);
			this.messageHandler.sendHostMessage('ChatModels', all.flatMap((id) => this.ais.get(id) ?? []));
		}));
		this.lookingAtAll = false;
	}

	/** An empty chat, or an earlier one to go on with. */
	private newChat(id: string | null = null, messages: ChatMessage[] = []) {
		if (!this.keepWaiting() && this.talk.answer) this.save(); // what was written so far
		this.talk.restart(messages);
		this.id = id;
		this.sendAll();
	}

	/** This chat ends: what still waited stays in it, unanswered. */
	private keepWaiting(): boolean {
		if (!this.talk.waiting.length) return false;
		this.talk.keepWaiting();
		this.save();
		return true;
	}

	private save() {
		const { id, ai } = this;
		if (!id) return;
		const { messages } = this.talk;
		const chat = { id, ai, title: titleOf(messages), messages: forHistory(messages), updatedAt: Date.now() };
		this.saving = this.saving.then(() => this.chats.save(chat)).catch((err) => this.log.warn('Could not save the chat:', err));
	}

	private async sendHistory() {
		await this.saving;
		this.messageHandler.sendHostMessage('ChatHistory', await this.chats.list());
	}

	private async showChat(id: string) {
		if (id === this.id) return;
		const chat = await this.chats.get(String(id));
		if (chat) this.newChat(chat.id, this.files.withPictures(chat.id, chat.messages));
	}

	private async deleteChat(id: string) {
		if (id === this.id) this.newChat();
		await this.saving;
		await this.chats.delete(String(id));
		this.files.remove(String(id));
		void this.sendHistory();
	}

	/** May this device use the person's AI? Somebody at the computer allowed it the chat. */
	mayUse = (phone: string): boolean => this.phones.isAllowed(phone);
	/** Is that switched off for this phone in Settings? */
	isWithout = (phone: string, ability: PhoneAbility): boolean => this.phones.isWithout(phone, ability);

	/** For a flow's "Ask AI" card: the AI's answer as values. It works whether or not AIs may see Froggi: this one gets no tools. */
	async askForFlow(question: string, fields: AiField[], wish: AiPick = {}, start?: () => void, used?: (tokens: TokensUsed) => void): Promise<FlowTokens> {
		try {
			return await this.flowQuestions.ask(question, fields, wish, start, used);
		} catch (err) {
			if (wish.ai && wish.ai !== this.ai) this.ais.delete(wish.ai); // maybe signed out, or the program is gone
			else void this.check();
			throw err;
		}
	}

	/** For the AI, when the person asks about another chat (mcp/tools/chats.ts). */
	/** `here` = the chat in the window asks: it knows the one that is open. */
	async otherChats(search = '', here = true) {
		const words = search.toLowerCase().split(/\s+/).filter(Boolean);
		const found = (await this.chats.all()).filter((chat) => {
			const text = chatAsText(chat.messages).toLowerCase();
			return !(here && chat.id === this.id) && words.every((word) => text.includes(word));
		});
		return found.slice(0, 50).map(({ id, title, ai, updatedAt }) => ({ id, title, ai: CHAT_AIS[ai]?.name, when: new Date(updatedAt).toLocaleString() }));
	}

	async readChat(id: string) {
		const chat = await this.chats.get(id);
		return chat && chatAsText(chat.messages);
	}

	/** What the person attached to this chat, for the AI's tools: where it is, and what it looks like (data URL). */
	attachedFile(name: string): { file: string; picture?: string; large?: string } | null {
		const file = this.id && this.files.find(this.id, name);
		return file ? { file, picture: this.files.look(this.id!, name), large: this.files.look(this.id!, name, 'large') } : null;
	}

	/** Who searches the web for a chat: its own AI and model, which don't need to think long for it. */
	private searcher(ai: ChatAi, models: ChatModel[]) {
		const { model } = this.picked(ai, models);
		return { ai, ...this.access(ai), model, effort: models.find((m) => m.id === model)?.efforts.find((e) => e === 'low') ?? ('' as const) };
	}

	/** What the AI in that chat can do besides Froggi's tools. */
	own = (talk: Conversation, uses: () => { ai: ChatAi; models: ChatModel[] }, may?: OwnChat['may']): OwnChat =>
		ownChat(talk, this.store, () => talk.webAlways || this.froggiStore.getWebWithoutAsking(), () => this.searcher(uses().ai, uses().models), may);

	/** What the person said to a question in that chat. */
	allow(talk: Conversation, id: string, yes: boolean, always: boolean) {
		if (yes && always && talk.asks(id)?.web) {
			if (talk === this.talk) this.froggiStore.setWebWithoutAsking(true);
			else talk.webAlways = true; // a phone changes nothing in Settings
		}
		talk.allow(id, yes);
	}

	private pick(ai: ChatAi, model?: string, effort?: string) {
		if (!isAi(ai)) return;
		if (typeof model === 'string') this.store.set(`chat.models.${ai}`, model);
		if (typeof effort === 'string') this.store.set(`chat.efforts.${ai}`, effort);
		if (ai === this.ai) return this.sendStatus();
		this.signingIn?.stop();
		this.store.set('chat.ai', ai);
		this.models = [];
		this.found = 'checking';
		this.newChat();
	}

	private async signIn() {
		const engine = ENGINES[this.ai];
		if (this.signingIn || !engine.signIn) return;
		const { ai } = this;
		const signingIn = (this.signingIn = engine.signIn(this.access(ai), (page) => {
			this.signInPage = page;
			this.sendStatus();
		}));
		this.sendStatus();
		await signingIn.done;
		this.signingIn = null;
		this.signInPage = undefined;
		this.store.delete(`chat.usage.${ai}` as never); // maybe another account
		void this.check();
	}

	/** Files are copied at once: a message can wait, and one of them be gone by then. */
	private say(text: string, open?: string, files: ChatFile[] = []) {
		if (this.setup !== 'ready' || typeof text !== 'string' || !(text.trim() || files.length)) return;
		const id = (this.id ??= randomUUID());
		const attached: FilePart[] = [];
		let problem: string | undefined;
		try {
			for (const file of files) attached.push(this.files.add(id, file));
		} catch (err) {
			problem = (err as Error).message;
		}
		this.talk.say({ id: randomUUID(), text: text.trim(), attached, open, problem });
	}

	private async ask(message: Message) {
		const { ai, talk } = this;
		const { text, attached, open, problem } = message;
		const said = saidIn(message);
		if (problem) {
			talk.messages.push({ from: 'user', parts: said }, { from: 'ai', parts: [{ kind: 'error', text: problem }] });
			return this.messageHandler.sendHostMessage('ChatMessages', talk.messages); // a file didn't come along: the person sees why
		}
		const picked = this.picked(ai, this.models);
		const wrong = await talk.ask({
			ai, ...picked, blind: this.models.find((m) => m.id === picked.model)?.blind, said,
			hears: [open, attachedLine(attached), text].filter(Boolean).join('\n\n'),
			ready: this.servers.used ? this.servers.ready() : undefined,
			access: () => ({ ...this.access(ai), servers: this.servers.forAi() }),
			knows: () => this.memory.words(),
		});
		void this.memory.look(); // it can have made an overlay or a flow
		if (wrong) void this.check(); // maybe signed out, or the program is gone
	}
}
