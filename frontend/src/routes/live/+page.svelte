<script lang="ts">
	/**
	 * Shareable live game view (SlippiLab-style): live-camera gameplay with a fixed
	 * HUD (names, percents, stocks, timer). Read-only — viewers can watch without
	 * the host password. Meant to be opened via a shared ngrok/Tailscale URL.
	 * It records what it shows, so everybody can go back in the game while it goes on.
	 * With ?game= it plays that replay from the start (Froggi's window: the front page and the game history).
	 */
	import { onMount } from 'svelte';
	import { InGameState } from '$lib/models/enum';
	import type { FrameEntryType } from '$lib/models/types/slippiTypes';
	import { gameFrame, gameSettings, currentPlayers, gameScore, gameShown, gameState, gameToWatch, electronEmitter, isElectron, localEmitter, minigame, urls } from '$lib/utils/store.svelte';
	import { ranksByPort } from '$lib/utils/gamePredicates';
	import { scoreByPort } from '$lib/utils/sides';
	import { FIRST_FRAME, Recording } from '$lib/utils/viewer/recording';
	import { watch } from '$lib/utils/watch.svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import LiveHud from '$lib/components/viewer/LiveHud.svelte';
	import StageBehind from '$lib/components/viewer/StageBehind.svelte';
	import Timeline from '$lib/components/viewer/Timeline.svelte';
	import SlippiAd from '$lib/components/SlippiAd.svelte';
	import BackButton from '$lib/components/navigation/BackButton.svelte';
	import { page } from '$lib/utils/pageStore';

	/** The game that is played, or the last one. */
	let now = $state.raw(new Recording());
	/** The one somebody looks back in, with what the page said then. Without it the page is live. */
	let tape = $state.raw<{ game: Recording; settings: typeof $gameSettings; players: typeof $currentPlayers; score: number[] }>();
	/** The replay to play instead of the live game. */
	let chosen = $derived($page.url.searchParams.get('game'));
	/** Which frame of it. */
	let at = $state(0);
	let paused = $state(false);
	let held = $state(false);
	let ending = $state(false);
	let barShown = $state(true);

	let running = $derived($gameState === InGameState.Running || $gameState === InGameState.Paused);
	/** A recording is no state. Four times a second is enough for the line. */
	let beat = $state(0);
	/** What they look back in is over: nothing comes after its last frame. A new one without a beginning may be the same game, until Froggi has answered. */
	let over = $derived((void beat, !!tape && (!!chosen || !running || (tape.game !== now && now.first < 0))));
	let [from, to] = $derived.by(() => {
		void [beat, running];
		const { first, last } = tape?.game ?? now;
		return [Math.min(first, last - 1), last];
	});

	watch(() => chosen, (file) => {
		gameToWatch.set(undefined);
		tape = undefined;
		if (file) $electronEmitter.emit('GameToWatchRequest', file);
	});
	watch(() => $gameToWatch, (answer) => {
		if (!answer?.text || answer.file !== chosen) return;
		const game = new Recording(), { settings } = game.fill(answer.text) as unknown as { settings: NonNullable<typeof $gameSettings> };
		tape = { game, settings, players: settings.players as unknown as typeof $currentPlayers, score: [] };
		[at, paused] = [game.first, false];
	});

	const record = (frame: FrameEntryType | null | undefined) => {
		if (frame?.frame == null) return;
		const game = now.isNext(frame) ? now : new Recording();
		game.add(frame);
		now = game;
		if (frame.frame % 15 === 0) beat++;
	};
	onMount(() => {
		record($gameFrame);
		$localEmitter.on('GameFrame', record);
		return () => void $localEmitter.off('GameFrame', record);
	});

	/** The part before this page was opened, or while its connection was away: Froggi has the whole game. */
	watch(() => (running || tape) && now.first > FIRST_FRAME + 30 && now.first < Infinity && now, (game) => {
		if (!game) return;
		let again: ReturnType<typeof setTimeout>, gone = false;
		const ask = async () => {
			try {
				const answer = await fetch(`${$isElectron ? $urls.localResource : ''}/live-game`, { headers: { 'ngrok-skip-browser-warning': 'true' } });
				const text = await answer.text(), whole = new Recording(), { id } = whole.fill(text);
				if (gone) return;
				if (id !== $gameSettings?.gameStartId || whole.last < game.first) throw new Error('Another game');
				game.fill(text);
				if (tape?.settings?.gameStartId === id) tape = { ...tape!, game };
				beat++;
			} catch {
				if (!gone) again = setTimeout(ask, 5000);
			}
		};
		void ask();
		return () => {
			gone = true;
			clearTimeout(again);
		};
	});

	let said = 0;
	/** Seconds. It stays the same while the difference only wobbles. */
	let behind = $derived.by(() => {
		const late = (to - at) / 60;
		if (Math.abs(late - said) > 0.75) said = Math.round(late);
		return said;
	});

	const goLive = () => {
		tape = undefined;
		paused = false;
	};
	const goBack = () => (tape ??= { game: now, settings: $gameSettings, players: $currentPlayers ?? [], score: $gameScore });
	function seek(frame: number) {
		const { game } = goBack();
		at = Math.max(game.first, Math.min(game.last, frame));
		if (!over && at > game.last - 120) goLive();
	}
	function pause() {
		if (!tape) at = now.last;
		else if (chosen && paused && at >= to) at = from; // once more
		goBack();
		paused = !paused;
	}

	// Its own clock. A tab that was away stands still meanwhile.
	watch(() => !!tape && !paused && !held, (plays) => {
		if (!plays) return;
		let last = performance.now(), hold = 3000;
		let raf = requestAnimationFrame(function step(time) {
			const passed = Math.min(100, Math.max(0, time - last)), next = at + passed * 0.06, end = tape!.game.last;
			last = time;
			raf = requestAnimationFrame(step);
			if (next < end) return void ([at, hold] = [next, 3000]);
			if (over) at = end;
			if (over && !ending) hold -= passed; // the KO that ends it is seen
			if (chosen ? hold < 0 : !over || hold < 0) chosen ? (paused = true) : goLive();
		});
		return () => cancelAnimationFrame(raf);
	});

	let frame = $derived(tape ? tape.game.frame(Math.floor(at)) : $gameFrame);
	let settings = $derived(tape ? tape.settings : $gameSettings);
	let players = $derived(tape ? tape.players : ($currentPlayers ?? []));
	let score = $derived(tape ? tape.score : $gameScore);
	// Only show gameplay while a game is actually live: once it is over, fall back to the
	// waiting screen instead of freezing on the last frame.
	let hasGame = $derived(!!tape || !chosen && ($gameShown && settings?.stageId != null && !!frame?.players));

	let p1Index = $derived(players[0]?.playerIndex ?? 0);
	let p2Index = $derived(players[1]?.playerIndex ?? 1);
	let width = $state(0);
	let height = $state(0);
	let upright = $derived(height > width);
	let names = $derived(Object.fromEntries(players.map((p) => [p.playerIndex, p.displayName])));
