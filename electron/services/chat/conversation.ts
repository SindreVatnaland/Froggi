import { randomUUID } from 'crypto';
import { nativeImage } from 'electron';
import type { ElectronLog } from 'electron-log';
import type Store from 'electron-store';
import { DEMO_FLOWS } from '../../../frontend/src/lib/content/demoFlows';
import { CHAT_AIS, isSmallModel, type ChatAi, type ChatMessage, type ChatPart, type ChatUsage, type ChatWaiting } from '../../../frontend/src/lib/models/types/chat';
import type { MessageEvents } from '../../../frontend/src/lib/utils/customEventEmitter';
import { mcpContext } from '../mcp/mcpContext';
import { answerWriter, hasContent } from './answer';
import { chatgpt } from './chatgpt';
import { claude } from './claude';
import type { FilePart } from './files';
import { liveLine, type ChatEngine, type ChatEvent, type ChatQuestion, type Running } from './engine';
import { chatAsText } from './history';
import { lmStudio } from './lmStudio';
import { openCode } from './openCode';
import type { StepToAllow } from './servers';

export const ENGINES: Record<ChatAi, ChatEngine> = { claude, chatgpt, opencode: openCode, 'lm-studio': lmStudio };
export const isAi = (value: unknown): value is ChatAi => typeof value === 'string' && Object.hasOwn(CHAT_AIS, value);
const SEND_EVERY_MS = 50; // words come in faster than a window needs them
const SHRUNK_WIDTH = 640;

/** Everything a step will be given, for the person to read before they allow it. */
const inputWords = (input: Record<string, unknown>) => Object.entries(input).map(([key, value]) => `${key}: ${typeof value === 'string' ? value : JSON.stringify(value, null, 2)}`).join('\n');

/** Which flow a step is about. (The window knows the overlays' names itself.) */
const NOT_LIVE = { streaming: false, recording: false };
const flowName = (id?: string) => [...(mcpContext.flowService?.getFlows() ?? []), ...DEMO_FLOWS].find((f) => f.id === id)?.name ?? id;

/** What the person sent: asked at once, or it waits for the answer that is being written. */
export interface Message {
	id: string;
	text: string;
	attached: FilePart[];
	/** What was open in Froggi when it was written. */
	open?: string;
	/** A file didn't come along, and why. */
	problem?: string;
}
/** The message as the person sees it. */
export const saidIn = ({ attached, text }: Message): ChatPart[] => [...attached, ...(text ? [{ kind: 'text' as const, text }] : [])];

interface Reader {
	log: ElectronLog;
	store: Store;
	/** To the one who reads along: the window, or one phone. */
	send: <J extends 'ChatMessages' | 'ChatPart'>(topic: J, ...payload: Parameters<MessageEvents[J]>) => void;
	/** An answer began or ended, or what waits changed. */
	changed: () => void;
	/** Can the AI answer now? */
	ready: () => boolean;
	/** Brings one message to the AI (`ask` below) and is done with its answer. */
	ask: (message: Message) => Promise<void>;
	/** Opens Froggi's tools for one answer. */
	token: () => { token: string; end: () => void };
}

interface Asking extends Pick<ChatQuestion, 'model' | 'effort' | 'phone' | 'without' | 'blind'> {
	ai: ChatAi;
	/** The message as the person sees it. */
	said: ChatPart[];
	/** What the AI gets: what is open, the attached files, the words. */
	hears: string;
	/** Waited for before the AI is started, unless the person stops it. */
	ready?: Promise<unknown>;
	/** Looked up when it is started. */
	access: () => Pick<ChatQuestion, 'key' | 'folder' | 'servers'>;
	/** What the AI may know about the person. */
	knows: () => string | Promise<string>;
}

