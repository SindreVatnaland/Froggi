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

/** Where an element stands, in whole grid units: svelte-grid ends the page with an error for one above the picture or between two rows. */
export const wholeBox = ({ x, y, w, h }: Pick<GridContentItemConfig, 'x' | 'y' | 'w' | 'h'>) => ({
	x: Math.round(x),
	y: Math.max(0, Math.round(y)),
	w: Math.max(1, Math.round(w)),
	h: Math.max(1, Math.round(h)),
});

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
