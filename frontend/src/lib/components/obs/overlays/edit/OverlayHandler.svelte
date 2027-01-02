<script lang="ts" module>
	import { LiveStatsScene } from '$lib/models/enum';
	import type { CustomElement } from '$lib/models/constants/customElement';
	import type {
		ElementPayload,
		GridContentItem,
		Layer,
		Overlay,
		OverlayEditor,
		Scene,
	} from '$lib/models/types/overlay';

	import { COL, ROW } from '$lib/models/const';

	//@ts-ignore
	import { freePlace, newBox } from '$lib/utils/grid';
	import { getElectronEmitter, getOverlays } from '$lib/utils/fetchSubscriptions.svelte';
	import isNil from 'lodash/isNil';
	import { newId } from '$lib/utils/helper';
	import { get } from 'svelte/store';
	import { currentOverlayEditor, electronEmitter, isElectron, overlays } from '$lib/utils/store.svelte';
	import { saveNow } from './panelDraft';
	import { sending } from '$lib/utils/heardScenes';
	import { newElementSize } from '$lib/utils/overlayElementDefaults';
	// In a .ts file of their own: Electron needs them too (the AI's overlay tools).
	export { getDefaultElementPayload, getNewElementPayload } from '$lib/utils/overlayElementDefaults';

	/** A new element on the first free place of its layer. On a full one a small box may still fit. */
	export function generateNewItem(elementId: CustomElement, data: ElementPayload, items: GridContentItem[], shape: Overlay['aspectRatio']) {
		const id = newId();
		const place = (size: { w: number; h: number }) => {
			return { [COL]: { ...newBox(size), ...freePlace(size, items) }, id, elementId, data };
		};
		const item = place(newElementSize(elementId, shape));
		return item[COL].y + item[COL].h > ROW ? place({ w: 24, h: 24 }) : item;
	}

	/** What the canvas and the panels show. At once here; Froggi tells the AI chat. */
	export function select(layerIndex: number, itemId?: string, also?: string[]) {
		saveNow();
		keepSelected({ layerIndex, itemId, also: also?.length ? also : undefined });
	}
	/** The same selection, on a layer that has another number now. */
	export function keepSelected(now: OverlayEditor) {
		currentOverlayEditor.set(now);
		if (get(isElectron)) get(electronEmitter).emit('CurrentOverlayEditor', now); // a browser's editor has a choice of its own
	}
	/** One more, or one less when it was selected. */
	export function selectToo(layerIndex: number, id: string) {
		const { itemId, also = [] } = get(currentOverlayEditor) ?? {};
		const all = itemId ? [itemId, ...also] : [];
		const next = all.includes(id) ? all.filter((one) => one !== id) : [id, ...all];
		select(layerIndex, next[0], next.slice(1));
	}
	/** Shift or Ctrl (Cmd on a Mac, where Ctrl opens the menu). */
	export const addsToSelection = (e: MouseEvent) => e.shiftKey || e.metaKey || (e.ctrlKey && !/^Mac/.test(navigator.platform));

	/** Something changed in a scene: new all the way down to it, so everybody who shows it hears of it. Saved by whoever calls this. */
	export const changeScene = (overlayId: string, live: LiveStatsScene, change: (scene: Scene) => Partial<Scene>) =>
		overlays.update((all) => {
			const scene = all[overlayId]?.[live];
			return scene ? { ...all, [overlayId]: { ...all[overlayId], [live]: { ...scene, ...change(scene) } } } : all;
		});
	export const changeLayers = (overlayId: string, live: LiveStatsScene, change: (layer: Layer, index: number) => Layer) =>
		changeScene(overlayId, live, ({ layers }) => ({ layers: layers.map(change) }));
	export const changeItem = (overlayId: string, live: LiveStatsScene, id: string, change: (item: GridContentItem) => GridContentItem) =>
		changeLayers(overlayId, live, (layer) =>
			layer.items.some((i) => i.id === id) ? { ...layer, items: layer.items.map((i) => (i.id === id ? change(i) : i)) } : layer,
		);

	export async function getOverlayById(
		overlayId: string | undefined,
	): Promise<Overlay | undefined> {
		if (isNil(overlayId)) return;
		const overlays = await getOverlays();
		return overlays[overlayId];
	}

	export async function updateOverlay(overlay: Overlay) {
		const emitter = await getElectronEmitter();
		emitter.emit('OverlayUpdate', overlay);
	}

	/** Saves a scene as the page has it now. */
	export function sendScene(overlayId: string, live: LiveStatsScene) {
		const mine = get(overlays)[overlayId]?.[live];
		if (mine) get(electronEmitter).emit('SceneUpdate', overlayId, live, mine, ...sending(overlayId, live, mine));
	}

	export async function duplicateOverlay(overlay: Overlay) {
		const emitter = await getElectronEmitter();
		emitter.emit('OverlayDuplicate', overlay.id);
	}

	export async function deleteOverlay(overlayId: string | undefined) {
		if (!overlayId) return;
		const emitter = await getElectronEmitter();
		emitter.emit('OverlayDelete', overlayId);
	}

	export async function newLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		sceneId: number | undefined,
		layerIndex: number,
	) {
		if (!sceneId) return;

		saveNow(); // Froggi changes the layers of what it has saved
		const _electronEmitter = await getElectronEmitter();
		_electronEmitter.emit('LayerNew', overlayId, statsScene, sceneId, layerIndex);
	}

	export async function moveLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		sceneId: number | undefined,
		layerIndex: number,
		relativeSwap: number,
		layerId: number | undefined,
	) {
		if (!sceneId) return;
		saveNow();
		const _electronEmitter = await getElectronEmitter();
		_electronEmitter.emit(
			'LayerMove',
			overlayId,
			statsScene,
			sceneId,
			layerIndex,
			relativeSwap,
			layerId,
		);
	}

	export async function duplicateLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		selectedLayerIndex: number,
		layerId: number | undefined,
	) {
		saveNow();
		const _electronEmitter = await getElectronEmitter();
		_electronEmitter.emit('LayerDuplicate', overlayId, statsScene, selectedLayerIndex, layerId);
		return selectedLayerIndex;
	}

	export async function deleteLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		sceneId: number | undefined,
		layerId: number | undefined,
	): Promise<void> {
		if (!sceneId || isNil(layerId)) return;
		saveNow();
		const _electronEmitter = await getElectronEmitter();
		_electronEmitter.emit('LayerDelete', overlayId, statsScene, sceneId, layerId);
	}
</script>
