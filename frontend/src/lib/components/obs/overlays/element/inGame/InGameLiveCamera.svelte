<script lang="ts">
	/**
	 * Live Camera element — the /live game view as an overlay element: the game rendered from the
	 * live frames with a camera that follows and zooms on the players. Empty when no game is
	 * running (no waiting screen); the editor preview plays the demo clip.
	 */
	import type { FrameEntryType } from '../../../../../models/types/slippiTypes';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { GameStartTypeExtended } from '$lib/models/types/slippiData';
	import { gameShown } from '$lib/utils/store.svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import ReplayDemo from '$lib/components/viewer/ReplayDemo.svelte';
	import StageBehind from '$lib/components/viewer/StageBehind.svelte';
	import Blurred from '$lib/components/Blurred.svelte';
	import { stageLine } from '$lib/utils/viewer/stageLine';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview?: boolean;
		style: GridContentItemStyle;
		settings: GameStartTypeExtended | null | undefined;
		frame: FrameEntryType | null | undefined;
	}

	let {
		dataItem,
		defaultPreview = false,
		style,
		settings,
		frame
	}: Props = $props();

	let hasGame = $derived($gameShown && settings?.stageId != null && !!frame?.players);
	let ownColors = $derived(dataItem?.data?.effectColors === 'own');
	let stageBehind = $derived(!!dataItem?.data?.stageBehind);
	// The stage has the element's line color: the app's own is too dark on most streams.
	let line = $derived(`--stage-color: ${stageLine(dataItem?.data?.css?.stroke)}`);
</script>

<div
	class="live-camera {style.classValue}"
	style={`${line}; ${style.cssValue}; ${dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''}`}
>
	<Blurred blur={style.blur}>
		{#if defaultPreview}
			<ReplayDemo {ownColors} stageEdge {stageBehind} />
		{:else if hasGame}
			{#if stageBehind}<StageBehind stageId={settings?.stageId} />{/if}
			<GameStateRender {settings} {frame} camera="live" fit="cover" {ownColors} stageEdge />
		{/if}
	</Blurred>
</div>

<style>
	.live-camera {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}
	/* Out of the flow: the game view takes the box's size and never sets it (it kept its first height on resize). */
	.live-camera > :global(svg) {
		position: absolute;
		inset: 0;
	}
</style>
