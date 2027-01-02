import { CustomElement } from '../models/constants/customElement';
import type { LiveStatsScene } from '../models/enum';
import type { ChatPart } from '../models/types/chat';
import type { Overlay } from '../models/types/overlay';
import { PAGES, PHONE_PAGES, pageTitle } from './pages';

/** The pages behind an overlay and behind a version to choose from in the chat, with example values while nobody plays. */
export const previewPath = ({ overlayId, scene, background }: Extract<ChatPart, { kind: 'preview' }>) =>
	`/obs/overlay/${encodeURIComponent(overlayId)}/preview?controls${scene ? `&scene=${encodeURIComponent(scene)}` : ''}${background ? `&bg=${encodeURIComponent(background)}` : ''}`;
export const optionPath = (id: string) => `/obs/overlay/option/preview?controls&option=${encodeURIComponent(id)}`;

const inLine = (text: string, most = 60) => JSON.stringify(text.slice(0, most));
/** What the page of a flow or a webhook says about itself (`pageAbout`). `card`: the selected one, as it reads on the canvas.
 *  `isKept` false = a browser on another computer: there the AI can't read what isn't saved. */
export const workAbout = (what: string, { id, name, card, isUnsaved, isKept = true, missing = [] }: { id?: string; name: string; card?: { id: string; words: string }; isUnsaved: boolean; isKept?: boolean; missing?: string[] }): string[] => [
	`${what} ${inLine(name)}${id ? `, id ${id}` : ''}`,
	...(card ? [`selected card ${inLine(card.words, 80)}, id ${card.id}`] : []),
	...(isUnsaved ? [isKept ? 'unsaved edits, read them before you answer' : 'unsaved edits that you can\'t read: ask them to save first'] : []),
	...(missing.length ? [`missing before it can be saved: ${inLine(missing.slice(0, 3).join('. '), 240)}`] : []),
];

/** What is open in Froggi, for the AI only: goes in front of each message. A title can come from someone else's
 *  overlay file, so it is quoted and short. */
export function openPageLine(path: string, scene: LiveStatsScene, overlay?: Overlay, itemId?: string, more: string[] = []): string {
	const about = [`${pageTitle(path) ?? 'Page'} (${path})`, ...more];
	if (overlay) {
		about.push(`overlay ${JSON.stringify(overlay.title.slice(0, 60))}, id ${overlay.id}${overlay.isDemo ? ', demo (read-only)' : ''}`, `scene ${scene}`);
		const item = overlay[scene]?.layers.flatMap((layer) => layer.items).find((i) => i.id === itemId);
		if (item) about.push(`selected element ${CustomElement[item.elementId] ?? item.elementId}, id ${item.id}`);
	}
	return `[Open in Froggi: ${about.join('; ')}]`;
}

/**
 * The little Markdown the chat shows (bold, italic, code, links, lists), returned as data and drawn as elements:
 * whatever an AI writes, or read somewhere, never becomes HTML.
 */
export interface Inline {
	text: string;
	bold?: boolean;
	italic?: boolean;
	code?: boolean;
	/** A web page, or a page of Froggi ("/settings"). */
	url?: string;
}
export type Block = { kind: 'paragraph' | 'heading'; content: Inline[] } | { kind: 'item'; mark: string; depth: number; content: Inline[] } | { kind: 'code'; text: string };

