<script lang="ts">
	/**
	 * Animated Player Radar element — a static-camera stage view with live
	 * character renders + projectiles (SlippiLab-style), in place of the dot radar.
	 * Driven by the live frame/settings; the editor preview plays the demo clip.
	 */
	import type { FrameEntryType } from '../../../../../models/types/slippiTypes';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { GameStartTypeExtended } from '$lib/models/types/slippiData';
	import { InGameState } from '$lib/models/enum';
	import { gameState } from '$lib/utils/store.svelte';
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

	let hasGame = $derived(settings?.stageId != null && !!frame?.players);
	// The last frame stays when the game is over.
	let over = $derived($gameState !== InGameState.Running && $gameState !== InGameState.Paused);
	let ownColors = $derived(dataItem?.data?.effectColors === 'own');
	let stageBehind = $derived(!!dataItem?.data?.stageBehind);
	// The stage as on the radar with dots: the element's line, in its color and width.
	let css = $derived(dataItem?.data?.css);
	let line = $derived(`--stage-color: ${stageLine(css?.stroke)}; --stage-width: ${css?.strokeWidth ?? 3}; --stage-solid: 1`);
</script>

<div
	class="radar-anim {style.classValue}"
	class:cut={stageBehind}
	style={`${line}; ${style.cssValue}; ${dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''}`}
>
	<Blurred blur={style.blur}>
		{#if defaultPreview}
			<ReplayDemo {ownColors} stageEdge {stageBehind} />
		{:else if hasGame}
			{#if stageBehind}<StageBehind stageId={settings?.stageId} />{/if}
			<GameStateRender {settings} {frame} {ownColors} lastFrame={over ? frame?.frame : null} stageEdge />
		{/if}
	</Blurred>
</div>

<style>
	.radar-anim {
		position: relative;
		width: 100%;
		height: 100%;
	}
	.cut { overflow: hidden; }
</style>
