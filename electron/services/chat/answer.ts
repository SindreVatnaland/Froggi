import type { ChatPart } from '../../../frontend/src/lib/models/types/chat';
import type { ChatEvent } from './engine';

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

/** What a step can be shown to be about. Only these: other inputs can be a key, an address or a whole picture. */
const ABOUT = ['overlayId', 'flowId', 'title', 'name', 'topicId', 'tutorialId', 'id', 'sql', 'filter', 'search', 'trigger', 'sceneName', 'scene', 'source', 'statsScene'];
const aboutOf = (input: Record<string, unknown>) => [...ABOUT.map((key) => input[key]), (input.flow as { name?: unknown } | undefined)?.name].map(text).find(Boolean)?.slice(0, 200);

/** The versions preview_overlay_options made, as the chat shows them. */
const optionsIn = (result: string): Extract<ChatPart, { kind: 'options' }> | null => {
	try {
		const { shown, shape } = JSON.parse(result);
		return { kind: 'options', shape: Number(shape) || 16 / 9, options: shown.map(({ id, title }: { id: string; title: string }) => ({ id: String(id), title: String(title) })) };
	} catch {
		return null;
	}
};

/** Builds one answer from an AI's events: adds to `parts` and returns the places that changed. `nameOf` = the name behind an id, when there is one. */
export function answerWriter(parts: ChatPart[], shrink: (image: string) => string = (image) => image, nameOf: (id?: string) => string | undefined = (id) => id): (event: ChatEvent) => number[] {
	const inputs = new Map<string, Record<string, unknown>>();
	const add = (...added: ChatPart[]) => added.map((part) => parts.push(part) - 1);
	return (event) => {
		switch (event.type) {
			case 'start':
				return add({ kind: event.kind, text: '' });
			case 'words': {
				const last = parts.at(-1);
				if (last?.kind !== 'text' && last?.kind !== 'note') return add({ kind: 'text', text: event.text });
				last.text += event.text;
				return [parts.length - 1];
			}
			case 'tool':
				inputs.set(event.id, event.input);
				return add({ kind: 'tool', id: event.id, name: event.name, state: 'running', about: nameOf(aboutOf(event.input)), started: Date.now() });
			case 'tool-done': {
				const index = parts.findIndex((p) => p.kind === 'tool' && p.id === event.id);
				const tool = parts[index];
				if (tool?.kind !== 'tool') return [];
				tool.state = event.failed ? 'failed' : 'done';
				tool.ended = Date.now();
				const input = inputs.get(event.id) ?? {};
				const overlayId = text(input.overlayId);
				if (!event.failed && tool.name === 'show_overlay_preview' && overlayId) return [index, ...add({ kind: 'preview', overlayId, scene: text(input.statsScene), background: text(input.background) })];
				const choice = !event.failed && tool.name === 'preview_overlay_options' && optionsIn(event.text);
				if (choice) return [index, ...add(choice)];
				// Pictures of the AI's own work. HUD references and the like are only for the AI.
				if (/screenshot|report_picture/.test(tool.name)) return [index, ...add(...event.images.map((image) => ({ kind: 'image' as const, src: shrink(image) })))];
				return [index];
			}
			case 'error':
				return add({ kind: 'error', text: event.text });
			default:
				return [];
		}
	};
}

/** Is there anything to see? (An AI may open a paragraph and leave it empty.) */
export const hasContent = (parts: ChatPart[]) => parts.some((p) => !('text' in p) || p.text.trim() !== '');
