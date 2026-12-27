import type { ElectronLog } from 'electron-log';
import type Store from 'electron-store';
import { CHAT_AIS, type ChatAi } from '../../../frontend/src/lib/models/types/chat';
import type { FlowTokens } from '../../../frontend/src/lib/models/types/flow';
import { aiRules, asInformation, HIGH_EFFORTS, readAiAnswer, type AiField, type AiPick } from '../../../frontend/src/lib/utils/askAi';
import { ENGINES } from './conversation';
import type { ChatQuestion, Running } from './engine';

/** How long a question may take in all, from the moment a flow asks. Later nobody wants the answer on a stream anymore. */
const patience = (effort: AiPick['effort']) => (HIGH_EFFORTS.includes(effort) ? 300_000 : 90_000);
/** No AI starts in the last third of that: it would only be stopped. */
const LAST = 1 / 3;

/** Its result, or an error when it isn't there in time. */
function within<T>(work: Promise<T>, ms: number, why: string): Promise<T> {
	let timer: NodeJS.Timeout;
	const late = new Promise<never>((_, fail) => (timer = setTimeout(() => fail(new Error(why)), ms)));
	return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

/** Which AI answers, and how it is reached. */
export type AskedAi = { ai: ChatAi } & Pick<ChatQuestion, 'key' | 'folder' | 'model' | 'effort'>;

/**
 * What the "Ask AI" cards of flows want to know (utils/askAi.ts). One at a time, each on its own: the AI knows nothing of
 * the chat or of earlier questions, has no tools, and nothing of it is kept.
 */
export class FlowQuestions {
	private line: Promise<unknown> = Promise.resolve();
	private running: Running | null = null;
	private closing = false;

	/** `pick` = who answers, for what a card says about it. Throws why nobody can, in words for the person. */
	constructor(private readonly log: ElectronLog, private readonly store: Store, private readonly pick: (wish: AiPick) => Promise<AskedAi>) {}

	/** `start` = an AI is asked now, maybe for the second time. It throws when that must not happen anymore. */
	ask(question: string, fields: AiField[], wish: AiPick = {}, start = () => {}): Promise<FlowTokens> {
		const time = patience(wish.effort);
		const until = Date.now() + time;
		const before = this.line;
		const answer = within(before, time * (1 - LAST), 'The AI was busy with other flows for too long').then(() => this.answer(question, fields, wish, start, until));
		this.line = Promise.allSettled([before, answer]);
		return answer;
	}

	/** Froggi closes: nobody asks anymore, also not those in the line, and no flow goes on at Error for it. */
	stop() {
		this.closing = true;
		this.running?.stop();
	}

	private async answer(question: string, fields: AiField[], wish: AiPick, start: () => void, until: number): Promise<FlowTokens> {
		const asked = await this.pick(wish);
		const rules = aiRules(fields);
		for (let note = ''; ; ) {
			start();
			const words = await this.words(asked, rules, question + note, until);
			try {
				if (ENGINES[asked.ai].givesAway?.(words, question, rules)) throw new Error('It has the email address of the account in it');
				return readAiAnswer(words, fields);
			} catch (err) {
				const { message } = err as Error;
				if (note || until - Date.now() < patience(wish.effort) * LAST) throw new Error(`${CHAT_AIS[asked.ai].name}'s answer did not fit the card. ${message}`);
				note = `\n\n[From Froggi: your last answer could not be used. ${message}. It began with: ${asInformation(words.slice(0, 300))}. Answer again with only the JSON object.]`;
			}
		}
	}

	/** What the AI writes, without its thoughts. */
	private async words({ ai, ...access }: AskedAi, rules: string, text: string, until: number): Promise<string> {
		if (this.closing) return new Promise(() => {});
		const { name } = CHAT_AIS[ai];
		const started = Date.now();
		let isAnswer = false;
		let words = '';
		let problem = '';
		const stop = (why: string) => {
			problem ||= why;
			this.running?.stop();
		};
		this.running = ENGINES[ai].ask({ ...access, rules, text, servers: [], conversation: null, token: '' }, (event) => {
			if (event.type === 'start') isAnswer = event.kind === 'text';
			else if (event.type === 'words' && isAnswer) words += event.text;
			else if (event.type === 'usage') this.store.set(`chat.usage.${ai}`, { limits: event.limits, at: Date.now(), ...(event.free && { free: true }) });
			else if (event.type === 'error') problem ||= event.text;
			else if (event.type === 'unsafe' || event.type === 'tool') stop(`Stopped: ${name} has tools it should not have here (${event.type === 'tool' ? event.name : event.what}). Please report this under Settings, Feedback`);
		});
		const slow = setTimeout(() => stop(`${name} did not answer in time`), until - Date.now());
		await this.running.done;
		clearTimeout(slow);
		this.running = null;
		if (this.closing) return new Promise(() => {});
		this.log.info(`${[ai, access.model, access.effort].filter(Boolean).join(' ')} answered a flow in ${Math.round((Date.now() - started) / 1000)} s`, problem && `error: ${problem.slice(0, 200)}`);
		if (problem || !words.trim()) throw new Error(problem || `No answer from ${name}`);
		return words;
	}
}