/** What is said in one chat, and the answer that is being written. The window has one (chatService.ts), every phone its own (phoneChats.ts). */
export class Conversation {
	messages: ChatMessage[] = [];
	/** The AI's own id of this conversation; null = the next message starts one, with what was said before as text. */
	aiId: string | null = null;
	/** Whose id that is. */
	private ai: ChatAi | null = null;
	cost: number | null = null;
	answer: Running | null = null;
	/** Told to the AI with every message of a conversation. It stays the same in there: rules that change cost more. null = look again. */
	knows: string | null = null;
	/** What the person said when the AI wanted to look at the web. It counts for the whole answer. */
	web: Promise<boolean> | null = null;
	/** On a phone: nothing more is asked about the web until a new chat. */
	webAlways = false;
	/** What the searches of this chat found. */
	found = '';
	/** Steps that wait for the person's click. */
	private questions = new Map<string, (yes: boolean) => void>();
	/** Written while the AI works (user, 2026-12-28): asked one after the other when it is done. */
	private later: Message[] = [];
	/** Those the person is changing: they don't go before that is done. */
	private editing = new Set<string>();
	/** The answer went wrong or was cut off: the next one would go the same way, so what waits stays until the person sends it. */
	paused = false;
	askPerson: (step: StepToAllow, signal: AbortSignal) => Promise<boolean> = async () => false;

	constructor(private readonly reader: Reader) {}

	get busy(): boolean {
		return !!this.answer || (!this.paused && !!this.later.length && !this.editing.has(this.later[0].id));
	}

	get waiting(): ChatWaiting[] {
		return this.later.map(({ id, text, attached }) => ({ id, text, files: attached.map(({ name }) => name), ...(this.editing.has(id) && { editing: true }) }));
	}

	/** The person sent something. */
	say(message: Message) {
		this.later.push(message);
		this.paused = false;
		if (!this.next()) this.reader.changed();
	}

	/** One that waits: they change it, are done with that, send it now (before the others), or take it back. Only sending goes on after an error. */
	change(id: string, does: unknown, text?: string) {
		const place = this.later.findIndex((m) => m.id === id), message = this.later[place];
		if (!message) return;
		if (does === 'edit') this.editing.add(id);
		else {
			if (!this.editing.delete(id) && does === 'keep') return; // another page of this chat was done with it first
			if (does === 'keep') message.text = text ?? message.text;
			if (does === 'send') {
				this.later.unshift(...this.later.splice(place, 1));
				this.paused = false;
			} else if (does === 'away' || !(message.text || message.attached.length)) this.later.splice(place, 1);
		}
		if (!this.next()) this.reader.changed();
	}

	/** Nobody will ask these anymore: they stay in the chat as they were written. */
	keepWaiting() {
		for (const message of this.later.splice(0)) this.messages.push({ from: 'user', parts: saidIn(message) });
	}

	/** True = the next one is on its way. */
	private next(): boolean {
		if (this.answer || !this.busy) return false;
		if (!this.reader.ready()) {
			this.paused = true;
			return false;
		}
		void this.reader.ask(this.later.shift()!).then(() => this.next() || this.reader.changed());
		return true;
	}

	/** The question with that id that still waits. */
	asks(id: string) {
		return this.messages.at(-1)?.parts.find((part): part is Extract<ChatPart, { kind: 'ask' }> => part.kind === 'ask' && part.id === id && part.state === 'open');
	}

	allow(id: string, yes: boolean) {
		this.questions.get(id)?.(yes);
	}

	/** An empty chat, or an earlier one to go on with. What an answer still brings is thrown away. */
	restart(messages: ChatMessage[] = []) {
		this.answer?.stop();
		this.answer = null;
		this.editing.clear();
		this.later = [];
		this.paused = false;
		this.messages = messages;
		this.aiId = null;
		this.cost = null;
		this.found = '';
		this.webAlways = false;
	}

	/** The person sent this link, or a search found it. */
	named(link: string) {
		return this.found.includes(link) || this.messages.some(({ from, parts }) => from === 'user' && parts.some((part) => part.kind === 'text' && part.text.includes(link)));
	}

