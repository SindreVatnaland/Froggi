<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { friendGame, minigame } from '$lib/utils/store.svelte';
	import { stageLine } from '$lib/utils/viewer/stageLine';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import LiveHud from '$lib/components/viewer/LiveHud.svelte';
	import ReplayDemo from '$lib/components/viewer/ReplayDemo.svelte';
	import StageBehind from '$lib/components/viewer/StageBehind.svelte';
	import Blurred from '$lib/components/Blurred.svelte';

	/** The game my friend plays right now in Bingo or Iron Man, drawn as on /live. Between their games nothing at all, so a frame
	 *  around it can go too (the condition "Your friend's game is running"). In the editor and previews: a sample. */
	interface Props {
		dataItem: GridContentItem;
		preview: boolean;
		style: GridContentItemStyle;
	}

	let { dataItem, preview, style }: Props = $props();

	/** Larger than on /live: this is mostly a small window. */
	const HUD = { size: 1.5, showScore: false };
	/** Only my friend has a name here, in the color of their fighter. The other one keeps the empty line. */
	const NOBODY = '\u00a0';

	let ownColors = $derived(dataItem.data.effectColors === 'own');
	let stageBehind = $derived(!!dataItem.data.stageBehind);
	let names = $derived(Object.fromEntries(($friendGame?.settings?.players ?? []).map((player) => [player?.playerIndex, player?.playerIndex === $friendGame?.playerIndex ? $minigame?.names[1] || 'Friend' : NOBODY])));
</script>

{#if $friendGame || preview}
	<div
		class="game {style.classValue}"
		style={`--stage-color: ${stageLine(dataItem.data.css.stroke)}; ${style.cssValue}; ${dataItem.data.advancedStyling ? dataItem.data.css.customBox : ''}`}
	>
		<Blurred blur={style.blur}>
			{#if $friendGame}
				{#if stageBehind}<StageBehind stageId={$friendGame.settings?.stageId} />{/if}
				<GameStateRender settings={$friendGame.settings} frame={$friendGame.frame} camera="live" {ownColors} stageEdge />
				<LiveHud settings={$friendGame.settings} frame={$friendGame.frame} {names} {...HUD} />
			{:else}
				<ReplayDemo camera="live" hud={{ ...HUD, names: ['Friend', NOBODY] }} {ownColors} stageEdge {stageBehind} />
			{/if}
		</Blurred>
	</div>
{/if}

<style>
	.game {
		--name: 3.8;
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}
	/* Out of the flow: the drawing takes the box's size and never sets it. */
	.game > :global(svg) {
		position: absolute;
		inset: 0;
	}
</style>
