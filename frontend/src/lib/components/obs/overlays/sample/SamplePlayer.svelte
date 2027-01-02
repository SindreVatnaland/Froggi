<script lang="ts" module>
	import type { AssetPack } from '$lib/models/types/assetPack';
	import type { Overlay, Url } from '$lib/models/types/overlay';
	import type { SampleRun } from '$lib/utils/sampleGame';
	import type { SharedValues } from '$lib/utils/sharedValues';

	/** What the page in the frame is told, in parts. */
	export interface SampleParts { overlay?: Overlay; urls?: Url; assetPacks?: AssetPack[]; flowTexts?: Record<string, string>; sharedValues?: SharedValues; run?: SampleRun; drawn?: boolean }
</script>

<script lang="ts">
	import { MUTED_PAGE } from '$lib/models/const';
	import { InGameState } from '$lib/models/enum';
	import { pauseRun } from '$lib/utils/sampleGame';
	import { assetPacks, flowTexts, gameState, isElectron, overlays, sharedValues, urls } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	/**
	 * An overlay as viewers see it while the sample game is played. It is a page of its own in a frame (SampleGame.svelte), because overlay
	 * elements read what the whole page knows: here that stays what Froggi says, in the frame it is the sample game.
	 */
	interface Props {
		overlayId: string;
		run: SampleRun;
		/** The game itself is drawn behind the overlay, not only its stage. */
		drawn?: boolean;
	}
	let { overlayId, run, drawn = false }: Props = $props();

	let width = $state(0);
	let overlay = $derived($overlays[overlayId]);
	let shape = $derived(overlay?.aspectRatio ?? { width: 16, height: 9 });
	/** The frame's own size, as the overlay's in OBS. */
	let wide = $derived(Math.round((1920 * shape.width) / Math.max(shape.width, shape.height)));
	let high = $derived(Math.round((wide * shape.height) / shape.width));

	let frame: HTMLIFrameElement | undefined = $state();
	/** Counts how often the page in the frame has started: it is told everything again. */
	let asked = $state(0);
	const hear = ({ data, source }: MessageEvent) => { if (data === 'froggi-sample' && source === frame?.contentWindow) asked++; };
	const tell = (parts: SampleParts) => { if (asked) frame?.contentWindow?.postMessage({ froggiSample: JSON.parse(JSON.stringify(parts)) }, location.origin); };

	// The frame is a browser page, also in Froggi's own window: files come from this computer then.
	watch(() => [asked, $urls, $assetPacks, $flowTexts, $sharedValues] as const, ([, at, packs, texts, values]) =>
		tell({ urls: at && { ...at, externalResource: $isElectron ? at.localResource : at.externalResource }, assetPacks: packs, flowTexts: texts, sharedValues: values }));
	watch(() => [asked, overlay] as const, ([, now]) => tell({ overlay: now }));
	/** While somebody plays and Froggi is behind the game, it stands still: that computer has better things to do. */
	let away = $state(false);
	let still = $derived(away && $gameState === InGameState.Running);
	watch(() => [asked, run, drawn, still] as const, ([, now, game, stop]) => tell({ run: stop ? pauseRun(now, Date.now()) : now, drawn: game }));
</script>

<svelte:window onmessage={hear} onblur={() => (away = true)} onfocus={() => (away = false)} />

<div class="box" style="aspect-ratio: {shape.width} / {shape.height}" bind:clientWidth={width}>
	<iframe
		bind:this={frame}
		src="/obs/overlay/{overlayId}/preview?sample"
		title="{overlay?.title ?? 'Overlay'} with the sample game"
		name={MUTED_PAGE}
		tabindex="-1"
		style="width: {wide}px; height: {high}px; transform: scale({width / wide})"
	></iframe>
</div>

<style>
	.box { position: relative; width: 100%; overflow: hidden; }
	/* color-scheme: on a dark page a see-through frame would get a white ground. */
	iframe { position: absolute; top: 0; left: 0; border: 0; color-scheme: normal; transform-origin: top left; pointer-events: none; }
</style>
