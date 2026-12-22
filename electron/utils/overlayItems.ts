import { mergeWith } from 'lodash';
import type { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import type { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { ElementPayload, GridContentItem, Overlay, PreviewOption } from '../../frontend/src/lib/models/types/overlay';
import { COL, MIN, ROW } from '../../frontend/src/lib/models/const';
import gridHelp from './gridHelp.js';
import { newId } from './functions';

/** Grid placement patch (grid is COL x COL units). Any omitted field keeps the item's current value. */
export type GridPosition = { x?: number; y?: number; w?: number; h?: number };
type Box = Required<GridPosition>;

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
		[COL]: gridHelp.item({ w: 24, h: 24, x: 0, y: 0, min: { w: MIN, h: MIN }, max: { y: COL - MIN, h: COL + 1 } }),
		id: itemId,
		elementId,
		data: payload,
	};
	if (position) {
		item[COL] = { ...item[COL], ...clampGridPosition(item[COL], position) };
	} else {
		item[COL] = { ...item[COL], ...gridHelp.findSpace(item, existingItems, COL) };
	}
	return item;
};

/** Arrays in the patch REPLACE the old array (elementTriggers, extraAnimationTriggers, visibility conditions) —
 *  an index-wise merge could never remove an entry. */
export const mergePayload = (data: ElementPayload, patch: Partial<ElementPayload>): ElementPayload =>
	mergeWith({}, data, patch, (_old: unknown, next: unknown) => (Array.isArray(next) ? next : undefined));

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
