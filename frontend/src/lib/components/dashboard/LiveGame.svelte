<script lang="ts">
	/** The game being played, drawn from its data as on /live. Before its first frame and between the games of a set: who plays. */
	import { InGameState } from '$lib/models/enum';
	import { resolvePack } from '$lib/models/types/assetPack';
	import type { FrameEntryType } from '$lib/models/types/slippiTypes';
	import PackImage from '$lib/components/PackImage.svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import LiveHud from '$lib/components/viewer/LiveHud.svelte';
	import StageBehind from '$lib/components/viewer/StageBehind.svelte';
	import { ranksByPort } from '$lib/utils/gamePredicates';
	import { scoreByPort } from '$lib/utils/sides';
	import { assetPacks, currentPlayers, gameFrame, gameSettings, gameShown, gameState, isElectron, minigame, urls } from '$lib/utils/store.svelte';
	import { onMount } from 'svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		/** Of the two sides, and their games so far. */
		names: [string, string];
		score: [number, number];
	}

	let { names, score }: Props = $props();

	let playing = $derived($gameState === InGameState.Running || $gameState === InGameState.Paused);
	// Every second frame: 30 pictures a second are enough here, and a phone shows this page too. None while nobody looks.
	// The game's last one always: the KO that ends it begins there.
	let frame: FrameEntryType | null = $state.raw(null);
	onMount(() =>
		gameFrame.subscribe((now) => {
			if ($gameShown && !document.hidden && now?.players && (!playing || !frame || now.frame < frame.frame || now.frame > frame.frame + 1)) frame = now;
		}),
	);

	// In doubles the players come as Team 1, Team 2, Team 1, Team 2.
	let teams = $derived(!!$gameSettings?.isTeams);
	let sides = $derived([0, 1].map((side) => $currentPlayers.filter((_, i) => (teams ? i % 2 === side : i === side))));
	let byPort = $derived(Object.fromEntries(sides.flatMap((side, i) => side.map((p) => [p.playerIndex, teams ? p.displayName : names[i]]))));
	let resourceBase = $derived(($isElectron ? $urls?.localResource : $urls?.externalResource) ?? '');

	watch(() => [playing, $gameShown], () => {
		if (!$gameShown) frame = null;
		else if (!playing && frame) frame = $gameFrame ?? null;
	});
</script>

<div class="frame live">
	{#if frame && $gameSettings?.stageId != null}
		<StageBehind stageId={$gameSettings.stageId} />
		<div class="game"><GameStateRender settings={$gameSettings} {frame} camera="live" stageEdge /></div>
		<LiveHud settings={$gameSettings} {frame} names={byPort} ranks={ranksByPort($gameSettings, $currentPlayers)} score={scoreByPort($currentPlayers, score)} showScore={!$minigame?.onStream} />
		{#if $gameState === InGameState.Paused}<span class="tag tag-warning paused">Paused</span>{/if}
	{:else}
		<div class="sides">
			{#each sides as side, i}
				<div class="side">
					<div class="people">
						{#each side as { characterId, characterColor, playerIndex } (playerIndex)}
							<div class="person"><PackImage {...resolvePack($assetPacks, i ? 'builtin-render-right' : 'builtin-render-left', characterId ?? 0, characterColor ?? 0, resourceBase)} fit="crop" alt="" /></div>
						{/each}
					</div>
					<span class="name">{names[i]}</span>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	/* Dark like the game itself, in both themes. */
	.live { --secondary-color: #d1d1d1; position: relative; overflow: hidden; aspect-ratio: 16 / 9; background: #0b0e13; color: #fff; }
	.game { position: absolute; inset: 0; }
	.paused { position: absolute; top: 0.75rem; left: 0.75rem; }
	/* The close-ups end at the box's edges and at thin lines, never in the air. */
	.sides { --line: 1px solid rgb(255 255 255 / 0.18); position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 1fr; }
	.side { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
	.side + .side { border-left: var(--line); }
	.people { display: grid; flex: 1; grid-auto-rows: minmax(0, 1fr); min-height: 0; }
	.person + .person { border-top: var(--line); }
	.name { overflow: hidden; border-top: var(--line); padding: 0.5rem 0.875rem; font-weight: 600; text-align: center; text-overflow: ellipsis; white-space: nowrap; }
	/* A phone: the game's own shape. */
	@media (max-width: 640px) { .live { aspect-ratio: 73 / 60; } }
</style>