// No lookbehind for what stands before a *: iPhones before iOS 16.4 can't read the file then, and every page stays empty.
const INLINE = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|(https?:\/\/[^\s<>)\]]*[^\s<>)\].,;:!?'"])|\*([^\s*](?:[^*]*[^\s*])?)\*(?![\w*])/g;
/** Web pages and Froggi's own, as far as this device has them. A page that doesn't exist would reload the whole window. */
const isSafe = (url: string, phone: boolean) => {
	if (/^https?:\/\//i.test(url)) return true;
	const [page, part] = url.split('#'), path = page.split('?')[0];
	// Its Settings has only one part with an address.
	if (phone) return (PHONE_PAGES.some((p) => p.path === path) && (!part || part === 'host-password')) || /^\/(obs\/tutorial\/[^/]+|set\/tutorial)$/.test(path);
	return !!pageTitle(path) && !PAGES.some((p) => p.path === path && p.phoneOnly);
};

function parseInline(text: string, phone: boolean, style: Omit<Inline, 'text'> = {}): Inline[] {
	const found: Inline[] = [];
	let end = 0;
	for (const match of text.matchAll(INLINE)) {
		const [whole, code, bold, label, url, bare, italic] = match;
		if (italic && /[\w*]/.test(text[match.index! - 1] ?? '')) continue; // 2*3*4
		if (match.index! > end) found.push({ ...style, text: text.slice(end, match.index) });
		end = match.index! + whole.length;
		if (code) found.push({ ...style, code: true, text: code });
		else if (bold) found.push(...parseInline(bold, phone, { ...style, bold: true }));
		else if (italic) found.push(...parseInline(italic, phone, { ...style, italic: true }));
		else if (bare) found.push({ ...style, text: bare, url: bare });
		else found.push(...parseInline(label, phone, isSafe(url, phone) ? { ...style, url } : style));
	}
	if (end < text.length) found.push({ ...style, text: text.slice(end) });
	return found;
}

/** Works on unfinished text too: it is called while the answer is still being written. */
export function parseChatText(text: string, phone = false): Block[] {
	const blocks: Block[] = [];
	let open: { block: { content: Inline[] }; text: string } | null = null;
	const close = () => {
		if (open) open.block.content = parseInline(open.text, phone);
		open = null;
	};
	const start = (block: Extract<Block, { content: Inline[] }>, first: string) => {
		close();
		blocks.push(block);
		open = { block, text: first };
	};
	const lines = text.split('\n');
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (/^\s*```/.test(line)) {
			close();
			const code: string[] = [];
			while (++i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i]);
			blocks.push({ kind: 'code', text: code.join('\n') });
			continue;
		}
		const item = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/.exec(line);
		const heading = /^#{1,6}\s+(.*)$/.exec(line);
		if (!line.trim() || /^\s*([-*_])\1{2,}\s*$/.test(line)) close();
		else if (heading) {
			start({ kind: 'heading', content: [] }, heading[1]);
			close();
		} else if (item) start({ kind: 'item', mark: /\d/.test(item[2]) ? item[2] : '•', depth: Math.min(3, Math.floor(item[1].length / 2)), content: [] }, item[3]);
		else if (open) (open as { text: string }).text += `\n${line.trim()}`;
		else start({ kind: 'paragraph', content: [] }, line.trim());
	}
	close();
	return blocks;
}

export type ToolPart = Extract<ChatPart, { kind: 'tool' }>;
export type Shown = Exclude<ChatPart, { kind: 'tool' }> | { kind: 'steps'; tools: ToolPart[] };

/** What the AI did right after each other becomes one line: building an overlay takes dozens of steps. */
export function groupSteps(parts: ChatPart[]): Shown[] {
	const shown: Shown[] = [];
	for (const part of parts) {
		if ('text' in part && !part.text.trim()) continue; // opened and left empty
		const last = shown.at(-1);
		if (part.kind !== 'tool') shown.push(part);
		else if (last?.kind === 'steps') last.tools.push(part);
		else shown.push({ kind: 'steps', tools: [part] });
	}
	return shown;
}

/** "get_obs_layout" → "Get OBS layout", "correct_startgg_result" → "Correct start.gg result", "move_overlay_element" → "Move element" (which one stands behind it), and of an added server "home__turn_on" → "Home: turn on". "save_flow" mostly only changes what is on the canvas: the person saves. */
export const stepName = ({ name }: { name: string }) => (name.charAt(0).toUpperCase() + name.slice(1)).replace('__', ': ').replace(/_/g, ' ').replace(/ overlay (?=element|layer|scene)/, ' ').replace(/\bobs\b/i, 'OBS').replace(/\bstartgg\b/, 'start.gg').replace(/^Save flow$/, 'Update flow');

/** Does a step take or show a picture, look at something, or change something? */
export const stepKind = ({ name }: ToolPart) => (/screenshot|preview/.test(name) ? 'picture' : /(^|__)(get|list|explain|describe|query|read|search|look|measure|diagnose)(_|$)/.test(name) ? 'look' : 'change');

/** One line for a group: what is running now, else what was done and how long it took. */
export function stepsWords(tools: ToolPart[]): string {
	const now = tools.find((t) => t.state === 'running');
	if (now) return stepName(now);
	const failed = tools.filter((t) => t.state === 'failed').length;
	const what = tools.length === 1 ? `${stepName(tools[0])}${failed ? ' (failed)' : ''}` : `${tools.length} steps${failed ? `, ${failed} failed` : ''}`;
	const seconds = Math.round((Math.max(...tools.map((t) => t.ended ?? t.started)) - tools[0].started) / 1000);
	return [what, seconds >= 60 ? `${Math.floor(seconds / 60)}m ${seconds % 60}s` : seconds && `${seconds}s`].filter(Boolean).join(', ');
}
