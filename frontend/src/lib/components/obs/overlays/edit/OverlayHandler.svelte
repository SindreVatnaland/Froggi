<script lang="ts" context="module">
	import { LiveStatsScene } from '$lib/models/enum';
	import type { CustomElement } from '$lib/models/constants/customElement';
	import type {
		ElementPayload,
		GridContentItem,
		Overlay,
	} from '$lib/models/types/overlay';

	import { COL, MIN, ROW } from '$lib/models/const';

	//@ts-ignore
	import gridHelp from 'svelte-grid/build/helper/index.mjs';
	import { getElectronEmitter, getOverlays } from '$lib/utils/fetchSubscriptions.svelte';
	import isNil from 'lodash/isNil';
	import { newId } from '$lib/utils/helper';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { startCase } from 'lodash';
	import { get } from 'svelte/store';
	import { currentOverlayEditor, electronEmitter } from '$lib/utils/store.svelte';
	import { saveNow } from './panelDraft';
	import { newElementSize } from '$lib/utils/overlayElementDefaults';
	// In a .ts file of their own: Electron needs them too (the AI's overlay tools).
	export { getDefaultElementPayload, getNewElementPayload } from '$lib/utils/overlayElementDefaults';

	/** A new element on the first free place of its layer. On a full one a small box may still fit. */
	export function generateNewItem(elementId: CustomElement, data: ElementPayload, items: GridContentItem[], shape: Overlay['aspectRatio']) {
		const id = newId();
		const place = (size: { w: number; h: number }) => {
			const item = { [COL]: gridHelp.item({ ...size, x: 0, y: 0, min: { w: MIN, h: MIN }, max: { y: COL - MIN, h: COL + 1 } }), id, elementId, data };
			return { ...item, [COL]: { ...item[COL], ...gridHelp.findSpace(item, items, COL) } };
		};
		const item = place(newElementSize(elementId, shape));
		return item[COL].y + item[COL].h > ROW ? place({ w: 24, h: 24 }) : item;
	}

	/** What the canvas and the panels show. At once here; Froggi tells the AI chat. */
	export function select(layerIndex: number, itemId?: string) {
		saveNow();
		currentOverlayEditor.set({ layerIndex, itemId });
		get(electronEmitter).emit('CurrentOverlayEditor', { layerIndex, itemId });
	}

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

	export async function updateScene(overlay: Overlay, statsScene: LiveStatsScene) {
		const emitter = await getElectronEmitter();
		emitter.emit('SceneUpdate', overlay.id, statsScene, overlay[statsScene]);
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
		);
	}

	export async function duplicateLayer(
		overlayId: string,
		statsScene: LiveStatsScene,
		selectedLayerIndex: number,
	) {
		saveNow();
		const _electronEmitter = await getElectronEmitter();
		_electronEmitter.emit('LayerDuplicate', overlayId, statsScene, selectedLayerIndex);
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

	export async function notifyDisabledScene(
		overlayId: string | undefined,
		statsScene: LiveStatsScene,
	) {
		const overlay = await getOverlayById(overlayId);
		if (overlay?.[statsScene]?.active) return;
		notifications.warning(`Selected scene ${startCase(statsScene)} is disabled`, 3000);
	}
</script>
