import { LiveStatsScene, SceneBackground } from '../models/enum';
import { CustomElement } from '../models/constants/customElement';
import type { GridContentItemConfig, Overlay, Scene } from '../models/types/overlay';
import { SCENE_NAMES } from './flowProblems';

export const isVideoFile = (name: string | undefined) => /\.(mp4|webm)$/i.test(name ?? '');

/**
 * The scene an overlay shows for a live scene: itself, or when it is off the one it names ("Show instead"). Is that one
 * off too, it goes on from there. null = nothing: a scene that names itself, or a circle (Menu's standard is Menu).
 */
export function shownScene(overlay: Overlay | undefined, scene: LiveStatsScene): LiveStatsScene | null {
	for (const seen = new Set<LiveStatsScene>(); !seen.has(scene); ) {
		if (overlay?.[scene]?.active) return scene;
		seen.add(scene);
		scene = overlay?.[scene]?.fallback ?? LiveStatsScene.Menu;
	}
	return null;
}

/** Where an element stands, in whole units of the grid (utils/grid.ts), never above the picture. */
export const wholeBox = ({ x, y, w, h }: Pick<GridContentItemConfig, 'x' | 'y' | 'w' | 'h'>) => ({
	x: Math.round(x),
	y: Math.max(0, Math.round(y)),
	w: Math.max(1, Math.round(w)),
	h: Math.max(1, Math.round(h)),
});

/**
 * A scene's layers, each with the place it is drawn in (`last`: those on screen). While the scene stays a layer keeps its own, also when others are
 * added, moved or taken away: it doesn't leave and come in again. The next scene's layers come in where the last one's leave, by their order from the
 * back, and so do the layers of an old overlay that have no id.
 */
export function withPlaces<T extends { id?: number }>(layers: T[], last: { id?: number; place: number | string }[]): (T & { place: number | string })[] {
	const places = new Map(last.map(({ id, place }) => [id, place]));
	const stays = new Set(layers.map(({ id }) => id)).size === layers.length && layers.some(({ id }) => places.has(id));
	return layers.map((layer, i) => ({ ...layer, place: stays ? (places.get(layer.id) ?? `layer ${layer.id}`) : layers.length - 1 - i }));
}

/** The name an overlay's own font has on a page: several overlays can be on one, and the scenes of all are called the same. */
export const ownFont = (overlayId: string, family: string) => `${overlayId} ${family}`;

/**
 * The font an element is drawn with. An own one, called after the element or its scene, is there once its file is `loaded`: until then the element has
 * the scene's, and the scene the page's ("default"). One of another element too: old copies have its name (uniqueItemIds), and an undo brings them back.
 */
export function drawnFont(overlayId: string, itemId: string, family: string | undefined, sceneFamily: string | undefined, loaded: Record<string, unknown>): string | undefined {
	const drawn = (name: string | undefined) => {
		if (!name) return name;
		if (ownFont(overlayId, name) in loaded) return `'${ownFont(overlayId, name)}'`;
		return name === itemId || Object.values<string>(LiveStatsScene).includes(name) ? 'default' : name;
	};
	const mine = drawn(family);
	return mine === 'default' ? drawn(sceneFamily) : mine;
}

/** Said at a scene that is off. */
export function offText(overlay: Overlay | undefined, scene: LiveStatsScene): string | undefined {
	if (!overlay || overlay[scene]?.active) return;
	const shown = shownScene(overlay, scene);
	return shown ? `Off. ${SCENE_NAMES[shown]} is shown instead.` : 'Off. Nothing is shown.';
}

/** Image / video URLs one scene uses: its background and every Custom Image element. */
export function sceneAssets(scene: Scene | undefined, overlayId: string, base: string): string[] {
	if (!scene) return [];
	const custom = (name: string) => `${base}/public/custom/${overlayId}/image/${encodeURI(name)}`;
	const urls: string[] = [];
	const bg = scene.background;
	if (bg?.type === SceneBackground.Image && bg.image?.src) urls.push(`/image/backgrounds/${bg.image.src}`);
	if (bg?.type === SceneBackground.ImageCustom && bg.customImage?.name) urls.push(custom(bg.customImage.name));
	for (const layer of scene.layers ?? [])
		for (const item of layer.items ?? [])
			if (item?.elementId === CustomElement.CustomImage && item.data?.image?.name) urls.push(custom(item.data.image.name));
	return urls;
}

/** What to load first (the scene on screen now) and what to warm up after (every other scene). */
export function preloadPlan(overlay: Overlay, current: LiveStatsScene, base: string): { first: string[]; rest: string[] } {
	const shown = shownScene(overlay, current);
	const first = [...new Set(sceneAssets(shown ? overlay[shown] : undefined, overlay.id, base))];
	const all = Object.values(LiveStatsScene).flatMap((s) => sceneAssets(overlay[s as LiveStatsScene], overlay.id, base));
	return { first, rest: [...new Set(all)].filter((u) => !first.includes(u)) };
}
