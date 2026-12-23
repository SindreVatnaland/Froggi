<script lang="ts">
	import { electronEmitter, isElectron, statsScene } from '$lib/utils/store.svelte';
	import Grid from 'svelte-grid';
	import GridContent from './GridContent.svelte';
	import type { Layer, Overlay, Scene } from '$lib/models/types/overlay';
	import { COL, ROW, SCENE_TRANSITION_DELAY } from '$lib/models/const';
	import type { LiveStatsScene } from '$lib/models/enum';
	import { shownScene, wholeBox } from '$lib/utils/overlayAssets';
	import BoardContainer from '$lib/components/obs/overlays/BoardContainer.svelte';
	import { updateFont } from './CustomFontHandler.svelte';
	import { debounce, isNil } from 'lodash';
	import { onMount, tick } from 'svelte';

	export let curOverlay: Overlay;
	export let layerIds: number[] | undefined;
	export let preview: boolean = false;
	export let designWidth: number | undefined = undefined;
	export let designHeight: number | undefined = undefined;
	/** Force a scene instead of following the live game state (preview links). */
	export let sceneOverride: LiveStatsScene | undefined = undefined;

	$: overlayId = curOverlay?.id;

	let ready = false;

	let curStatsScene: LiveStatsScene;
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
	$: updateCurrentScene(curOverlay, sceneOverride ?? $statsScene, layerIds);

	let fixedLayers: Layer[] = [];
	/** How often everything went for "Nothing". The next scene gets a board of its own: one that is still leaving would take it along. */
	let left = 0;
	function updateFixedLayerItems(layers: Layer[], includedLayerIds: number[] | undefined) {
		fixedLayers = layers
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
								[COL]: {
									...item[COL],
									...wholeBox(item[COL]),
									customResizer: true,
									fixed: true,
									resizable: false,
								},
							};
						}),
					],
				};
			});
	}

	const initializeFonts = async () => {
		// A broken font must not blank the whole overlay.
		await updateFont(curOverlay).catch(console.error);
		setTimeout(() => (ready = true));
	};

	initializeFonts();

	let innerHeight = 0;
	let innerWidth = 0;
	$: effectiveWidth = designWidth ?? innerWidth;
	$: effectiveHeight = designHeight ?? innerHeight;
	$: rowHeight = effectiveHeight / ROW;
	$: curScene = curOverlay[curStatsScene];

	const handleError = (e: ErrorEvent) => {
		console.error(e);
		$electronEmitter.emit('RemoveDuplicateItems');
		setTimeout(refreshExternal, 2000);
	};

	const refreshExternal = async () => {
		// @ts-ignore
		if (!$isElectron) location.reload();
	};

	/** True while the overlay is rebuilt at a new window size: the old copies leave without out-animations. */
	let resizing = false;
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
</script>

<svelte:window on:error={handleError} on:resize={debounce(handleResize, 100)} />

{#key left}
{#if curScene && rowHeight && fixedLayers.length && ready}
	<!-- absolute: for a moment the leaving board and the next one are both here, on the same place. -->
	<div
		class="w-full h-full overflow-hidden absolute top-0 left-0 origin-top-left"
		style={`width: ${effectiveWidth}px; height: ${effectiveHeight}px;`}
	>
		<BoardContainer
			{overlayId}
			{preview}
			scene={curScene}
			bind:boardHeight={innerHeight}
			bind:boardWidth={innerWidth}
		/>
		{#each fixedLayers.slice().reverse() as layer, i}
			<div class="w-full h-full z-2 absolute" id={`layer-${layer.id}`}>
				<!-- svelte-grid reads rowHeight only when it is created — a new height (window resized) needs a new grid. -->
				{#key rowHeight}
				<Grid
					items={layer.items}
					bind:rowHeight
					gap={[0, 0]}
					let:dataItem
					cols={[[COL, COL]]}
					fastStart={true}
				>
					{#key effectiveHeight * effectiveWidth}
						<!-- Absolute: on a size change the outgoing copy outros while the new one intros —
						     in flow they stacked, showing a frozen duplicate below the live element. -->
						<div class="absolute inset-0">
							<GridContent
								{preview}
								{dataItem}
								bind:curScene
								{designWidth}
								{designHeight}
								{overlayId}
								skipOut={resizing}
								additionalDelay={SCENE_TRANSITION_DELAY +
									curScene.animation.layerRenderDelay * i}
							/>
						</div>
					{/key}
				</Grid>
				{/key}
			</div>
		{/each}
		<div class="w-full h-full z-8 absolute" />
	</div>
{/if}
{/key}
