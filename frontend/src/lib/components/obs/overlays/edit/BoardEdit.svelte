<script lang="ts">
	import { electronEmitter, flows, gameFrame, gameSettings, overlays, statsScene } from '$lib/utils/store.svelte';
	// @ts-ignore
	import Grid from 'svelte-grid';
	import GridContent from '$lib/components/obs/overlays/GridContent.svelte';
	import type { GridContentItem, Layer } from '$lib/models/types/overlay';
	import { COL, ROW } from '$lib/models/const';
	import BoardContainer from '../BoardContainer.svelte';
	import { updateFont } from '../CustomFontHandler.svelte';
	import { select } from './OverlayHandler.svelte';
	import { saveNow } from './panelDraft';
	import { uniqBy } from 'lodash';
	import { tick } from 'svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import { flowVideoKeys, sceneWarnings } from '$lib/utils/overlayWarnings';
	import { wholeBox } from '$lib/utils/overlayAssets';
	import { elementName } from '$lib/utils/elementKind';

	/** The canvas: every layer as it looks on stream, the selected layer's elements can be moved and resized. */
	export let overlayId: string;
	export let width: number;
	export let height: number;
	export let layerIndex: number;
	export let itemId: string | undefined;
	/** Behind everything, only while editing. */
	export let picture = '';
	export let light = false;
	export let showReplay = false;

	$: overlay = $overlays[overlayId];
	$: scene = overlay?.[$statsScene];
	$: layers = scene?.layers ?? [];
	// Elements pointing at things that don't exist (utils/overlayWarnings.ts) get a red frame.
	$: warnings = sceneWarnings(scene, flowVideoKeys($flows));
	$: rowHeight = height / ROW;
	updateFont($overlays[overlayId]);

	let items: GridContentItem[] = [];
	let syncingFromServer = false;

	function layerItems(layer: Layer | undefined) {
		const list = uniqBy(layer?.items ?? [], 'id');
		list.forEach((item) => {
			Object.assign(item[COL], wholeBox(item[COL]), { draggable: !overlay.isDemo, resizable: !overlay.isDemo });
		});
		return list;
	}
	$: {
		syncingFromServer = true;
		// Not a dependency on `items`: re-running on every grid update reset the dragged item to the saved state.
		items = layerItems(layers[layerIndex]);
		tick().then(() => (syncingFromServer = false));
	}

	const boxes = () => JSON.stringify(items.map(({ id, [COL]: b }) => [id, b.x, b.y, b.w, b.h]));
	let before = '';

	// The grid fires `change` every 100 ms while dragging / resizing and once more on release (right after
	// its `pointerup`). Save only that last one, synchronously (the next update cycle can reset `items`):
	// saving mid-drag sent each step to the app, and its echo replaced the items while the pointer was
	// still moving, so the box jumped between old and new sizes.
	let released = false;
	function save() {
		if (syncingFromServer || !released) return;
		released = false;
		items = uniqBy(items, 'id');
		items.forEach(({ [COL]: b }) => {
			if (b.y <= ROW && b.y + b.h > ROW + 1) b.h = ROW - b.y;
		});
		if (boxes() === before || !scene?.layers[layerIndex]) return; // only selected
		scene.layers[layerIndex].items = items;
		$electronEmitter.emit('SceneUpdate', overlayId, $statsScene, scene);
	}

	let canvas: HTMLElement;
	/** The element under the pointer, from any layer you can see. The selected one keeps the pointer, even under another. */
	function pick(e: PointerEvent) {
		(document.activeElement as HTMLElement | null)?.blur(); // a field gives what was typed when it is left: now, its panel is still there
		before = boxes();
		if (e.button !== 0 || (e.target as HTMLElement).closest('.handle')) return;
		const area = canvas.getBoundingClientRect();
		const x = ((e.clientX - area.left) / area.width) * COL;
		const y = ((e.clientY - area.top) / area.height) * ROW;
		const hits = layers.flatMap((layer, index) =>
			layer.preview === false && index !== layerIndex
				? []
				: (layer.items ?? [])
						.filter(({ [COL]: b }) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)
						.map(({ id }) => ({ index, id })),
		);
		const hit = hits.find((h) => h.id === itemId) ?? hits[0]; // layer 0 is drawn on top
		if (hit?.index !== layerIndex) e.stopPropagation(); // the grid only knows the selected layer
		const other = hit?.id !== itemId;
		void tick().then(() => (other ? select(hit?.index ?? layerIndex, hit?.id) : saveNow()));
	}

	const handleError = (e: Event) => {
		$electronEmitter.emit('RemoveDuplicateItems');
		console.error(e);
		setTimeout(() => location.reload(), 2000);
	};

	const place = ({ [COL]: b }: GridContentItem) =>
		`left:${(b.x / COL) * 100}%;top:${(b.y / ROW) * 100}%;width:${(b.w / COL) * 100}%;height:${(b.h / ROW) * 100}%`;
	// The name stands under the frame, above it at the bottom edge, inside when the element fills the height.
	const nameSide = ({ [COL]: b }: GridContentItem) =>
		`${b.y + b.h < ROW - 14 ? 'under' : b.y > 14 ? 'above' : 'inside'}${b.x > COL / 2 ? ' leftwards' : ''}`;
