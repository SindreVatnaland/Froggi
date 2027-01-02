<script lang="ts">
	import { isCrash } from '$lib/utils/loadAgain';
	import { electronEmitter, isElectron, statsScene } from '$lib/utils/store.svelte';
	import GridContent from './GridContent.svelte';
	import type { Layer, Overlay, Scene } from '$lib/models/types/overlay';
	import { COL, ROW, SCENE_TRANSITION_DELAY } from '$lib/models/const';
	import type { LiveStatsScene } from '$lib/models/enum';
	import { shownScene, wholeBox, withPlaces } from '$lib/utils/overlayAssets';
	import { placeOf } from '$lib/utils/grid';
	import { provideSceneSides } from '$lib/utils/sceneSides.svelte';
	import BoardContainer from '$lib/components/obs/overlays/BoardContainer.svelte';
	import { updateFont } from './CustomFontHandler.svelte';
	import { debounce, isNil } from 'lodash';
	import { onMount, tick } from 'svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		curOverlay: Overlay;
		layerIds: number[] | undefined;
		preview?: boolean;
		designWidth?: number | undefined;
		designHeight?: number | undefined;
		/** Force a scene instead of following the live game state (preview links). */
		sceneOverride?: LiveStatsScene | undefined;
		/** As large as fits in the window without changing its shape, in the middle. */
		ownScreen?: boolean;
	}

	let {
		curOverlay,
		layerIds,
		preview = false,
		designWidth = undefined,
		designHeight = undefined,
		sceneOverride = undefined,
		ownScreen = false
	}: Props = $props();

	let overlayId = $derived(curOverlay?.id);

	let ready = $state(false);

	let curStatsScene: LiveStatsScene = $state()!;
	function updateCurrentScene(
		curOverlay: Overlay,
		statsScene: LiveStatsScene,
		layerIds: number[] | undefined,
	): Scene | undefined {
		if (preview) {
			if (!curOverlay?.[statsScene]) return;
			updateFixedLayerItems(curOverlay[statsScene].layers, layerIds);
			curStatsScene = statsScene;
			return;
		}
		const shown = shownScene(curOverlay, statsScene);
		// Nothing for this scene: the one before leaves with its own animation.
		if (!shown) {
			if (fixedLayers.length) left++;
			fixedLayers = [];
			return;
		}
		curStatsScene = shown;
		updateFixedLayerItems(curOverlay[curStatsScene].layers, layerIds);
	}

	let fixedLayers: ReturnType<typeof withPlaces<Layer>> = $state.raw([]);
	/** How often everything went for "Nothing". The next scene gets a board of its own: one that is still leaving would take it along. */
	let left = $state(0);
	function updateFixedLayerItems(layers: Layer[], includedLayerIds: number[] | undefined) {
		const shown = layers
			?.filter(
				(layer) => isNil(includedLayerIds) || includedLayerIds?.includes(layer?.id ?? -1),
			)
			.map((layer) => {
				return {
					...layer,
					items: [
						...layer?.items.map((item) => {
							return {
								...item,
								[COL]: { ...item[COL], ...wholeBox(item[COL]) },
							};
						}),
					],
				};
			});
		fixedLayers = withPlaces(shown, fixedLayers);
	}

	// Again with every change: a font can be chosen while this page is open. A broken one must not blank the whole overlay.
	watch(() => curOverlay, (now) => void updateFont(now).catch(console.error).then(() => setTimeout(() => (ready = true))));

	let innerHeight = $state(0);
	let innerWidth = $state(0);
	let ratio = $derived((curOverlay.aspectRatio?.width ?? 16) / (curOverlay.aspectRatio?.height ?? 9));
	let effectiveWidth = $derived(designWidth ?? (ownScreen ? Math.min(innerWidth, innerHeight * ratio) : innerWidth));
	let effectiveHeight = $derived(designHeight ?? (ownScreen ? effectiveWidth / ratio : innerHeight));
	let rowHeight = $derived(effectiveHeight / ROW);
	let curScene = $derived(curOverlay[curStatsScene]);
	provideSceneSides(() => curScene);

	const handleError = (e: Event) => {
		if (!isCrash(e)) return;
		console.error(e);
		$electronEmitter.emit('RemoveDuplicateItems');
		setTimeout(refreshExternal, 2000);
	};

	const refreshExternal = async () => {
		// @ts-ignore
		if (!$isElectron) location.reload();
	};

	/** True while the overlay is rebuilt at a new window size: the old copies leave without out-animations. */
	let resizing = $state(false);
	let resizeEnd: ReturnType<typeof setTimeout>;
	const handleResize = async (e: UIEvent & { currentTarget: EventTarget & Window }) => {
		const { innerHeight: h, innerWidth: w } = e.currentTarget.window;
		if (h === innerHeight && w === innerWidth) return;
		resizing = true;
		await tick();
		innerHeight = h;
		innerWidth = w;
		clearTimeout(resizeEnd);
		resizeEnd = setTimeout(() => (resizing = false), 500);
	};

	onMount(() => {
		handleResize({ currentTarget: window } as any);
	});

	watch(() => [curOverlay, sceneOverride ?? $statsScene, layerIds] as const, (now) => void updateCurrentScene(...now));

	/** The scene has come in: what is added to it from now on doesn't wait for a turn. */
	let settled = $state(false);
	watch(() => [overlayId, curStatsScene, left, ready, effectiveWidth, effectiveHeight, !fixedLayers.length].join(), () => {
		settled = false;
		void tick().then(() => (settled = true));
	});
</script>

<svelte:window onerror={handleError} onresize={debounce(handleResize, 100)} />

{#key left}
{#if curScene && rowHeight && fixedLayers.length && ready}
	<!-- absolute: for a moment the leaving board and the next one are both here, on the same place. -->
	<div
		class="w-full h-full overflow-hidden absolute top-0 left-0 origin-top-left"
		style={`width: ${effectiveWidth}px; height: ${effectiveHeight}px;${ownScreen ? ` left: ${(innerWidth - effectiveWidth) / 2}px; top: ${(innerHeight - effectiveHeight) / 2}px;` : ''}`}
	>
		<BoardContainer
			{overlayId}
			{preview}
			scene={curScene}
			boardHeight={effectiveHeight}
			boardWidth={effectiveWidth}
			late={settled}
		/>
		{#each fixedLayers.slice().reverse() as layer, i (layer.place)}
			<div class="w-full h-full z-2 absolute" id={`layer-${layer.id}`}>
				{#each layer.items as dataItem (dataItem.id)}
					<div class="place" style={placeOf(dataItem[COL])}>
						{#key effectiveHeight * effectiveWidth}
							<!-- Absolute: on a size change the outgoing copy outros while the new one intros —
							     in flow they stacked, showing a frozen duplicate below the live element. -->
							<div class="absolute inset-0">
								<GridContent
									{preview}
									{dataItem}
									{curScene}
									{designWidth}
									{designHeight}
									{overlayId}
									skipOut={resizing}
									late={settled}
									additionalDelay={SCENE_TRANSITION_DELAY +
										curScene.animation.layerRenderDelay * i}
								/>
							</div>
						{/key}
					</div>
				{/each}
			</div>
		{/each}
		<div class="w-full h-full z-8 absolute"></div>
	</div>
{/if}
{/key}

<style>
	/* Every element keeps its own z-indexes to itself. Moved in the editor, it glides to its new place on stream. */
	.place { position: absolute; isolation: isolate; transition: left 0.2s, top 0.2s; }
</style>
