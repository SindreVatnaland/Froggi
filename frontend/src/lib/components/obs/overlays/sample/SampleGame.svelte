<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import SecondaryOverlay from '../SecondaryOverlay.svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import StageBehind from '$lib/components/viewer/StageBehind.svelte';
	import { ConnectionState, LiveStatsScene } from '$lib/models/enum';
	import { SCENE_NAMES } from '$lib/utils/flowProblems';
	import { shownScene } from '$lib/utils/overlayAssets';
	import { readSample, type SampleGame, type SampleRun } from '$lib/utils/sampleGame';
	import { SAMPLE_TOURNAMENT } from '$lib/utils/tournament';
	import { watch } from '$lib/utils/watch.svelte';
	import {
		assetPacks, currentMatch, currentPlayer, currentPlayers, dolphinState, flowTexts, gameFrame, gameScore, gameSettings, gameState, isIframe,
		liveFightStats, overlays, postGame, recentGames, sessionStats, sharedValues, statsScene, tournament, urls,
	} from '$lib/utils/store.svelte';
	import type { SampleParts } from './SamplePlayer.svelte';

	/**
	 * The page inside SamplePlayer's frame: an overlay as viewers see it, with the sample game. It is NOT connected to Froggi (routes/+layout.svelte):
	 * the stores of this page are its own, what it has comes from the page around it, and nothing leaves it.
	 */
	interface Props { overlayId: string }
	let { overlayId }: Props = $props();

	let run: SampleRun | undefined = $state.raw();
	let drawn = $state(false);
	let game: SampleGame | undefined = $state.raw();
	let innerWidth = $state(0);
	let innerHeight = $state(0);

	const stores = { scene: statsScene, gameState, gameSettings, currentPlayers, currentPlayer, gameScore, postGame, recentGames, matchStats: currentMatch, fightStats: liveFightStats, sessionStats, gameFrame };
	const shown = new Map<string, unknown>();
	/** As if Froggi had sent it. What is the same is not sent again. */
	function play(now: number) {
		if (!game || !run) return;
		const state = game.at(run, now);
		for (const [key, store] of Object.entries(stores)) {
			const value = state[key as keyof typeof state];
			if (shown.get(key) === value) continue;
			shown.set(key, value);
			(store as { set: (value: unknown) => void }).set(value);
		}
	}

	watch(() => run?.format, (format) => {
		if (!format) return;
		void fetch(`/demo/sample-${format}.txt`).then((answer) => answer.text()).then((text) => {
			if (run?.format === format) game = readSample(text, format);
		});
	});

	function hear({ data, source, origin }: MessageEvent<{ froggiSample?: SampleParts }>) {
		const said = data?.froggiSample;
		if (!said || source !== window.parent || origin !== location.origin) return;
		if (said.overlay) overlays.set({ [overlayId]: said.overlay });
		if (said.urls) urls.set(said.urls);
		if (said.assetPacks) assetPacks.set(said.assetPacks);
		if (said.flowTexts) flowTexts.set(said.flowTexts);
		if (said.sharedValues) sharedValues.set(said.sharedValues);
		if (said.run) run = said.run;
		if (said.drawn !== undefined) drawn = said.drawn;
	}

	onMount(() => {
		isIframe.set(false); // animations are off in a frame, here they are what somebody wants to see
		dolphinState.set(ConnectionState.Connected);
		tournament.set(SAMPLE_TOURNAMENT);
		const hush = ({ target }: Event) => { if (target instanceof HTMLMediaElement) target.muted = true; };
		document.addEventListener('play', hush, true);
		window.parent.postMessage('froggi-sample', location.origin);
		return () => document.removeEventListener('play', hush, true);
	});
	// 30 pictures a second: the recording has no more. None when it stands still.
	$effect(() => {
		if (!game || !run) return;
		untrack(() => play(Date.now()));
		if (run.since === undefined) return;
		let last = 0;
		let next = requestAnimationFrame(function step(time) {
			next = requestAnimationFrame(step);
			if (time - last < 30) return;
			last = time;
			play(Date.now());
		});
		return () => cancelAnimationFrame(next);
	});

	let played = $derived(!!$gameFrame && $statsScene === LiveStatsScene.InGame);
</script>

<svelte:window onmessage={hear} bind:innerWidth bind:innerHeight />

{#if run && game && $overlays[overlayId] && $urls}
	{#if played}
		<div class="behind">
			<StageBehind stageId={$gameSettings.stageId} />
			{#if drawn}<GameStateRender settings={$gameSettings} frame={$gameFrame} getStateOnFrame={game.stateOn} camera="live" fit="cover" seeks />{/if}
		</div>
	{/if}
	{#if $gameFrame && !shownScene($overlays[overlayId], $statsScene)}<p class="off" class:near={drawn}>{SCENE_NAMES[$statsScene]} is off</p>{/if}
	<!-- Two games after each other are two: nothing counts from one to the other. -->
	{#key game}<SecondaryOverlay preview={false} designWidth={innerWidth} designHeight={innerHeight} />{/key}
{/if}

<style>
	/* Light lines on the dark ground, in both looks (GameStateRender). */
	.behind { --stage-color: #d1d1d1; position: fixed; inset: 0; }
	/* Nothing to see, and why. Large: the page is drawn small, and smaller still in the list. */
	.off { display: grid; position: fixed; inset: 0; place-items: center; color: var(--muted-color); font-size: 11vmin; }
	.near { font-size: 6.5vmin; }
</style>
