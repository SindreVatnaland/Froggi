<script lang="ts">
	import { electronEmitter, flows, gameFrame, gameSettings, overlays, statsScene } from '$lib/utils/store.svelte';
	import GridContent from '$lib/components/obs/overlays/GridContent.svelte';
	import type { GridContentItem, Layer } from '$lib/models/types/overlay';
	import { COL, MIN, ROW } from '$lib/models/const';
	import BoardContainer from '../BoardContainer.svelte';
	import { updateFont } from '../CustomFontHandler.svelte';
	import { addsToSelection, changeLayers, select, selectToo } from './OverlayHandler.svelte';
	import { saveNow } from './panelDraft';
	import { clamp, isEqual, mapValues, uniqBy } from 'lodash';
	import { tick } from 'svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import { flowVideoKeys, sceneWarnings } from '$lib/utils/overlayWarnings';
	import { wholeBox } from '$lib/utils/overlayAssets';
	import { placeOf, stepInside, type Box } from '$lib/utils/grid';
	import { elementName } from '$lib/utils/elementKind';
	import { watch } from '$lib/utils/watch.svelte';

	/** The canvas: every layer as it looks on stream, the selected layer's elements can be moved and resized. */
	interface Props {
		overlayId: string;
		width: number;
		height: number;
		layerIndex: number;
		itemId: string | undefined;
		/** Everything that is selected, `itemId` too. */
		chosen?: string[];
		/** Only the selected layer is there: nothing else is drawn or can be clicked. */
		only?: boolean;
		/** Behind everything, only while editing. */
		picture?: string;
		light?: boolean;
		showReplay?: boolean;
		/** Right click, on an element (which is selected then) or beside them all. */
		onmenu?: (at: MouseEvent) => void;
	}

	let {
		overlayId,
		width,
		height,
		layerIndex,
		itemId,
		chosen = [],
		only = false,
		picture = '',
		light = false,
		showReplay = false,
		onmenu
	}: Props = $props();

	let overlay = $derived($overlays[overlayId]);
	let scene = $derived(overlay?.[$statsScene]);
	let layers = $derived(scene?.layers ?? []);
	// Elements pointing at things that don't exist (utils/overlayWarnings.ts) get a red frame.
	let warnings = $derived(sceneWarnings(scene, flowVideoKeys($flows)));
	let rowHeight = $derived(height / ROW);
	watch(() => overlay, (now) => void updateFont(now));

	const layerItems = (layer: Layer | undefined): GridContentItem[] =>
		uniqBy(layer?.items ?? [], 'id').map((item) => {
			const box = { ...item[COL], ...wholeBox(item[COL]) };
			return isEqual(box, item[COL]) ? item : { ...item, [COL]: box };
		});
	let items = $derived(layerItems(layers[layerIndex]));

	/** The element the pointer holds, with all that are selected with it: where they were, and where they are now. Saved once, when it is let go. */
	let hold: { id: string; resizes: boolean; x: number; y: number; from: Record<string, Box>; box: Record<string, Box> } | null = $state.raw(null);
	function grab(e: PointerEvent, id: string, resizes = false) {
		const ids = !resizes && chosen.includes(id) ? chosen : [id];
		const from = Object.fromEntries(layers.flatMap((layer) => layer.items).filter((i) => ids.includes(i.id)).map((i) => [i.id, wholeBox(i[COL]) as Box]));
		if (!from[id] || overlay.isDemo) return;
		hold = { id, resizes, x: e.clientX, y: e.clientY, from, box: from };
	}
	function move(e: PointerEvent) {
		if (!hold) return;
		const area = canvas.getBoundingClientRect();
		const right = Math.round(((e.clientX - hold.x) / area.width) * COL);
		const down = Math.round(((e.clientY - hold.y) / area.height) * ROW);
		const { x, y, w, h } = hold.from[hold.id];
		if (hold.resizes) return void (hold = { ...hold, box: { [hold.id]: { x, y, w: clamp(w + right, MIN, Math.max(MIN, COL - x)), h: clamp(h + down, MIN, Math.max(MIN, ROW - y)) } } });
		const [byX, byY] = stepInside(Object.values(hold.from), right, down);
		hold = { ...hold, box: mapValues(hold.from, (b) => ({ ...b, x: b.x + byX, y: b.y + byY })) };
	}
	function drop() {
		if (!hold) return;
		const { id, from, box } = hold;
		hold = null;
		if (!scene) return;
		if (isEqual(box, from)) {
			if (Object.keys(from).length > 1) select(layers.findIndex((layer) => layer.items.some((i) => i.id === id)), id); // a click on one of several: only that one
			return;
		}
		// On another element? Froggi puts it on a free layer, the other one stays.
		changeLayers(overlayId, $statsScene, (layer) => (layer.items.some((i) => box[i.id]) ? { ...layer, items: layer.items.map((i) => (box[i.id] ? { ...i, [COL]: { ...i[COL], ...box[i.id] } } : i)) } : layer));
		$electronEmitter.emit('SceneUpdate', overlayId, $statsScene, $overlays[overlayId][$statsScene]);
	}

	let canvas: HTMLElement = $state()!;
	/** The element under the pointer, from any layer you can see. The selected ones keep the pointer, even under another. */
	function under(e: MouseEvent) {
		const area = canvas.getBoundingClientRect();
		const x = ((e.clientX - area.left) / area.width) * COL;
		const y = ((e.clientY - area.top) / area.height) * ROW;
		const hits = layers.flatMap((layer, index) =>
			(only || layer.preview === false) && index !== layerIndex
				? []
				: (layer.items ?? [])
						.filter(({ [COL]: b }) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)
						.map(({ id }) => ({ index, id })),
		);
		return hits.find((h) => h.id === itemId) ?? hits.find((h) => chosen.includes(h.id)) ?? hits[0]; // layer 0 is drawn on top
	}
	function menu(e: MouseEvent) {
		e.preventDefault();
		const hit = under(e);
		if (!hit) select(layerIndex);
		else if (!chosen.includes(hit.id)) select(hit.index, hit.id);
		onmenu?.(e);
	}
	function pick(e: PointerEvent) {
		(document.activeElement as HTMLElement | null)?.blur(); // a field gives what was typed when it is left: now, its panel is still there
		if (e.button !== 0 || (e.target as HTMLElement).closest('.handle')) return;
		const hit = under(e);
		if (addsToSelection(e)) return void (hit && tick().then(() => selectToo(hit.index, hit.id)));
		const isOneOfMany = !!hit && chosen.length > 1 && chosen.includes(hit.id);
		if (isOneOfMany || hit?.index === layerIndex) grab(e, hit!.id);
		if (isOneOfMany) return void saveNow();
		const other = hit?.id !== itemId;
		void tick().then(() => (other ? select(hit?.index ?? layerIndex, hit?.id) : saveNow()));
	}

	const handleError = (e: Event) => {
		$electronEmitter.emit('RemoveDuplicateItems');
		console.error(e);
		setTimeout(() => location.reload(), 2000);
	};

	// The name stands under the frame, above it at the bottom edge, inside when the element fills the height.
	const nameSide = ({ [COL]: b }: GridContentItem) =>
		`${b.y + b.h < ROW - 14 ? 'under' : b.y > 14 ? 'above' : 'inside'}${b.x > COL / 2 ? ' leftwards' : ''}`;
