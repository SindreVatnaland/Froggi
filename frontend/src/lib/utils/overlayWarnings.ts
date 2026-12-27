import { sortBy } from 'lodash';
import { HIGHLIGHTS_FLOW_ID } from '../content/highlightsFlow';
import { CustomElement } from '../models/constants/customElement';
import { LiveStatsScene } from '../models/enum';
import { COL } from '../models/const';
import type { Flow } from '../models/types/flow';
import type { GridContentItem, Overlay, Scene } from '../models/types/overlay';
import { listsOf } from './flowEngine';
import { namesIn } from './flowList';
import { textKey } from './highlightReel';
import { isShared } from './sharedValues';
import { SELF, triggerAnimations } from './elementTriggers';

/**
 * Things an overlay points at that don't exist — e.g. after importing someone else's overlay:
 *  - a Media element (key mode) whose key no ENABLED flow sets (Set media), or a Highlight Replay element
 *    whose list no enabled flow has (a List card with that name, or a lookup that keeps its rows in it);
 *  - a "Text from a flow" element whose name no enabled flow writes to (Set text);
 *  - a Custom image element without a file: nothing is drawn on stream;
 *  - an element trigger watching an element that is no longer in the scene.
 * Shown in the editor (red outline, layer list, element settings) and to the AI (get_overlay).
 */
export type OverlayWarning = {
	text: string;
	/** Turning this flow on fixes it: the editor has a button for that (WarningList.svelte). */
	flow?: Pick<Flow, 'id' | 'name'>;
};

/** What the flows fill: "media:<key>" (Set media), "text:<name>" (Set text), "replay:<list>" (a List card's list, or a lookup's) → null when a flow that is on
 *  does it, else the flow to turn on for it (Froggi's own first: several may do the same, and only one should run). */
export type FilledKeys = Map<string, Flow | null>;
export function flowVideoKeys(flows: Flow[]): FilledKeys {
	const keys: FilledKeys = new Map();
	for (const f of sortBy(flows, (f) => (f.enabled ? 0 : f.id === HIGHLIGHTS_FLOW_ID ? 1 : 2))) {
		for (const n of f.nodes) {
			if (n.kind !== 'action') continue;
			const media = (n.data.type === 'setHighlightVideo' && n.data.key?.trim()) || 'game';
			const filled = n.data.type === 'setText' && !isShared(n.data.key) ? [`text:${textKey(n.data.key)}`] : n.data.type === 'setHighlightVideo' ? [media, ...namesIn(media)].map((key) => `media:${key}`) : listsOf(n).map((key) => `replay:${key}`);
			for (const key of filled) if (!keys.has(key)) keys.set(key, f.enabled ? null : f);
		}
	}
	return keys;
}

/** null = something plays. The same words for every element, so a layer full of them shows one line. */
const nothingPlays = (flow: Flow | null | undefined, noFlow: string, nothing = 'Nothing plays'): OverlayWarning | null => {
	if (flow === null) return null;
	return flow ? { text: `${nothing} here yet: the flow "${flow.name}" is off.`, flow: { id: flow.id, name: flow.name } } : { text: `${nothing} here yet: no flow ${noFlow}.` };
};

/** The key a Video element plays (payload.video, older payload.highlight; default "game"). */
export const videoKey = (item: GridContentItem) => (item.data?.video?.key ?? item.data?.highlight?.key ?? '').trim() || 'game';

/** Warnings per item id for one scene. */
export function sceneWarnings(scene: Scene | undefined, videoKeys: FilledKeys): Record<string, OverlayWarning[]> {
	const items = (scene?.layers ?? []).flatMap((l) => l.items ?? []);
	const ids = new Set(items.map((i) => i.id));
	const out: Record<string, OverlayWarning[]> = {};
	const add = (id: string, w: OverlayWarning | null) => w && (out[id] = [...(out[id] ?? []), w]);
	for (const item of items) {
		if (item.elementId === CustomElement.PostGameHighlightVideo && item.data?.video?.source !== 'file')
			add(item.id, nothingPlays(videoKeys.get(`media:${videoKey(item)}`), `sets "${videoKey(item)}" (card "Set media")`));
		const text = textKey(item.data?.text?.key);
		if (item.elementId === CustomElement.FlowText) add(item.id, nothingPlays(videoKeys.get(`text:${text}`), `sets "${text}" (card "Set text")`, 'No text'));
		if (item.elementId === CustomElement.CustomImage && !item.data?.image?.name) add(item.id, { text: 'No picture here yet: choose a file.' });
		const list = (item.data?.replay?.list ?? '').trim() || 'slippiReplayHighlights';
		if (item.elementId === CustomElement.HighlightReplay) add(item.id, nothingPlays(videoKeys.get(`replay:${list}`), `fills the list "${list}" (card "List")`));
		triggerAnimations(item.data).forEach((t, i) => {
			const missing = (t.elementTriggers ?? []).filter((e) => e.source !== SELF && !ids.has(e.source));
			if (missing.length) add(item.id, { text: `Animation ${i + 1} watches ${missing.length > 1 ? `${missing.length} elements that are` : 'an element that is'} no longer in this scene.` });
		});
	}
	return out;
}

/** Every warning of an overlay: scene → item id → warnings (scenes without any left out). */
export function overlayWarnings(overlay: Overlay, flows: Flow[]): Partial<Record<LiveStatsScene, Record<string, OverlayWarning[]>>> {
	const keys = flowVideoKeys(flows);
	const out: Partial<Record<LiveStatsScene, Record<string, OverlayWarning[]>>> = {};
	for (const scene of Object.values(LiveStatsScene)) {
		const w = sceneWarnings(overlay[scene], keys);
		if (Object.keys(w).length) out[scene] = w;
	}
	return out;
}

/** Pairs of element ids whose boxes overlap on one layer ("a|b", a < b). Elements that overlap belong on separate
 *  layers — the editor's grid can't move them, and a write that adds a new pair is refused (storeOverlay.setScene). */
export function layerOverlaps(scene: Scene | undefined | null): Set<string> {
	const pairs = new Set<string>();
	for (const layer of scene?.layers ?? []) {
		const boxes = layer.items.map((i) => ({ ...i[COL], id: i.id })).filter((b) => b.w > 0 && b.h > 0);
		for (let i = 0; i < boxes.length; i++)
			for (let j = i + 1; j < boxes.length; j++) {
				const [a, b] = [boxes[i], boxes[j]];
				if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h)
					pairs.add([a.id, b.id].sort().join('|'));
			}
	}
	return pairs;
}
