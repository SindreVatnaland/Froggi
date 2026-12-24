<script lang="ts">
	import { closeUpView, type Crop, type High } from '$lib/models/types/assetPack';
	import type { ColorOverlay } from '$lib/models/types/overlay';
	import { colorOverlay } from '$lib/utils/colorOverlay';

	/** A character's picture. `fit` "crop" = its close-up, as large as there is room for: a wider box shows more beside it, a higher one more of the body. */
	export let src: string;
	export let crop: Crop | undefined = undefined;
	export let high: High | undefined = undefined;
	export let fit: string = 'contain';
	export let tint: ColorOverlay | undefined = undefined;
	export let style = '';
	export let alt = 'character';

	// The frame counts from the lower left corner, so the picture's height has to be known. Until the next one is loaded the last one stays.
	let shown: { src: string; crop: Crop; high?: High; width: number; height: number } | undefined, next: HTMLImageElement | undefined, box: DOMRectReadOnly | undefined;
	const load = (src: string, crop: Crop, high?: High) => {
		if (shown?.src === src) return (next = undefined), void (shown = { ...shown, crop, high });
		const picture = (next = new Image());
		picture.onload = () => next === picture && (shown = { src, crop, high, width: picture.naturalWidth, height: picture.naturalHeight });
		picture.onerror = () => next === picture && (shown = undefined);
		picture.src = src;
	};
	$: close = fit === 'crop' && !!crop;
	$: if (close && crop && typeof Image !== 'undefined') load(src, crop, high);
	const visible = (yes: boolean) => (e: Event) => ((e.currentTarget as HTMLElement).style.visibility = yes ? '' : 'hidden');
	const id = `tint-${Math.random().toString(36).slice(2)}`;
</script>

{#if close}
	<!-- The box is measured here and not at the <svg>: Chromium 103 (OBS 30) measures that one by the picture in it. -->
	<div class="h-full w-full" bind:contentRect={box}>
	{#if shown}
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
	{/if}
	</div>
{:else}
	<img use:colorOverlay={tint} class="h-full w-full" style={`object-fit: ${fit === 'crop' ? 'contain' : fit}; ${style}`} {src} {alt} on:load={visible(true)} on:error={visible(false)} />
{/if}