	/** Asks the AI and shows its answer while it is written. (For a message of the person: `say`.) True = something went wrong with it. */
	async ask({ ai, model, effort, phone, without, blind, said, hears, ready, access, knows }: Asking): Promise<boolean> {
		const { log, store, send: tell, changed: tellChanged } = this.reader;
		if (ai !== this.ai) this.aiId = null;
		if (!this.aiId) this.knows = null;
		this.ai = ai;
		this.web = null;
		const before = !this.aiId && this.messages.length ? `[Earlier in this chat:\n\n${chatAsText(this.messages)}]` : '';
		const parts: ChatPart[] = [];
		const index = this.messages.push({ from: 'user', parts: said }, { from: 'ai', parts }) - 1;
		const write = answerWriter(parts, shrink, flowName);
		const started = Date.now();
		const pass = this.reader.token();

		const changed = new Set<number>();
		let sending: NodeJS.Timeout | null = null;
		const send = () => {
			sending = null;
			if (this.answer === answer) for (const part of changed) tell('ChatPart', index, part, parts[part]);
			changed.clear();
		};
		const show = (part: number) => {
			changed.add(part);
			sending ??= setTimeout(send, SEND_EVERY_MS);
		};
		let stopped = false;
		let running: Running | null = null;
		let stopWaiting = () => {};
		const on = (event: ChatEvent) => {
			if (this.answer !== answer) return; // a new chat was started
			if (event.type === 'conversation') this.aiId = event.id;
			else if (event.type === 'cost') this.cost = event.dollars + ((event.step && this.cost) || 0);
			else if (event.type === 'usage') store.set(`chat.usage.${ai}`, { limits: event.limits, at: Date.now(), ...(event.free && { free: true }) });
			else if (event.type === 'unsafe') {
				log.error(`${ai} has something that isn't one of Froggi's tools:`, event.what);
				running?.stop();
				event = { type: 'error', text: `Stopped: ${CHAT_AIS[ai].name} got access to more than Froggi's own tools (${event.what}). Please report this under Settings, Feedback.` };
			}
			write(event).forEach(show);
		};
		this.askPerson = (step, signal) =>
			new Promise((resolve) => {
				if (signal.aborted || this.answer !== answer) return resolve(false);
				const part: Extract<ChatPart, { kind: 'ask' }> = { kind: 'ask', id: randomUUID(), server: step.server, step: step.step, input: step.web ? String(Object.values(step.input)[0]) : inputWords(step.input), state: 'open', ...(step.web && { web: true }) };
				const place = parts.push(part) - 1;
				const decide = (yes: boolean) => {
					if (!this.questions.delete(part.id)) return;
					part.state = yes ? 'yes' : 'no';
					show(place);
					resolve(yes);
				};
				this.questions.set(part.id, decide);
				signal.addEventListener('abort', () => decide(false), { once: true }); // nobody waits for it anymore
				show(place);
			});

		const start = async () => {
			if (ready) await Promise.race([ready, new Promise<void>((resolve) => (stopWaiting = resolve))]);
			if (this.knows === null) {
				const known = knows();
				this.knows = typeof known === 'string' ? known : await known;
			}
			if (stopped) return;
			const given = access();
			const small = isSmallModel(ai, model, !given.key && !!(store.get(`chat.usage.${ai}`) as ChatUsage | undefined)?.free);
			running = ENGINES[ai].ask({ ...given, knows: this.knows, small, blind, text: [before, liveLine(mcpContext.storeObs?.getLive() ?? NOT_LIVE), hears].filter(Boolean).join('\n\n'), conversation: this.aiId, model, effort, phone, without, token: pass.token }, on);
			await running.done;
		};
		const answer: Running = {
			done: start(),
			stop: () => {
				stopped = true;
				pass.end(); // its program can take a moment to end
				stopWaiting();
				running?.stop();
			},
		};
		this.answer = answer;
		tell('ChatMessages', this.messages);
		tellChanged();
		await answer.done;
		pass.end();
		for (const part of parts) if (part.kind === 'ask') this.allow(part.id, false);
		if (this.answer !== answer) return false;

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
		const error = parts.find((p) => p.kind === 'error');
		this.paused ||= !!error;
		log.info(`${[ai, model, effort, phone && 'on a phone'].filter(Boolean).join(' ')} answered in ${Math.round((Date.now() - started) / 1000)} s${stopped ? ' (stopped)' : ''}`, error ? `error: ${error.text.slice(0, 200)}` : '');
		tellChanged();
		return !!error;
	}
}

/** Smaller pictures for the narrow panel: a full screenshot is several megabytes. */
export const shrink = (image: string): string => {
	const picture = nativeImage.createFromDataURL(image);
	if (picture.isEmpty() || picture.getSize().width <= SHRUNK_WIDTH) return image;
	return `data:image/jpeg;base64,${picture.resize({ width: SHRUNK_WIDTH }).toJPEG(80).toString('base64')}`;
};