</script>

<svelte:window onerror={handleError} onpointermove={move} onpointerup={drop} onpointercancel={drop} />

{#if scene}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="canvas"
		class:light
		bind:this={canvas}
		style="width:{width}px;height:{height}px;background-image:url('{picture}')"
		onpointerdowncapture={pick}
		oncontextmenu={menu}
	>
		{#if showReplay}
			<!-- The ground's opposite, whatever look the app has. -->
			<div class="fill" style="--stage-color: {light ? '#450d21' : '#d1d1d1'}"><GameStateRender settings={$gameSettings} frame={$gameFrame} camera="live" fit="cover" /></div>
		{/if}
		<BoardContainer {scene} preview={true} {overlayId} boardWidth={width} boardHeight={height} />
		<div class="fill lines" style="--cols:{overlay.aspectRatio.width * 2};--rows:{overlay.aspectRatio.height * 2}"></div>
		<!-- Text is fitted to its box only when it is created. -->
		{#key `${$statsScene} ${rowHeight}`}
			{#each layers as layer, i (layer.id)}
				<div class="fill" class:hidden-layer={layer.preview === false} style="z-index:{layers.length - i}">
					{#if i === layerIndex}
						{#each items as dataItem (dataItem.id)}
							<div
								class="element"
								class:selected={itemId === dataItem.id || chosen.includes(dataItem.id)}
								class:warned={warnings[dataItem.id]}
								class:held={hold?.box[dataItem.id]}
								style={placeOf(hold?.box[dataItem.id] ?? dataItem[COL])}
							>
								<GridContent preview={true} {dataItem} curScene={scene} designWidth={width} designHeight={height} {overlayId} />
								{#if itemId === dataItem.id && chosen.length < 2}
									<span class="name {nameSide(dataItem)}">{elementName(dataItem)}</span>
									{#if !overlay.isDemo}<div class="handle" title="Drag to resize" onpointerdown={(e) => grab(e, dataItem.id, true)}></div>{/if}
								{/if}
							</div>
						{/each}
					{:else if !only && layer.preview !== false}
						{#each layer.items ?? [] as dataItem (dataItem.id)}
							<div class="still" class:selected={chosen.includes(dataItem.id)} class:warned={warnings[dataItem.id]} style={placeOf(hold?.box[dataItem.id] ?? dataItem[COL])}>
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
	.still, .element { position: absolute; isolation: isolate; }
	.element { pointer-events: auto; cursor: move; outline: 1px dashed var(--thin); outline-offset: -1px; }
	.held { z-index: 3; opacity: 0.8; }
	.element:hover { outline-color: var(--mine); }
	.selected, .element.selected { outline: 2px solid var(--mine); }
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
