<script lang="ts">
	import { isCrash, loadAgain } from '$lib/utils/loadAgain';
	import { electronEmitter, flows, gameFrame, gameSettings, overlays, statsScene } from '$lib/utils/store.svelte';
	import GridContent from '$lib/components/obs/overlays/GridContent.svelte';
	import type { GridContentItem, Layer } from '$lib/models/types/overlay';
	import { COL, MIN, ROW } from '$lib/models/const';
	import BoardContainer from '../BoardContainer.svelte';
	import { updateFont } from '../CustomFontHandler.svelte';
	import { addsToSelection, changeLayers, select, selectToo, sendScene } from './OverlayHandler.svelte';
	import { saveNow } from './panelDraft';
	import { clamp, isEmpty, isEqual, mapValues, pick, union, uniqBy } from 'lodash';
	import { tick } from 'svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import { flowVideoKeys, sceneWarnings } from '$lib/utils/overlayWarnings';
	import { wholeBox } from '$lib/utils/overlayAssets';
	import { around, frameOf, inTheWay } from '$lib/utils/arrange';
	import { placeOf, stepInside, touch, type Box } from '$lib/utils/grid';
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
	let hold: { id: string; resizes: boolean; x: number; y: number; from: Record<string, Box>; box: Record<string, Box>; moved?: boolean } | null = $state.raw(null);
	/** A frame is pulled from an empty place. `click` = what happens when it was only a press. */
	let frame: { x: number; y: number; adds: boolean; click: () => void; box?: Box } | null = $state.raw(null);
	/** What is selected, while a frame is pulled what it will be. */
	let marked = $derived.by(() => {
		const box = frame?.box;
		if (!box) return chosen;
		const inside = items.filter((i) => touch(box, i[COL])).map(({ id }) => id);
		return frame?.adds ? union(chosen, inside) : inside;
	});
	/** Nobody holds the mouse quite still while clicking. */
	const isFar = (e: PointerEvent, from: { x: number; y: number }) => Math.hypot(e.clientX - from.x, e.clientY - from.y) >= 4;
	const onGrid = (x: number, y: number) => {
		const area = canvas.getBoundingClientRect();
		return { x: ((x - area.left) / area.width) * COL, y: ((y - area.top) / area.height) * ROW };
	};
	function grab(e: PointerEvent, id: string, resizes = false) {
		const ids = !resizes && chosen.includes(id) ? chosen : [id];
		const from = Object.fromEntries(layers.flatMap((layer) => layer.items).filter((i) => ids.includes(i.id)).map((i) => [i.id, wholeBox(i[COL]) as Box]));
		if (!from[id] || overlay.isDemo) return;
		hold = { id, resizes, x: e.clientX, y: e.clientY, from, box: from };
	}
	function move(e: PointerEvent) {
		if (!e.isPrimary || !(frame || hold)) return;
		if (e.pointerType === 'mouse' && !e.buttons) return drop(); // it was let go where nobody heard it
		if (frame && (frame.box || isFar(e, frame))) frame = { ...frame, box: frameOf(onGrid(frame.x, frame.y), onGrid(e.clientX, e.clientY)) };
		if (!hold || !(hold.moved || hold.resizes || isFar(e, hold))) return;
		const area = canvas.getBoundingClientRect();
		const right = Math.round(((e.clientX - hold.x) / area.width) * COL);
		const down = Math.round(((e.clientY - hold.y) / area.height) * ROW);
		const { x, y, w, h } = hold.from[hold.id];
		if (hold.resizes) return void (hold = { ...hold, box: { [hold.id]: { x, y, w: clamp(w + right, MIN, Math.max(MIN, COL - x)), h: clamp(h + down, MIN, Math.max(MIN, ROW - y)) } } });
		const [byX, byY] = stepInside(Object.values(hold.from), right, down);
		hold = { ...hold, moved: true, box: mapValues(hold.from, (b) => ({ ...b, x: b.x + byX, y: b.y + byY })) };
	}
	function drop() {
		if (frame) {
			const { box, click } = frame, [first, ...rest] = marked;
			frame = null;
			if (box) select(layerIndex, first, rest);
			else click();
		}
		if (!hold) return;
		const { id, from, box, moved } = hold;
		hold = null;
		if (!scene) return;
		if (isEqual(box, from)) {
			if (!moved && Object.keys(from).length > 1) select(layers.findIndex((layer) => layer.items.some((i) => i.id === id)), id); // a click on one of several: only that one. Pulled against the edge they all stay
			return;
		}
		// On another element? Froggi puts it on a free layer, the other one stays.
		changeLayers(overlayId, $statsScene, (layer) => (layer.items.some((i) => box[i.id]) ? { ...layer, items: layer.items.map((i) => (box[i.id] ? { ...i, [COL]: { ...i[COL], ...box[i.id] } } : i)) } : layer));
		sendScene(overlayId, $statsScene);
	}

	let canvas: HTMLElement = $state()!;
	/** The element under the pointer, from any layer you can see. The selected ones keep the pointer, even under another. */
	function under(e: MouseEvent) {
		const { x, y } = onGrid(e.clientX, e.clientY);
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
		hold = frame = null; // Ctrl and a click on a Mac, or the right button too while something is dragged
		const hit = under(e);
		if (!hit) select(layerIndex);
		else if (!chosen.includes(hit.id)) select(hit.index, hit.id);
		onmenu?.(e);
	}
	/** Something goes on while the button is down: Escape leaves everything as it was. */
	function stop(e: KeyboardEvent) {
		if (e.key !== 'Escape' || !(hold || frame?.box)) return;
		hold = frame = null;
		e.stopImmediatePropagation();
		e.preventDefault();
	}
	/** Also for a press beside the canvas. */
	export function press(e: PointerEvent) {
		(document.activeElement as HTMLElement | null)?.blur(); // a field gives what was typed when it is left: now, its panel is still there
		if (e.button !== 0 || !e.isPrimary || (e.target as HTMLElement).closest('.handle')) return; // a second finger changes nothing
		const hit = under(e), adds = addsToSelection(e);
		const isOneOfMany = !!hit && chosen.length > 1 && chosen.includes(hit.id);
		if (isOneOfMany && !adds && overlay.isDemo) return select(hit.index, hit.id); // nothing to drag in an example
		if (adds || !(isOneOfMany || hit?.index === layerIndex)) {
			// Nothing of this layer is here (a background on another one is no obstacle): pull a frame, or click.
			const click = () => (!adds ? select(hit?.index ?? layerIndex, hit?.id) : hit && selectToo(hit.index, hit.id));
			if (e.pointerType === 'touch') void tick().then(click);
			else frame = { x: e.clientX, y: e.clientY, adds, click };
			return;
		}
		grab(e, hit!.id);
		if (isOneOfMany) return void saveNow();
		const other = hit!.id !== itemId;
		void tick().then(() => (other ? select(layerIndex, hit!.id) : saveNow()));
	}

	let going = $derived.by(() => {
		if (!hold || isEqual(hold.box, hold.from)) return;
		const here = pick(hold.box, layers.flatMap((layer) => layer.items.map(({ id }) => id))); // the AI or another window may have deleted one
		return isEmpty(here) ? undefined : here;
	});
	/** Another element of their layer lies there: Froggi puts these on a layer above when they are let go. */
	let lifted = $derived(going ? inTheWay(layers, going) : []);
	const counted = (n: number) => (n === 1 ? '1 element' : `${n} elements`);
	let goingText = $derived.by(() => {
		const ids = Object.keys(going ?? {}), held = layers.flatMap((l) => l.items).find(({ id }) => id === ids[0]);
		const name = ids.length > 1 ? counted(ids.length) : held ? elementName(held) : '';
		if (!lifted.length) return name;
		return ids.length === 1 ? `${name} goes on a layer above` : `${name}, ${lifted.length === ids.length ? 'they go' : lifted.length === 1 ? '1 goes' : `${lifted.length} go`} on a layer above`;
	});

	const handleError = (e: Event) => {
		if (isCrash(e)) $electronEmitter.emit('RemoveDuplicateItems');
		loadAgain(e);
	};

	// The name stands under the frame, above it at the bottom edge, inside when the element fills the height.
	const nameSide = (b: Box) =>
		`${b.y + b.h < ROW - 14 ? 'under' : b.y > 14 ? 'above' : 'inside'}${b.x > COL / 2 ? ' leftwards' : ''}`;