</script>

<svelte:window bind:innerWidth={width} bind:innerHeight={height} />

<main class="live-root" class:playing={hasGame} class:upright class:bar={hasGame && barShown}>
	{#if hasGame}
		<StageBehind stageId={settings?.stageId} />
		<div class="live-stage">
			<GameStateRender {settings} {frame} getStateOnFrame={tape?.game.stateOn} lastFrame={over ? to : null} bind:ending camera="live" stageEdge seeks />
		</div>
		<LiveHud {settings} {frame} {names} ranks={ranksByPort(settings, players)} {p1Index} {p2Index} score={scoreByPort(players, score)} showScore={!chosen && !$minigame?.onStream} {upright} />
		<Timeline
			{from} {to} at={tape ? at : to} live={!tape} {paused} {upright} bind:held bind:shown={barShown}
			note={!tape || chosen ? '' : over ? 'Last game' : `${Math.floor(behind / 60)}:${String(behind % 60).padStart(2, '0')} behind`}
			onseek={seek} onpause={pause} onlive={chosen ? undefined : goLive}
		/>
	{:else if chosen}
		<div class="live-idle"><p class="idle-title">{$gameToWatch ? "Froggi can't read this replay" : 'Opening the game…'}</p></div>
	{:else}
		<div class="live-idle">
			<img src="/icon.png" alt="Froggi" class="idle-icon" />
			<p class="idle-title">Waiting for a live game…</p>
			<p class="idle-sub">This page shows the host's live game as it happens.</p>
			<div class="idle-ad"><SlippiAd /></div>
		</div>
	{/if}
	{#if chosen}<div class="back"><BackButton /></div>{/if}
	<a class="slippilab" href="https://slippilab.com" target="_blank" rel="noopener" aria-label="SlippiLab" title="SlippiLab"><img src="/image/slippilab.png" alt="" /></a>
</main>

<style>
	.live-root { position: fixed; inset: 0 0 var(--bar, 0rem); overflow: hidden; }
	/* The game itself is dark. */
	.playing { --secondary-color: #d1d1d1; background: #0b0e13; }
	.live-stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
	/* Nothing of the HUD under the timeline. */
	.live-root :global(.hud-bottom) { transition: bottom 0.2s; }
	.bar { --lift: 3.25rem; }
	.bar.upright { --lift: 6.25rem; }
	.bar :global(.hud-bottom) { bottom: calc(2.5 * var(--u) + var(--lift)); }
	.bar.upright .live-stage { bottom: var(--lift); }
	@media (prefers-reduced-motion: reduce) { .live-root :global(.hud-bottom) { transition: none; } }

	.back { position: absolute; top: 0.5rem; left: 0.75rem; z-index: 2; }
	.slippilab { position: absolute; top: 0.375rem; right: 0.375rem; padding: 0.25rem; opacity: 0.5; }
	.slippilab:hover, .slippilab:focus-visible { opacity: 1; }
	.slippilab img { width: 2.25rem; height: 2.25rem; }

	.live-idle { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; padding: 1rem; text-align: center; font-size: 0.875rem; }
	.idle-icon { width: 4.5rem; height: 4.5rem; }
	.idle-title { font-size: 1.375rem; font-weight: 700; }
	.idle-sub { color: var(--muted-color); }
	.idle-ad { margin-top: 0.75rem; width: min(90cqw, 26rem); }
</style>
