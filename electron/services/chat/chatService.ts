import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { nativeImage, safeStorage } from 'electron';
import type { BrowserWindow } from 'electron';
import type { ElectronLog } from 'electron-log';
import type Store from 'electron-store';
import { delay, inject, singleton } from 'tsyringe';
import type { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { DEMO_FLOWS } from '../../../frontend/src/lib/content/demoFlows';
import { CHAT_AIS, type ChatAi, type ChatEffort, type ChatFile, type ChatMessage, type ChatModel, type ChatPart, type ChatSetup, type ChatUsage } from '../../../frontend/src/lib/models/types/chat';
import { scopedLog } from '../../utils/logger';
import { mcpContext } from '../mcp/mcpContext';
import { McpTokens } from '../mcp/mcpTokens';
import { MessageHandler } from '../messageHandler';
import { SqliteChats } from '../sqlite/sqliteChats';
import { ElectronFroggiStore } from '../store/storeFroggi';
import { answerWriter, hasContent } from './answer';
import { ChatWindow } from './chatWindow';
import { chatgpt } from './chatgpt';
import { claude } from './claude';
import type { ChatAccess, ChatEngine, ChatEvent, Running } from './engine';
import { attachedLine, ChatFiles } from './files';
import { chatAsText, forHistory, titleOf } from './history';
import { lmStudio } from './lmStudio';
import { openCode } from './openCode';
import { ChatServers, type StepToAllow } from './servers';

const ENGINES: Record<ChatAi, ChatEngine> = { claude, chatgpt, opencode: openCode, 'lm-studio': lmStudio };
const isAi = (value: unknown): value is ChatAi => typeof value === 'string' && Object.hasOwn(CHAT_AIS, value);
const SEND_EVERY_MS = 50; // words come in faster than a window needs them
const SHRUNK_WIDTH = 640;

/** Everything a step will be given, for the person to read before they allow it. */
const inputWords = (input: Record<string, unknown>) => Object.entries(input).map(([key, value]) => `${key}: ${typeof value === 'string' ? value : JSON.stringify(value, null, 2)}`).join('\n');

/** Which flow a step is about. (The window knows the overlays' names itself.) */
const flowName = (id?: string) => [...(mcpContext.flowService?.getFlows() ?? []), ...DEMO_FLOWS].find((f) => f.id === id)?.name ?? id;

/**
 * The chat inside Froggi: one conversation at a time with the AI the person picked. The AI is a program (or LM Studio)
 * they already have; it only ever sees Froggi's MCP server, which also passes on the tools of the servers the person
 * added (servers.ts). Every chat is kept in the database (sqliteChats.ts).
 * Everything goes to Froggi's own window only (HOST_ONLY_TOPICS + sendHostMessage). See .claude/rules/chat.md.
 */
@singleton()
export class ChatService {
	private readonly folder: string;
	private readonly files: ChatFiles;
	readonly servers: ChatServers;
	/** Steps of added servers that wait for the person's click. */
	private waiting = new Map<string, (yes: boolean) => void>();
	private askPerson: (step: StepToAllow, signal: AbortSignal) => Promise<boolean> = async () => false;
	private messages: ChatMessage[] = [];
	/** This chat in the database; null = nothing was said yet. */
	private id: string | null = null;
	private saving: Promise<void> = Promise.resolve();
	/** The AI's own id of this conversation; null = the next message starts one, with what was said before as text. */
	private conversation: string | null = null;
	private cost: number | null = null;
	/** What the AI's program or app said. */
	private found: ChatSetup = 'checking';
	private models: ChatModel[] = [];
	private checks = 0;
	/** When the newest check began, 0 = done. */
	private checking = 0;
	private answer: Running | null = null;
	private signingIn: Running | null = null;
	/** Keys that can't be stored safely on this computer, for as long as Froggi is open. */
	private unsavedKeys = new Map<ChatAi, string>();

	constructor(
		@inject('AppDir') appDir: string,
		@inject('App') app: Electron.App,
		@inject('BrowserWindow') window: BrowserWindow,
		@inject('Dev') private dev: boolean,
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(ElectronFroggiStore) private froggiStore: ElectronFroggiStore,
		@inject(McpTokens) private tokens: McpTokens,
		@inject(SqliteChats) private chats: SqliteChats,
	) {
		this.log = scopedLog(this.log, 'Chat');
		mcpContext.chatService = this;
		this.folder = path.join(appDir, 'chat');
		this.files = new ChatFiles(path.join(this.folder, 'files'));
		this.servers = new ChatServers(store, path.join(this.folder, 'servers'), this.log, () => this.sendServers(), (step, signal) => this.askPerson(step, signal));
		this.prepareFolder();
		const chatWindow = new ChatWindow(window);
		this.clientEmitter.on('ChatOpen', (open) => chatWindow.show(open === true));
		// The panel asks every few seconds until the AI is ready. A slow computer needs longer, so a running check goes on.
		this.clientEmitter.on('ChatRequest', () => this.sendAll(Date.now() - this.checking > 45_000));
		this.clientEmitter.on('ChatSend', (text, open, files) => void this.ask(text, open, files));
		this.clientEmitter.on('ChatStop', () => this.answer?.stop());
		this.clientEmitter.on('ChatNew', () => this.newChat());
		this.clientEmitter.on('ChatHistoryRequest', () => void this.sendHistory());
		this.clientEmitter.on('ChatShow', (id) => void this.showChat(id));
		this.clientEmitter.on('ChatDelete', (id) => void this.deleteChat(id));
		this.clientEmitter.on('ChatPick', (ai, model, effort) => this.pick(ai, model, effort));
		this.clientEmitter.on('ChatKey', (key) => this.setKey(key));
		this.clientEmitter.on('ChatSignIn', () => void this.signIn());
		this.clientEmitter.on('ChatServersRequest', () => {
			this.sendServers();
			void this.servers.ready();
		});
		this.clientEmitter.on('ChatServerAdd', (name, place, key) => this.addServer(name, place, key));
		this.clientEmitter.on('ChatServerTick', (id, on) => this.servers.tick(id, on === true));
		this.clientEmitter.on('ChatServerSignIn', (id) => void this.servers.signIn(id));
		this.clientEmitter.on('ChatServerRemove', (id) => this.servers.remove(id));
		this.clientEmitter.on('ChatAllow', (id, yes) => this.waiting.get(id)?.(yes === true));
		for (const topic of ['SetMcpReadEnabled', 'SetMcpWriteEnabled'] as const) this.clientEmitter.on(topic, () => this.sendStatus());
		app.on('before-quit', () => {
			chatWindow.show(false); // before the window's size is saved for the next start
			this.answer?.stop();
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

	private get ai(): ChatAi {
		const ai = this.store.get('chat.ai');
		return isAi(ai) ? ai : 'claude';
	}

	private get model(): string {
		const picked = this.store.get(`chat.models.${this.ai}`);
		return (this.models.find((m) => m.id === picked) ?? this.models[0])?.id ?? '';
	}

	private get effort(): ChatEffort | '' {
		const picked = this.store.get(`chat.efforts.${this.ai}`);
		return this.models.find((m) => m.id === this.model)?.efforts.find((e) => e === picked) ?? '';
	}

	/** May the person's plan be used? ChatGPT: yes, they sign in to Codex itself. Claude: see claude.ts. */
	private get plan(): boolean {
		return this.ai === 'chatgpt' || (this.ai === 'claude' && this.dev);
	}

	private get hasKey(): boolean {
		return this.unsavedKeys.has(this.ai) || !!this.store.get(`chat.keys.${this.ai}`);
	}

	/** Kept, so the number is there before the first answer of the day. A limit that started again since then is left out. */
	private get usage(): ChatUsage | null {
		const known = this.hasKey ? undefined : (this.store.get(`chat.usage.${this.ai}`) as ChatUsage | undefined);
		const limits = known?.limits.filter((l) => l.resetsAt > Date.now()) ?? [];
		return known && limits.length ? { limits, at: known.at } : null;
	}

	private get access(): ChatAccess {
		return { key: this.readKey(), plan: this.plan, folder: this.folder };
	}

	private readKey(): string | null {
		const { ai } = this;
		const stored = this.store.get(`chat.keys.${ai}`);
		if (typeof stored !== 'string' || !stored) return this.unsavedKeys.get(ai) ?? null;
		try {
			return safeStorage.decryptString(Buffer.from(stored, 'base64'));
		} catch {
			this.store.delete(`chat.keys.${ai}`); // from another computer or user: it has to be typed in again
			return null;
		}
	}

	private setKey(key: string) {
		const { ai } = this;
		this.unsavedKeys.delete(ai);
		this.store.delete(`chat.keys.${ai}`);
		if (key.trim() && safeStorage.isEncryptionAvailable()) this.store.set(`chat.keys.${ai}`, safeStorage.encryptString(key.trim()).toString('base64'));
		else if (key.trim()) this.unsavedKeys.set(ai, key.trim());
		this.newChat(); // a key keeps its conversations in another place than a plan
	}

	/** An AI can do nothing here while Froggi's MCP server is off. */
	private get setup(): ChatSetup {
		const mcpOn = this.froggiStore.getMcpReadEnabled() || this.froggiStore.getMcpWriteEnabled();
		return this.found === 'ready' && !mcpOn ? 'mcp-off' : this.found;
	}

	private sendStatus() {
		const { ai, setup, models, model, effort, plan, hasKey, usage } = this;
		const cost = hasKey || ai === 'opencode' ? this.cost : null; // Claude names a price with a plan too
		this.messageHandler.sendHostMessage('ChatStatus', { ai, setup, models, model, effort, plan, hasKey, busy: !!this.answer, signingIn: !!this.signingIn, cost, usage });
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
		this.messageHandler.sendHostMessage('ChatMessages', this.messages);
		this.sendStatus();
		if (check && !this.answer) void this.check();
	}

	/** Is the picked AI ready to answer? */
	private async check() {
		const run = ++this.checks;
		this.checking = Date.now();
		const { setup, models } = await ENGINES[this.ai].check(this.access).catch((err) => {
			this.log.warn('Check failed:', err);
			return { setup: 'not-installed' as const, models: [] };
		});
		if (run !== this.checks) return; // another AI or key since then
		this.checking = 0;
		this.models = models;
		this.found = setup;
		this.sendStatus();
	}

	/** An empty chat, or an earlier one to go on with. */
	private newChat(id: string | null = null, messages: ChatMessage[] = []) {
		if (this.answer) this.save(); // what was written so far
		this.answer?.stop();
		this.answer = null;
		this.messages = messages;
		this.id = id;
		this.conversation = null;
		this.cost = null;
		this.sendAll();
	}

	private save() {
		const { id, ai } = this;
		if (!id) return;
		const chat = { id, ai, title: titleOf(this.messages), messages: forHistory(this.messages), updatedAt: Date.now() };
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

	/** For the AI, when the person asks about another chat (mcp/tools/chats.ts). */
	async otherChats(search = '') {
		const words = search.toLowerCase().split(/\s+/).filter(Boolean);
		const found = (await this.chats.all()).filter((chat) => {
			const text = chatAsText(chat.messages).toLowerCase();
			return chat.id !== this.id && words.every((word) => text.includes(word));
		});
		return found.slice(0, 50).map(({ id, title, ai, updatedAt }) => ({ id, title, ai: CHAT_AIS[ai]?.name, when: new Date(updatedAt).toLocaleString() }));
	}

	async readChat(id: string) {
		const chat = await this.chats.get(id);
		return chat && chatAsText(chat.messages);
	}

	/** What the person attached to this chat, for the AI's tools: where it is, and what it looks like (data URL). */
	attachedFile(name: string): { file: string; picture?: string } | null {
		const file = this.id && this.files.find(this.id, name);
		return file ? { file, picture: this.files.look(this.id!, name) } : null;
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
		const signingIn = (this.signingIn = engine.signIn(this.access));
		this.sendStatus();
		await signingIn.done;
		this.signingIn = null;
		void this.check();
	}

	private async ask(text: string, open?: string, files: ChatFile[] = []) {
		if (this.answer || this.setup !== 'ready' || typeof text !== 'string' || !(text.trim() || files.length)) return;
		const { ai, model, effort } = this;
		const before = !this.conversation && this.messages.length ? `[Earlier in this chat:\n\n${chatAsText(this.messages)}]` : '';
		const parts: ChatMessage['parts'] = [];
		const id = (this.id ??= randomUUID());
		const attached: ReturnType<ChatFiles['add']>[] = [];
		try {
			for (const file of files) attached.push(this.files.add(id, file));
		} catch (err) {
			parts.push({ kind: 'error', text: (err as Error).message });
		}
		const index = this.messages.push({ from: 'user', parts: [...attached, ...(text.trim() ? [{ kind: 'text' as const, text: text.trim() }] : [])] }, { from: 'ai', parts }) - 1;
		this.save();
		if (parts.length) return this.messageHandler.sendHostMessage('ChatMessages', this.messages); // a file didn't come along: the person sees why
		const write = answerWriter(parts, shrink, flowName);
		const started = Date.now();
		const pass = this.tokens.temporary();

		const changed = new Set<number>();
		let sending: NodeJS.Timeout | null = null;
		const send = () => {
			sending = null;
			if (this.answer === answer) for (const part of changed) this.messageHandler.sendHostMessage('ChatPart', index, part, parts[part]);
			changed.clear();
		};
		const show = (part: number) => {
			changed.add(part);
			sending ??= setTimeout(send, SEND_EVERY_MS);
		};
		let stopped = false;
		let running: Running | null = null;
		let stopConnecting = () => {};
		const on = (event: ChatEvent) => {
			if (this.answer !== answer) return; // a new chat was started
			if (event.type === 'conversation') this.conversation = event.id;
			else if (event.type === 'cost') this.cost = event.dollars + ((event.step && this.cost) || 0);
			else if (event.type === 'usage') this.store.set(`chat.usage.${ai}`, { limits: event.limits, at: Date.now() });
			else if (event.type === 'unsafe') {
				this.log.error(`${ai} has something that isn't one of Froggi's tools:`, event.what);
				running?.stop();
				event = { type: 'error', text: `Stopped: ${CHAT_AIS[ai].name} got access to more than Froggi's own tools (${event.what}). Please report this under Settings, Feedback.` };
			}
			write(event).forEach(show);
		};
		this.askPerson = (step, signal) =>
			new Promise((resolve) => {
				if (signal.aborted || this.answer !== answer) return resolve(false);
				const part: Extract<ChatPart, { kind: 'ask' }> = { kind: 'ask', id: randomUUID(), server: step.server, step: step.step, input: inputWords(step.input), state: 'open' };
				const place = parts.push(part) - 1;
				const decide = (yes: boolean) => {
					if (!this.waiting.delete(part.id)) return;
					part.state = yes ? 'yes' : 'no';
					show(place);
					resolve(yes);
				};
				this.waiting.set(part.id, decide);
				signal.addEventListener('abort', () => decide(false), { once: true }); // nobody waits for it anymore
				show(place);
			});

		const start = async () => {
			if (this.servers.used) await Promise.race([this.servers.ready(), new Promise<void>((resolve) => (stopConnecting = resolve))]);
			if (stopped) return;
			running = ENGINES[ai].ask({ ...this.access, text: [before, open, attachedLine(attached), text.trim()].filter(Boolean).join('\n\n'), conversation: this.conversation, model, effort, token: pass.token, servers: this.servers.forAi() }, on);
			await running.done;
		};
		const answer: Running = {
			done: start(),
			stop: () => {
				stopped = true;
				stopConnecting();
				running?.stop();
			},
		};
		this.answer = answer;
		this.messageHandler.sendHostMessage('ChatMessages', this.messages);
		this.sendStatus();
		await answer.done;
		pass.end();
		for (const part of parts) if (part.kind === 'ask') this.waiting.get(part.id)?.(false);
		if (this.answer !== answer) return;

		parts.forEach((part, i) => {
			if (part.kind !== 'tool' || part.state !== 'running') return;
			part.state = 'failed';
			part.ended = Date.now();
			changed.add(i);
		});
		if (stopped) {
			on({ type: 'start', kind: 'note' });
			on({ type: 'words', text: 'Stopped' });
		} else if (!hasContent(parts)) on({ type: 'error', text: `No answer from ${CHAT_AIS[ai].name}. Try again.` });
		if (sending) clearTimeout(sending);
		send();
		this.answer = null;
		this.save();
		const error = parts.find((p) => p.kind === 'error');
		this.log.info(`${[ai, model, effort].filter(Boolean).join(' ')} answered in ${Math.round((Date.now() - started) / 1000)} s${stopped ? ' (stopped)' : ''}`, error ? `error: ${error.text.slice(0, 200)}` : '');
		this.sendStatus();
		if (error) void this.check(); // maybe signed out, or the program is gone
	}
}

/** Smaller pictures for the narrow panel: a full screenshot is several megabytes. */
const shrink = (image: string): string => {
	const picture = nativeImage.createFromDataURL(image);
	if (picture.isEmpty() || picture.getSize().width <= SHRUNK_WIDTH) return image;
	return `data:image/jpeg;base64,${picture.resize({ width: SHRUNK_WIDTH }).toJPEG(80).toString('base64')}`;
};
