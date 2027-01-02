<script lang="ts" module>
	/** Kept on this computer: is it open, which game, and how far it was moved from its own place. */
	export interface LivePlace { open: boolean; format: SampleFormat; x: number; y: number }
	export const livePlace = (): LivePlace => ({ open: true, format: 'singles', x: 0, y: 0, ...JSON.parse(localStorage.getItem('editorLive') ?? '{}') });
	export const keepLive = (place: LivePlace) => localStorage.setItem('editorLive', JSON.stringify(place));
</script>

<script lang="ts">
	import { ChevronDown } from 'lucide-svelte';
	import { clamp } from 'lodash';
	import { onMount } from 'svelte';
	import SamplePlayer from '../sample/SamplePlayer.svelte';
	import SampleMoments from '../sample/SampleMoments.svelte';
	import { runScene, type SampleFormat, type SampleRun } from '$lib/utils/sampleGame';
	import type { Overlay } from '$lib/models/types/overlay';
	import { statsScene } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	/**
	 * The whole overlay as viewers see it, beside the canvas where one layer is edited. Its own place is the corner at the bottom right, where
	 * the canvas makes room for it (Edit.svelte); moved by its title it stands where somebody put it, over anything in the editor.
	 */
	interface Props {
		overlay: Overlay;
		/** How high the space around the canvas is: it is never higher, or its title and the scene tabs would be covered. */
		room: number;
		place: LivePlace;
		height?: number;
		width?: number;
	}
	let { overlay, room, place = $bindable(), height = $bindable(0), width = $bindable(0) }: Props = $props();

	let run: SampleRun = $state.raw(runScene(place.format, $statsScene, Date.now()));
	watch(() => $statsScene, (scene) => void (run = runScene(run.format, scene, Date.now()))); // the tab that is edited
	const change = (now: Partial<LivePlace>) => keepLive((place = { ...place, ...now }));
	const play = (format: SampleFormat) => {
		run = { ...run, format };
		change({ format });
	};

	let box: HTMLElement | undefined = $state();
	let held: { x: number; y: number; from: LivePlace } | undefined;
	/** It stays in the editor, whole. */
	const within = (x: number, y: number) => {
		const editor = box!.parentElement!.getBoundingClientRect(), at = box!.getBoundingClientRect(), left = at.left - place.x, top = at.top - place.y;
		return { x: Math.round(clamp(x, editor.left - left, Math.max(editor.left - left, editor.right - left - at.width))), y: Math.round(clamp(y, editor.top - top, Math.max(editor.top - top, editor.bottom - top - at.height))) };
	};
	function grab(e: PointerEvent) {
		if (e.button !== 0 || (e.target as HTMLElement).closest('button, select')) return;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		held = { x: e.clientX, y: e.clientY, from: place };
	}
	const move = (e: PointerEvent) => { if (held) place = { ...place, ...within(held.from.x + e.clientX - held.x, held.from.y + e.clientY - held.y) }; };
	function drop() {
		if (!held) return;
		held = undefined;
		change(Math.hypot(place.x, place.y) < 40 ? { x: 0, y: 0 } : {}); // near its own place: there
	}
	// Where it was put can be outside now: the editor got smaller, or its panels stand somewhere else.
	onMount(() => {
		const size = new ResizeObserver(() => { if (place.x || place.y) place = { ...place, ...within(place.x, place.y) }; });
		size.observe(box!.parentElement!.querySelector('.stage')!);
		return () => size.disconnect();
	});

	const WIDE = 368, HIGH = 320;
	let tall = $derived((overlay.aspectRatio?.height ?? 9) / (overlay.aspectRatio?.width ?? 16));
	/** The picture's height where there is room, and where there is little (the panels stand under the canvas): without the space, the title and one row below it. */
	let full = $derived(Math.min(HIGH, WIDE * tall));
	let small = $derived(room > 0 && room < full + 142);
	let high = $derived(small ? Math.max(90, Math.min(full, room - 112)) : full);
</script>

<section class="live frame" aria-label="Live preview" bind:this={box} bind:clientHeight={height} bind:clientWidth={width} style="width: {small ? clamp(high / tall, 240, WIDE) : WIDE}px; transform: translate({place.x}px, {place.y}px)">
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<header onpointerdown={grab} onpointermove={move} onpointerup={drop} onpointercancel={drop}>
		<b>Live preview</b>
		<select class="field" aria-label="Sample game" value={place.format} onchange={(e) => play(e.currentTarget.value as SampleFormat)}>
			<option value="singles">Singles</option>
			<option value="doubles">Doubles</option>
		</select>
		<button class="btn btn-icon" title="Hide the live preview" aria-label="Hide the live preview" onclick={() => change({ open: false })}><ChevronDown size={16} /></button>
	</header>
	<div class="picture"><div style="width: min(100%, {high / tall}px)"><SamplePlayer overlayId={overlay.id} {run} drawn /></div></div>
	<footer><SampleMoments bind:run {small} /></footer>
</section>

<style>
	.live { position: absolute; right: 0.75rem; bottom: 3.75rem; z-index: 20; grid-area: middle; max-width: calc(100% - 1.5rem); overflow: hidden; border-color: var(--secondary-color); background-color: var(--primary-color); }
	header { display: flex; align-items: center; gap: 0.5rem; padding: 0.375rem 0.375rem 0.375rem 0.75rem; cursor: move; touch-action: none; user-select: none; }
	header b { flex: 1; font-size: 0.8125rem; }
	header .field { height: 1.75rem; font-size: 0.8125rem; }
	header .btn { height: 1.75rem; }
	.picture { display: flex; justify-content: center; background-color: var(--tint-color); border-block: 1px solid var(--line-color); }
	footer { padding: 0.5rem; font-size: 0.8125rem; }
</style>
