import { cloneDeep, isEqual } from 'lodash';
import type { GridContentItem, Layer, Scene } from '../models/types/overlay';

const plain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * `current` with only what changed from `from` to `to` applied — so reverting an OLD entry keeps later
 * edits of other fields (undo a move → a colour changed after it stays). For the newest entry
 * current = from, which gives exactly `to`.
 */
export function patch(current: unknown, from: unknown, to: unknown): unknown {
	if (isEqual(from, to)) return current;
	if (!plain(current) || !plain(from) || !plain(to)) return cloneDeep(to);
	const out: Record<string, unknown> = { ...current };
	for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
		if (!(key in to)) delete out[key];
		else out[key] = patch(current[key], from[key], to[key]);
	}
	return out;
}

/**
 * What an editor did to a scene (`had` → `mine`), done to the scene as it is `now`. The editor sends the whole scene, and an AI (or another window) can have
 * changed it since: saved as it came, all those steps would be taken back. Elements and layers are found by id; what somebody took away meanwhile stays away.
 * Layers come and go by events of their own, but for the new one of "Move to layer", which has no id yet.
 */
export function ontoNewest(had: Scene, mine: Scene, now: Scene): Scene {
	type Place = { item: GridContentItem; layer: Layer };
	const places = (scene: Scene) => new Map(scene.layers.flatMap((layer) => layer.items.map((item): [string, Place] => [item.id, { item, layer }])));
	const [before, after, here] = [places(had), places(mine), places(now)];
	const layers = now.layers.map((layer) => {
		const [old, own] = [had, mine].map((scene) => scene.layers.find(({ id }) => id === layer.id));
		const next: Layer = { ...layer, items: layer.items.filter(({ id }) => after.has(id) || !before.has(id)).map((item) => patch(item, before.get(item.id)?.item, after.get(item.id)?.item) as GridContentItem) };
		if (old && own) for (const key of ['title', 'preview', 'note'] as const) if ((old[key] ?? null) !== (own[key] ?? null)) Object.assign(next, { [key]: own[key] ?? null });
		return next;
	});
	const made = new Map<Layer, Layer>();
	/** Where `layer` of `mine` is now. */
	const goal = (layer: Layer) => {
		if (layer.id != null) return layers.find(({ id }) => id === layer.id);
		if (!made.has(layer)) {
			const under = mine.layers.slice(mine.layers.indexOf(layer) + 1).find(({ id }) => id != null && layers.some((other) => other.id === id));
			made.set(layer, { ...layer, items: [] });
			layers.splice(under ? layers.findIndex(({ id }) => id === under.id) : layers.length, 0, made.get(layer)!);
		}
		return made.get(layer);
	};
	for (const [id, { item, layer }] of after) {
		const [was, is] = [before.get(id)?.layer, here.get(id)?.layer];
		if (!is && !was) (goal(layer) ?? layers[0])?.items.push(item);
		if (!is || !was || was.id === layer.id || is.id === layer.id) continue;
		const from = layers.find((other) => other.items.some((one) => one.id === id)), to = goal(layer);
		if (from && to) to.items.push(...from.items.splice(from.items.findIndex((one) => one.id === id), 1));
	}
	const settings = ({ layers: _, ...rest }: Scene) => rest;
	return { ...(patch(settings(now), settings(had), settings(mine)) as Scene), layers };
}
