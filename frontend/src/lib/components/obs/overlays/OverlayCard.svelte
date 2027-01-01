<script lang="ts">
	import type { Overlay } from '$lib/models/types/overlay';
	import type { SampleRun } from '$lib/utils/sampleGame';
	import OverlayPreviewScaled from './preview/OverlayPreviewScaled.svelte';

	// One overlay in a gallery: its picture, its name and a line about it.
	interface Props {
		overlay: Overlay;
		note?: string;
		/** The sample game is played in it. */
		run?: SampleRun;
		onclick: () => void;
	}

	let { overlay, note = '', run, onclick }: Props = $props();
</script>

<button class="card" data-overlay-id={overlay.id} {onclick}>
	<div class="picture" style="aspect-ratio: {overlay.aspectRatio?.width ?? 16} / {overlay.aspectRatio?.height ?? 9};">
		<OverlayPreviewScaled overlayId={overlay.id} {run} />
	</div>
	<b>{overlay.title}</b>
	{#if note}<span class="note">{note}</span>{/if}
</button>

<style>
	.card { display: flex; flex-direction: column; width: 100%; text-align: left; }
	.picture { width: 100%; margin-bottom: 0.375rem; overflow: hidden; border: 1px solid var(--secondary-color); border-radius: 0.375rem; background: var(--tint-color); }
	.card:hover .picture { outline: 2px solid var(--secondary-color); }
	b { width: 100%; overflow: hidden; font-size: 0.8125rem; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
</style>
