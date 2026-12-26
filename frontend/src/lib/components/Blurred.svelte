<script lang="ts" module>
	/** Pictures whose edges are see-through (a logo, a person cut out), by address. Asked once each. */
	const cutOuts: Record<string, Promise<boolean>> = {};
	const isCutOut = (src: string) =>
		(cutOuts[src] ??= new Promise((resolve) => {
			const picture = new Image();
			picture.crossOrigin = 'anonymous'; // else its pixels can't be read: in OBS the pictures come from another address than the page
			picture.onerror = () => resolve(false);
			picture.onload = () => {
				try {
					const pen = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }).getContext('2d')!;
					pen.drawImage(picture, 0, 0, 16, 16);
					const { data } = pen.getImageData(0, 0, 16, 16);
					const clear = Array.from({ length: 256 }, (_, i) => i).filter((i) => (i < 16 || i >= 240 || i % 16 === 0 || i % 16 === 15) && data[i * 4 + 3] < 128);
					resolve(clear.length > 15); // of 60: a photo with round corners is still a photo
				} catch {
					resolve(false);
				}
			};
			picture.src = src;
		}));
</script>

<script lang="ts">
	/**
	 * Blurs the one picture in it. Its edges stay sharp: a blur fades out at the edge, so the picture is drawn a little larger and cut
	 * where it ended. One with see-through edges is a shape and gets a soft outline. Without a blur the picture is alone, as if this wasn't here.
	 */
	interface Props {
		/** CSS pixels. */
		blur?: number | undefined;
		/** "contain" = the whole picture in the middle, which may end before its box does. */
		fit?: string | undefined;
		/** Stay also without a blur: what is in it (a web page, videos that are loaded) would start again. */
		stay?: boolean;
		children?: import('svelte').Snippet;
	}

	let { blur = 0, fit = undefined, stay = false, children }: Props = $props();

	let boxWidth = $state(0);
	let boxHeight = $state(0);
	/** Width / height of the picture itself. */
	let ratio = $state(0);
	let cutOut = $state(false);
	const look = async ({ target, currentTarget }: Event) => {
		const picture = target as HTMLImageElement & HTMLVideoElement;
		if (picture.parentElement !== currentTarget) return; // the small icons in a game view say nothing about its edges
		ratio = (picture.naturalWidth || picture.videoWidth) / (picture.naturalHeight || picture.videoHeight) || 0;
		const src = picture.currentSrc;
		const is = !!picture.naturalWidth && (await isCutOut(src));
		if (picture.currentSrc === src) cutOut = is;
	};

	let style = $derived.by(() => {
		if (!(blur > 0)) return '';
		if (cutOut || !boxWidth || !boxHeight) return `filter: blur(${blur}px);`;
		const whole = fit === 'contain' && ratio > 0;
		const width = whole ? Math.min(boxWidth, boxHeight * ratio) : boxWidth;
		const height = whole ? Math.min(boxHeight, boxWidth / ratio) : boxHeight;
		const larger = 1 + (4 * blur) / Math.min(width, height);
		// Only where the picture ends before its box. The box cuts the rest: on whole pixels like its border, so no thin line stays between them.
		const cut = (box: number, size: number) => (box - size < 1 ? 0 : (box - size / larger) / 2);
		return `filter: blur(${blur / larger}px); clip-path: inset(${cut(boxHeight, height)}px ${cut(boxWidth, width)}px); transform: scale(${larger});`;
	});
</script>

{#if blur > 0 || stay}
	<div class:cut={blur > 0 && !cutOut} bind:clientWidth={boxWidth} bind:clientHeight={boxHeight}>
		<div {style} onloadcapture={look} onloadedmetadatacapture={look}>{@render children?.()}</div>
	</div>
{:else}
	{@render children?.()}
{/if}

<style>
	/* In place of the picture: a box that lays out its picture does it here too. */
	div { position: relative; display: inherit; align-items: inherit; justify-content: inherit; width: 100%; height: 100%; }
	.cut { overflow: hidden; }
</style>
