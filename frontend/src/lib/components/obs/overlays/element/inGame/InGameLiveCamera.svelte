<script lang="ts">
	/**
	 * Live Camera element — the /live game view as an overlay element: the game rendered from the
	 * live frames with a camera that follows and zooms on the players. Empty when no game is
	 * running (no waiting screen); the editor preview plays the demo clip.
	 */
	import type { FrameEntryType } from '../../../../../models/types/slippiTypes';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { GameStartTypeExtended } from '$lib/models/types/slippiData';
	import { InGameState } from '$lib/models/enum';
	import { gameState } from '$lib/utils/store.svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import ReplayDemo from '$lib/components/viewer/ReplayDemo.svelte';
	import { stageLine } from '$lib/utils/viewer/stageLine';

	export let dataItem: GridContentItem;
	export let defaultPreview = false;
	export let style: GridContentItemStyle;
	export let settings: GameStartTypeExtended | null | undefined;
	export let frame: FrameEntryType | null | undefined;

	$: live = $gameState === InGameState.Running || $gameState === InGameState.Paused;
	$: hasGame = live && settings?.stageId != null && !!frame?.players;
	$: ownColors = dataItem?.data?.effectColors === 'own';
	// The stage has the element's line color: the app's own is too dark on most streams.
	$: line = `--stage-color: ${stageLine(dataItem?.data?.css?.stroke)}`;
</script>

<div
	class="live-camera {style.classValue}"
	style={`${line}; ${style.cssValue}; ${dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''}`}
>
	{#if defaultPreview}
		<ReplayDemo {ownColors} stageEdge />
	{:else if hasGame}
		<GameStateRender {settings} {frame} camera="live" fit="cover" {ownColors} stageEdge />
	{/if}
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
