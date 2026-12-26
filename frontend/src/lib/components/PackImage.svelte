<script lang="ts">
	import { closeUpView, type Crop, type High } from '$lib/models/types/assetPack';
	import type { ColorOverlay } from '$lib/models/types/overlay';
	import { colorOverlay } from '$lib/utils/colorOverlay';
	import { watch } from '$lib/utils/watch.svelte';
	import Blurred from './Blurred.svelte';

	/** A character's picture. `fit` "crop" = its close-up, as large as there is room for: a wider box shows more beside it, a higher one more of the body. */
	interface Props {
		src: string;
		crop?: Crop | undefined;
		high?: High | undefined;
		fit?: string;
		tint?: ColorOverlay | undefined;
		style?: string;
		alt?: string;
		/** CSS pixels. */
		blur?: number | undefined;
	}

	let {
		src,
		crop = undefined,
		high = undefined,
		fit = 'contain',
		tint = undefined,
		style = '',
		alt = 'character',
		blur = undefined
	}: Props = $props();

	// The frame counts from the lower left corner, so the picture's height has to be known. Until the next one is loaded the last one stays.
	let shown: { src: string; crop: Crop; high?: High; width: number; height: number } | undefined = $state(), next: HTMLImageElement | undefined, box: DOMRectReadOnly | undefined = $state();
	const load = (src: string, crop: Crop, high?: High) => {
		if (shown?.src === src) return (next = undefined), void (shown = { ...shown, crop, high });
		const picture = (next = new Image());
		picture.onload = () => next === picture && (shown = { src, crop, high, width: picture.naturalWidth, height: picture.naturalHeight });
		picture.onerror = () => next === picture && (shown = undefined);
		picture.src = src;
	};
	let close = $derived(fit === 'crop' && !!crop);
	const visible = (yes: boolean) => (e: Event) => ((e.currentTarget as HTMLElement).style.visibility = yes ? '' : 'hidden');
	const id = `tint-${Math.random().toString(36).slice(2)}`;

	watch(() => [src, crop, high, close], () => { if (close && crop) load(src, crop, high); });
</script>

{#if close}
	<!-- The box is measured here and not at the <svg>: Chromium 103 (OBS 30) measures that one by the picture in it. -->
	<div class="h-full w-full" bind:contentRect={box}>
	{#if shown}
		<Blurred {blur}>
		<svg class="h-full w-full" viewBox={closeUpView(shown.crop, shown.high, box?.height ? box.width / box.height : undefined)} preserveAspectRatio="xMidYMin meet" role="img" aria-label={alt} {style}>
			{#if tint?.enabled}
				<filter {id}>
					<feFlood flood-color={tint.color} flood-opacity={(tint.strength ?? 100) / 100} />
					<feComposite in2="SourceAlpha" operator="in" result="tint" />
					<feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="tint" /></feMerge>
				</filter>
			{/if}
			<image href={shown.src} y={-shown.height} width={shown.width} height={shown.height} filter={tint?.enabled ? `url(#${id})` : undefined} />
		</svg>
		</Blurred>
	{/if}
	</div>
{:else}
	<Blurred {blur} fit={fit === 'crop' ? 'contain' : fit}>
		<img use:colorOverlay={tint} class="h-full w-full" style={`object-fit: ${fit === 'crop' ? 'contain' : fit}; ${style}`} {src} {alt} onload={visible(true)} onerror={visible(false)} />
	</Blurred>
{/if}
