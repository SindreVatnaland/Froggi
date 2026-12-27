<script lang="ts">
	import type { LibraryHighlight } from '$lib/models/types/highlight';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { framesKey, replayItems } from '$lib/utils/highlightReel';
	import { highlightFrames, isElectron, serverClockOffset, urls } from '$lib/utils/store.svelte';
	import HighlightReplay from '$lib/components/obs/overlays/elementRender/HighlightReplay.svelte';

	/** One highlight, over and over: its clip, or drawn from the replay when there is none (any more). */
	interface Props {
		highlight: LibraryHighlight;
	}

	let { highlight }: Props = $props();

	/** Its file is gone, or this browser can't play it. */
	let noClip = $state(false);
	let start = $derived(highlight.start ?? 0);
	let src = $derived(`${($isElectron ? $urls?.localResource : $urls?.externalResource) ?? ''}/media/${highlight.file}#t=${start}`);
	/** At once, with its sound: somebody pressed on it. A phone that wants another tap has the controls. */
	const play = (video: HTMLVideoElement) => void video.play().catch(() => {});
	let before = 0;
	/** At its end back to its start. Not when somebody looks at what else is in the file. */
	const loop = ({ currentTarget: video }: { currentTarget: HTMLVideoElement }) => {
		const now = video.currentTime, end = highlight.end ?? Infinity;
		if (now >= end && before < end && now - before < 1) video.currentTime = start;
		before = now;
	};

	let drawn = $derived(replayItems([{ ...highlight }]));
	const changedAt = Date.now() + $serverClockOffset;
	const style: GridContentItemStyle = { cssValue: '', classValue: '', shadow: '', textStroke: '', transform: '' };
	const look = { data: { stageBehind: true } } as unknown as GridContentItem;
	let isMissing = $derived(!drawn.length || $highlightFrames[framesKey(drawn[0])] === null);
</script>

{#if highlight.file && !noClip}
	<!-- svelte-ignore a11y_media_has_caption -->
	<video {src} controls playsinline use:play ontimeupdate={loop} onerror={() => (noClip = true)}></video>
{:else if isMissing}
	<p class="note">Its replay is no longer in your replay folder</p>
{:else}
	<div><HighlightReplay dataItem={look} {style} own={{ name: '', items: drawn, changedAt }} /></div>
{/if}

<style>
	video { width: 100%; max-height: 60vh; border-radius: 0.25rem; background-color: black; }
	div { position: relative; width: min(100%, 60vh * 73 / 60); aspect-ratio: 73 / 60; margin: 0 auto; overflow: hidden; border-radius: 0.25rem; }
</style>
