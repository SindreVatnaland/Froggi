import { mergeWith } from 'lodash';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { Animation, type LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { ElementPayload, GridContentItem, Layer, Overlay, PreviewOption, Scene } from '../../frontend/src/lib/models/types/overlay';
import { COL, MIN, ROW } from '../../frontend/src/lib/models/const';
import { around as aroundBoxes } from '../../frontend/src/lib/utils/arrange';
import { elementName, getElementKind } from '../../frontend/src/lib/utils/elementKind';
import { freePlace, newBox } from '../../frontend/src/lib/utils/grid';
import { SWITCHED_ON } from '../../frontend/src/lib/utils/overlayElementDefaults';
import type { Cell } from './overlayMeasure';
import { newId } from './functions';

/** Grid placement patch (grid is COL x COL units). Any omitted field keeps the item's current value. */
export type GridPosition = { x?: number; y?: number; w?: number; h?: number };
type Box = Required<GridPosition>;
/** What an AI hears when another step took the layer away that it means. */
export const LAYER_GONE = 'That layer went away in this moment: get_overlay lists the ones there are.';

/** Clamps a placement patch to the grid so an element can't be positioned/sized off-canvas. */
export const clampGridPosition = (current: Box, pos: GridPosition): Box => {
	const w = Math.max(MIN, Math.min(COL, Math.round(pos.w ?? current.w)));
	const h = Math.max(MIN, Math.min(COL, Math.round(pos.h ?? current.h)));
	const x = Math.max(0, Math.min(COL - w, Math.round(pos.x ?? current.x)));
	const y = Math.max(0, Math.min(COL - h, Math.round(pos.y ?? current.y)));
	return { x, y, w, h };
};

/**
 * Builds a grid item. Uses `position` when given (clamped), otherwise auto-places in the first
 * free grid space relative to `existingItems`. Shared by single and batch element adds.
 */
export const buildGridItem = (
	elementId: CustomElement,
	payload: ElementPayload,
	existingItems: GridContentItem[],
	position?: GridPosition,
	itemId: string = newId(),
): GridContentItem => {
	const item: GridContentItem = {
		[COL]: newBox({ w: 24, h: 24 }),
		id: itemId,
		elementId,
		data: payload,
	};
	if (position) {
		item[COL] = { ...item[COL], ...clampGridPosition(item[COL], position) };
	} else {
		item[COL] = { ...item[COL], ...freePlace(item[COL], existingItems) };
	}
	return item;
};

/** The box around all of these. */
export const around = (items: GridContentItem[]): Box => aroundBoxes(items.map((item) => item[COL]));

/** A whole layer to another place or size: every element keeps its part of it. Mutates. */
export function moveLayer(layer: Layer, position: GridPosition) {
	const from = around(layer.items), to = clampGridPosition(from, position);
	// What isn't asked for stays, also where a layer reaches past the edge: nothing on it gets smaller then.
	for (const key of ['x', 'y', 'w', 'h'] as const) if ((position[key] ?? from[key]) === from[key]) to[key] = from[key];
	const along = (n: number, start: 'x' | 'y', size: 'w' | 'h') => Math.round(to[start] + ((n - from[start]) * to[size]) / from[size]);
	for (const item of layer.items) {
		const { x, y, w, h } = item[COL], [left, top] = [along(x, 'x', 'w'), along(y, 'y', 'h')];
		item[COL] = { ...item[COL], x: left, y: top, w: Math.max(MIN, along(x + w, 'x', 'w') - left), h: Math.max(MIN, along(y + h, 'y', 'h') - top) };
	}
}

/** What the grid check compares (gridCheck in overlayMeasure.ts). */
export const cellsOf = (scene: Scene): Cell[] => scene.layers.flatMap((layer) => layer.items.map((item) => {
	const { x, y, w, h } = item[COL];
	return { id: item.id, name: CustomElement[item.elementId] ?? '', called: elementName(item), kind: getElementKind(item.elementId), box: [x, y, w, h] as Cell['box'], when: JSON.stringify(item.data?.visibility?.selectedOptions ?? []) };
}));

const SHOWN = 8;
/** The layers of a scene like folders: what each is called, is for and holds, and where that is. Layer 0 is on top. */
export const layerList = (scene: Scene) => scene.layers.map((layer, index) => {
	const names = [...new Set(layer.items.map(elementName))];
	const { x, y, w, h } = layer.items.length ? around(layer.items) : { x: 0, y: 0, w: 0, h: 0 };
	return {
		layer: index, ...(layer.title && { name: layer.title }), ...(layer.note && { note: layer.note }), elements: layer.items.length,
		...(names.length && { holds: names.slice(0, SHOWN).join(', ') + (names.length > SHOWN ? ` and ${names.length - SHOWN} more` : ''), box: [x, y, w, h] }),
	};
});

/** Arrays in the patch REPLACE the old array (elementTriggers, extraAnimationTriggers, visibility conditions) —
 *  an index-wise merge could never remove an entry. An animation that took no time was off: switched on, it starts as in the editor. */
export const mergePayload = (data: ElementPayload, patch: Partial<ElementPayload>): ElementPayload => {
	const merged: ElementPayload = mergeWith({}, data, patch, (_old: unknown, next: unknown) => (Array.isArray(next) ? next : undefined));
	for (const part of ['visibility', 'animationTrigger'] as const)
		for (const way of ['in', 'out'] as const) {
			const said = patch[part]?.[way], now = merged[part]?.[way];
			if (said?.type && said.type !== Animation.None && !data[part]?.[way]?.options?.duration) now.options = { ...now.options, ...SWITCHED_ON, ...said.options };
		}
	return merged;
};

export interface OptionChange {
	itemId: string;
	payload?: Partial<ElementPayload>;
	position?: GridPosition;
}
export interface OptionElement {
	id: string;
	elementId: CustomElement;
	payload: ElementPayload;
	position?: GridPosition;
	layerIndex?: number;
}

/** Versions of an overlay to choose from (MCP preview_overlay_options). The overlay itself stays as it is. */
export function overlayOptions(overlay: Overlay, scene: LiveStatsScene, versions: { changes: OptionChange[]; add: OptionElement[] }[]): Omit<PreviewOption, 'background'>[] {
	const boxes: Box[] = [];
	const made = versions.map(({ changes, add }) => {
		const layers = overlay[scene].layers.map((layer) => ({
			...layer,
			items: layer.items.map((item) => {
				const own = changes.filter((c) => c.itemId === item.id);
				if (!own.length) return item;
				boxes.push(item[COL]);
				return own.reduce((now, { payload = {}, position = {} }) => ({ ...now, data: mergePayload(now.data, payload), [COL]: { ...now[COL], ...clampGridPosition(now[COL], position) } }), item);
			}),
		}));
		const found = layers.flatMap((layer) => layer.items.map((item) => item.id));
		const missing = changes.find((c) => !found.includes(c.itemId));
		if (missing) throw new Error(`No element "${missing.itemId}" in "${scene}"`);
		for (const { id, elementId, payload, position, layerIndex = 0 } of add) {
			const layer = layers[layerIndex];
			if (!layer) throw new Error(`No layer at index ${layerIndex} in "${scene}"`);
			layer.items = [...layer.items, buildGridItem(elementId, payload, layer.items, position, id)];
		}
		const items = [...new Set([...changes.map((c) => c.itemId), ...add.map((e) => e.id)])];
		boxes.push(...layers.flatMap((layer) => layer.items.filter((item) => items.includes(item.id)).map((item) => item[COL])));
		return { overlay: { ...overlay, [scene]: { ...overlay[scene], layers } }, items };
	});
	const focus = focusOn(boxes, overlay.aspectRatio.width / overlay.aspectRatio.height);
	return made.map((option) => ({ ...option, scene, focus }));
}

/**
 * The part of the overlay (fractions) that shows these elements with room around them, the same for every version. An
 * element is often a few percent of the overlay: too small to judge in a narrow panel. Always wide (1.5 to 2.2 : 1), so
 * several fit under each other.
 */
export function focusOn(boxes: Box[], ratio: number): PreviewOption['focus'] {
	const left = Math.min(...boxes.map((b) => b.x)) / COL;
	const top = Math.min(...boxes.map((b) => b.y)) / ROW;
	const right = Math.max(...boxes.map((b) => b.x + b.w)) / COL;
	const bottom = Math.max(...boxes.map((b) => b.y + b.h)) / ROW;
	const size = (length: number) => Math.min(1, Math.max(0.2, 3 * length));
	const h = Math.min(1, Math.max(size(bottom - top), (size(right - left) * ratio) / 2.2));
	const w = Math.min(1, Math.max(size(right - left), (1.5 * h) / ratio));
	const start = (from: number, to: number, length: number) => Math.min(1 - length, Math.max(0, (from + to - length) / 2));
	return { x: start(left, right, w), y: start(top, bottom, h), w, h };
}