</script>

<svelte:window onerror={handleError} onpointermove={move} onpointerup={(e) => e.isPrimary && drop()} onpointercancel={(e) => { if (!e.isPrimary) return; frame = null; drop(); }} onkeydowncapture={stop} />

{#if scene}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="canvas"
		class:light
		bind:this={canvas}
		style="width:{width}px;height:{height}px;background-image:url('{picture}')"
		onpointerdowncapture={press}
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
								class:selected={!going && marked.includes(dataItem.id)}
								class:warned={warnings[dataItem.id]}
								class:held={hold?.box[dataItem.id]}
								style={placeOf(hold?.box[dataItem.id] ?? dataItem[COL])}
							>
								<GridContent preview={true} {dataItem} curScene={scene} designWidth={width} designHeight={height} {overlayId} />
								{#if itemId === dataItem.id && chosen.length < 2 && !frame?.box}
									{#if !going}<span class="name {nameSide(dataItem[COL])}">{elementName(dataItem)}</span>{/if}
									{#if !overlay.isDemo}<div class="handle" title="Drag to resize" onpointerdown={(e) => grab(e, dataItem.id, true)}></div>{/if}
								{/if}
							</div>
						{/each}
					{:else if !only && layer.preview !== false}
						{#each layer.items ?? [] as dataItem (dataItem.id)}
							<div class="still" class:selected={!going && marked.includes(dataItem.id)} class:held={hold?.box[dataItem.id]} class:warned={warnings[dataItem.id]} style={placeOf(hold?.box[dataItem.id] ?? dataItem[COL])}>
								<GridContent preview={true} {dataItem} curScene={scene} designWidth={width} designHeight={height} {overlayId} />
							</div>
						{/each}
					{/if}
				</div>
			{/each}
		{/key}
		<!-- On top of every layer: the frame, and where the held ones are going to lie. -->
		<div class="fill marks" style="z-index:{layers.length + 1}">
			{#if frame?.box}
				<div class="pull" style={placeOf(frame.box)}><span class="name {nameSide(frame.box)}">{marked.length ? counted(marked.length) : 'Nothing on this layer'}</span></div>
			{:else if going}
				{#each Object.entries(going) as [id, box] (id)}<div class="going" class:up={lifted.includes(id)} style={placeOf(box)}></div>{/each}
				{@const all = around(Object.values(going))}
				<div class="all" style={placeOf(all)}><span class="name {nameSide(all)}">{goingText}</span></div>
			{/if}
		</div>
	</div>
{/if}

<style>
	/* The canvas is a piece of the stream, not of the app: dark (or light) in both looks, with one colour for "selected". */
	.canvas {
		--mine: #f9c22e; --mine-ink: #450d21; --thin: rgba(255, 255, 255, 0.14);
		position: relative; flex: none; overflow: hidden; border: 1px solid var(--secondary-color);
		background-color: #1c1c1c; background-position: center; background-size: cover; touch-action: none; user-select: none;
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
	.marks { overflow: hidden; }
	.pull, .going, .all { position: absolute; }
	.pull { border: 1px solid var(--mine); background: rgba(249, 194, 46, 0.14); }
	.going { outline: 2px solid var(--mine); }
	.going.up { outline-style: dashed; }
	.under { top: 100%; }
	.above { bottom: 100%; }
	.inside { bottom: 0; }
	.leftwards { right: -1px; left: auto; }
	.handle { position: absolute; right: -0.3125rem; bottom: -0.3125rem; z-index: 6; width: 0.6875rem; height: 0.6875rem; border: 1.5px solid var(--mine-ink); background: #fff; cursor: se-resize; }
</style>
