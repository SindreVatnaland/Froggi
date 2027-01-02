import { cardName } from '../../../frontend/src/lib/components/flows/flowOptions';
import type { LiveStatsScene } from '../../../frontend/src/lib/models/enum';
import type { ChatPart } from '../../../frontend/src/lib/models/types/chat';
import { stepName } from '../../../frontend/src/lib/utils/chatText';
import { elementName } from '../../../frontend/src/lib/utils/elementKind';
import { SCENE_NAMES } from '../../../frontend/src/lib/utils/flowProblems';
import type { ChatEvent } from './engine';

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);
const firstOf = (values: unknown[]) => values.map(text).find(Boolean)?.slice(0, 200);
/** Only the name gets shorter, never how many there are. */
const several = ([first, ...more]: string[]) => (more.length ? `${first.slice(0, 150)} and ${more.length} more` : first);
/** An AI can give a step anything, and not every answer is JSON. */
const orNothing = <T>(read: () => T) => {
	try {
		return read();
	} catch {
		return undefined;
	}
};

/** What a step can be shown to be about. Only these: other inputs can be a key, an address or a whole picture. */
const ABOUT = ['overlayId', 'flowId', 'title', 'name', 'topicId', 'tutorialId', 'id', 'sql', 'filter', 'search', 'trigger', 'sceneName', 'scene', 'source'];
const sceneOf = ({ statsScene }: any) => SCENE_NAMES[statsScene as LiveStatsScene];
/** By their names in the editor. A Text goes by its own words, which are on the overlay anyway; everything else only by its kind: what it holds can be a key, an address or a whole picture. */
const elementsOf = (added: any[]) => several(added.filter((e) => e.elementId).map((e) => elementName({ elementId: e.elementId, data: e.payload })));
/** Steps that do something to a part of an overlay, a set or a flow: which part, in the app's own words. */
const WORDS: Record<string, (input: any) => string | undefined> = {
	search_web: ({ question }) => question,
	look_at_link: ({ url }) => new URL(url).host,
	remember: ({ note }) => note,
	add_overlay_element: (input) => elementsOf([input]),
	add_overlay_elements: ({ elements }) => elementsOf(elements),
	add_overlay_layer: ({ titles }) => several(titles.filter(Boolean)),
	rename_overlay_layer: ({ title }) => title,
	configure_overlay_scene: sceneOf,
	get_flow_schemas: ({ trigger }) => trigger && cardName('trigger', { type: trigger }),
	correct_set: ({ change, game, name, bestOf }) => (change === 'name' ? name : change === 'best_of' ? `Best of ${bestOf}` : stepName({ name: change }).replace(/game/i, game ? `$& ${game}` : '$&')),
};
const aboutOf = (tool: string, input: Record<string, any>) => firstOf([orNothing(() => WORDS[tool]?.(input)), ...ABOUT.map((key) => input[key]), input.flow?.name, sceneOf(input)]);

/** What only a step's answer tells: the name behind the id it was given, also of something that is gone now. */
const SAID = ['element', 'layer', 'flow', 'webhook', 'asked', 'forgot'];
const saidIn = (answer: string) =>
	orNothing(() => {
		const said = JSON.parse(answer);
		return firstOf(SAID.map((key) => said[key]));
	});

/** The versions preview_overlay_options made, as the chat shows them. */
const optionsIn = (answer: string) =>
	orNothing((): Extract<ChatPart, { kind: 'options' }> => {
		const { shown, shape } = JSON.parse(answer);
		return { kind: 'options', shape: Number(shape) || 16 / 9, options: shown.map(({ id, title }: { id: string; title: string }) => ({ id: String(id), title: String(title) })) };
	});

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
				return add({ kind: 'tool', id: event.id, name: event.name, state: 'running', about: nameOf(aboutOf(event.name, event.input)), started: Date.now() });
			case 'tool-done': {
				const index = parts.findIndex((p) => p.kind === 'tool' && p.id === event.id);
				const tool = parts[index];
				if (tool?.kind !== 'tool') return [];
				tool.state = event.failed ? 'failed' : 'done';
				tool.ended = Date.now();
				if (!event.failed && !tool.name.includes('__')) tool.about = saidIn(event.text) ?? tool.about; // not of an added server
				const input = inputs.get(event.id) ?? {};
				const overlayId = text(input.overlayId);
				if (!event.failed && tool.name === 'show_overlay_preview' && overlayId) return [index, ...add({ kind: 'preview', overlayId, scene: text(input.statsScene), background: text(input.background) })];
				const choice = !event.failed && tool.name === 'preview_overlay_options' && optionsIn(event.text);
				if (choice) return [index, ...add(choice)];
				// Pictures of the AI's own work, and what it saw on the web. HUD references and the like are only for the AI.
				if (/screenshot|report_picture|look_at_link/.test(tool.name)) return [index, ...add(...event.images.map((image) => ({ kind: 'image' as const, src: shrink(image) })))];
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
