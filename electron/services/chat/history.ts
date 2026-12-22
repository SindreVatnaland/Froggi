import type { ChatMessage, ChatPart } from '../../../frontend/src/lib/models/types/chat';

const TITLE_LENGTH = 80;
/** What an AI gets of an older chat at most: its end. */
const TEXT_LENGTH = 30_000;

const filesOf = (message?: ChatMessage) => (message?.parts ?? []).flatMap((p) => (p.kind === 'file' ? [p.name] : [])).join(', ');
const wordsOf = (message?: ChatMessage) => (message?.parts ?? []).map((p) => (p.kind === 'text' ? p.text.trim() : '')).filter(Boolean).join('\n');

export const titleOf = (messages: ChatMessage[]) => (wordsOf(messages[0]) || filesOf(messages[0])).replace(/\s+/g, ' ').slice(0, TITLE_LENGTH);

/** A chat as it is stored: no pictures (big), and only the names of versions to choose from (they live in memory). */
export const forHistory = (messages: ChatMessage[]): ChatMessage[] =>
	messages.map(({ from, parts }) => ({
		from,
		parts: parts.flatMap((part): ChatPart[] => {
			if (part.kind === 'image') return [];
			if (part.kind === 'file') return [{ kind: 'file', name: part.name, about: part.about }]; // its picture lies beside it (files.ts)
			if (part.kind === 'ask') return [{ ...part, input: '', state: part.state === 'yes' ? 'yes' : 'no' }]; // what was sent can be private
			if (part.kind === 'options') return [{ kind: 'note', text: `Versions to choose from: ${part.options.map((o) => o.title).join(', ')}` }];
			return [part.kind === 'tool' && part.state === 'running' ? { ...part, state: 'failed', ended: part.started } : part];
		}),
	}));

/** What was said, for an AI: one that goes on with an older chat, or looks into another one. */
export function chatAsText(messages: ChatMessage[]): string {
	const text = messages
		.map((message) => {
			const steps = message.parts.flatMap((p) => (p.kind === 'tool' && p.state === 'done' ? [[p.name, p.about].filter(Boolean).join(' ')] : []));
			const files = filesOf(message);
			return [message.from === 'user' ? 'Person:' : 'AI:', wordsOf(message), files && `(attached: ${files})`, steps.length && `(tools used: ${steps.join(', ')})`].filter(Boolean).join(' ');
		})
		.join('\n\n');
	return text.length > TEXT_LENGTH ? `[…] ${text.slice(-TEXT_LENGTH)}` : text;
}