</script>

<svelte:window on:error={handleError} />

{#if scene}
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div
		class="canvas"
		class:light
		bind:this={canvas}
		style="width:{width}px;height:{height}px;font-family:{scene.font?.family};background-image:url('{picture}')"
		on:pointerdown|capture={pick}
	>
		{#if showReplay}
			<!-- The ground's opposite, whatever look the app has. -->
			<div class="fill" style="--stage-color: {light ? '#450d21' : '#d1d1d1'}"><GameStateRender settings={$gameSettings} frame={$gameFrame} camera="live" fit="cover" /></div>
		{/if}
		<BoardContainer {scene} preview={true} {overlayId} />
		<div class="fill lines" style="--cols:{overlay.aspectRatio.width * 2};--rows:{overlay.aspectRatio.height * 2}" />
		<!-- Text is fitted to its box, and svelte-grid reads rowHeight, only when they are created. -->
		{#key `${$statsScene} ${rowHeight}`}
			{#each layers as layer, i (layer.id)}
				<div class="fill" class:hidden-layer={layer.preview === false} style="z-index:{layers.length - i}">
					{#if i === layerIndex}
						<Grid
							bind:items
							{rowHeight}
							gap={[0, 0]}
							let:dataItem
							let:resizePointerDown
							cols={[[COL, COL]]}
							fastStart={true}
							on:change={save}
							on:pointerup={() => (released = true)}
						>
							<div
								class="element"
								class:selected={itemId === dataItem.id}
								class:warned={warnings[dataItem.id]}
							>
								<GridContent preview={true} {dataItem} curScene={scene} designWidth={width} designHeight={height} {overlayId} />
								{#if itemId === dataItem.id}
									<span class="name {nameSide(dataItem)}">{elementName(dataItem)}</span>
									{#if !overlay.isDemo}<div class="handle" title="Drag to resize" on:pointerdown={resizePointerDown} />{/if}
								{/if}
							</div>
						</Grid>
					{:else if layer.preview !== false}
						{#each layer.items ?? [] as dataItem (dataItem.id)}
							<div class="still" class:warned={warnings[dataItem.id]} style={place(dataItem)}>
								<GridContent preview={true} {dataItem} curScene={scene} designWidth={width} designHeight={height} {overlayId} />
							</div>
						{/each}
					{/if}
				</div>
			{/each}
		{/key}
	</div>
{/if}

<style>
	/* The canvas is a piece of the stream, not of the app: dark (or light) in both looks, with one colour for "selected". */
	.canvas {
		--mine: #f9c22e; --mine-ink: #450d21; --thin: rgba(255, 255, 255, 0.14);
		position: relative; flex: none; overflow: hidden; border: 1px solid var(--secondary-color);
		background-color: #1c1c1c; background-position: center; background-size: cover; touch-action: none;
	}
	.canvas.light { --thin: rgba(0, 0, 0, 0.14); background-color: #f4f4f4; }
	.fill { position: absolute; inset: 0; pointer-events: none; }
	.lines {
		background:
			linear-gradient(to right, var(--thin) 1px, transparent 1px) 0 0 / calc(100% / var(--cols)) 100%,
			linear-gradient(to bottom, var(--thin) 1px, transparent 1px) 0 0 / 100% calc(100% / var(--rows));
	}
	.hidden-layer { opacity: 0.45; }
	.fill :global(.svlt-grid-item) { pointer-events: auto; cursor: move; }
	.fill :global(.svlt-grid-shadow) { background: var(--mine); opacity: 0.25; }
	.still { position: absolute; }
	.element { position: relative; width: 100%; height: 100%; outline: 1px dashed var(--thin); outline-offset: -1px; }
	.element:hover { outline-color: var(--mine); }
	.element.selected { outline: 2px solid var(--mine); }
	.warned { outline: 2px solid var(--danger-color); outline-offset: -1px; }
	.name {
		position: absolute; left: -1px; z-index: 5; padding: 0 0.4375rem; background: var(--mine); color: var(--mine-ink);
		font: 600 0.75rem/1.25rem -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; white-space: nowrap; pointer-events: none;
	}
	.under { top: 100%; }
	.above { bottom: 100%; }
	.inside { bottom: 0; }
	.leftwards { right: -1px; left: auto; }
	.handle { position: absolute; right: -0.3125rem; bottom: -0.3125rem; z-index: 6; width: 0.6875rem; height: 0.6875rem; border: 1.5px solid var(--mine-ink); background: #fff; cursor: se-resize; }
</style>
