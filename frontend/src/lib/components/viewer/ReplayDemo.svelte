<script lang="ts">
	/**
	 * Plays a recording (utils/viewer/recording.ts, made with scripts/extract-demo-replay.js) through
	 * GameStateRender at game speed. Because the whole of it is in memory it can
	 * supply full frame history (start-of-action facing, rotations) via getStateOnFrame.
	 *
	 * Reusable: dev preview uses it with controls; the landing page can drop it in
	 * with `controls={false}` for a silent autoplay loop.
	 */
	import { onMount, onDestroy, type ComponentProps } from 'svelte';
	import GameStateRender from './GameStateRender.svelte';
	import LiveHud from './LiveHud.svelte';
	import StageBehind from './StageBehind.svelte';
	import { prefetchAnimations } from '$lib/utils/viewer/animationCache';
	import { Recording } from '$lib/utils/viewer/recording';
	import { resolveFetchExternalId, type ViewerSettings } from '$lib/utils/viewer/renderData';

	interface Props {
		src?: string;
		autoplay?: boolean;
		loop?: boolean;
		controls?: boolean;
		camera?: 'static' | 'live';
		/** Overlay the SlippiLab-style HUD (names, %, stocks, timer) over the gameplay, with these of its props. */
		hud?: boolean | Partial<ComponentProps<typeof LiveHud>>;
		/** Items and effects in the drawings' own colors instead of their player's. */
		ownColors?: boolean;
		/** See GameStateRender. */
		stageEdge?: boolean;
		/** The stage's picture, blurred, behind the game. */
		stageBehind?: boolean;
		/** The game's frame it begins at. After the end it goes on from the first. */
		start?: number;
		/** Only these parts of it, one after the other, again and again. */
		only?: [number, number][];
		/** Which part is seen now, and how far it is (0 to 1). */
		onpart?: (part: number, done: number) => void;
	}

	let {
		src = '/demo/sample-game.txt',
		autoplay = true,
		loop = true,
		controls = false,
		camera = 'static',
		hud = false,
		ownColors = false,
		stageEdge = false,
		stageBehind = true,
		start,
		only,
		onpart
	}: Props = $props();

	let data = $state.raw<{ settings: ViewerSettings; game: Recording }>();
	let parts = $derived(only ?? [[data?.game.first ?? 0, data?.game.last ?? 0]]);
	let part = $state(0);
	let [from, to] = $derived(parts[part]);
	/** The frame that is seen. */
	let at = $state(0);
	/** A KO goes on after a part's last frame: what comes next waits until it is done. */
	let ending = $state(false);
	let playing = $state(false);
	let wide = $state(16);
	let high = $state(9);

	let raf: number | null = null;
	let last = 0;
	let acc = 0;
	const FRAME_MS = 1000 / 60;
	/** As a ranked game looks, made up. */
	const RANKED = { p1Name: 'Nova', p2Name: 'Kite', ranks: { 0: { rank: 'DIAMOND 2', rating: 2104 }, 1: { rank: 'MASTER 1', rating: 2232 } } };

	function tick(now: number) {
		if (!data) return;
		if (!last) last = now;
		acc += now - last;
		last = now;
		while (acc >= FRAME_MS) {
			acc -= FRAME_MS;
			if (at < to) at++;
			else if (loop && !ending) show((part + 1) % parts.length);
			else if (!loop) return stop();
		}
		onpart?.(part, (at - from) / (to - from));
		raf = requestAnimationFrame(tick);
	}

	function play() {
		if (playing || !data) return;
		playing = true;
		last = 0;
		acc = 0;
		raf = requestAnimationFrame(tick);
	}
	function stop() {
		playing = false;
		if (raf != null) cancelAnimationFrame(raf);
		raf = null;
	}
	/** Goes to a part. */
	export function show(next: number) {
		part = next;
		at = parts[next][0];
		ending = false;
		play();
	}
	function toggle() {
		playing ? stop() : play();
	}

	onMount(async () => {
		try {
			const game = new Recording(), settings: ViewerSettings = game.fill(await (await fetch(src)).text());
			data = { settings, game };
			at = start ?? from;
			prefetchAnimations(settings.players.map((p) => resolveFetchExternalId(p?.characterId ?? 0, p?.characterId ?? 0)));
			if (autoplay) play();
		} catch (err) {
			console.warn('[ReplayDemo] failed to load', src, err);
		}
	});
	onDestroy(stop);

	let current = $derived(data?.game.frame(at));
</script>

<div class="replay-demo">
	<div class="replay-stage" class:dark={stageBehind} bind:clientWidth={wide} bind:clientHeight={high}>
		{#if stageBehind}<StageBehind stageId={data?.settings.stageId} />{/if}
		{#if data && current}
			<GameStateRender settings={data.settings} frame={current} getStateOnFrame={data.game.stateOn} {camera} {ownColors} stageEdge={stageEdge || stageBehind} lastFrame={to} bind:ending seeks />
			{#if hud}
				<LiveHud
					settings={data.settings}
					frame={current}
					p1Index={data.settings.players?.[0]?.playerIndex ?? 0}
					p2Index={data.settings.players?.[1]?.playerIndex ?? 1}
					upright={high > wide}
					{...(hud === true ? RANKED : hud)}
				/>
			{/if}
		{:else}
			<div class="replay-loading">Loading demo…</div>
		{/if}
	</div>

	{#if controls && data}
		<div class="replay-controls">
			<button class="btn text-sm h-8 px-4 border-secondary rounded" onclick={toggle}>
				{playing ? 'Pause' : 'Play'}
			</button>
			<input
				type="range"
				min={from}
				max={to}
				bind:value={at}
				oninput={stop}
				class="replay-scrub"
			/>
			<span class="replay-frame">{at}</span>
		</div>
	{/if}
</div>

<style>
	.replay-demo { display: flex; flex-direction: column; gap: 0.6rem; width: 100%; height: 100%; }
	.replay-stage { position: relative; flex: 1; min-height: 0; }
	/* Light words and lines on the dark ground, in both looks. */
	.dark { --secondary-color: #d1d1d1; color: #d1d1d1; }
	.replay-loading {
		position: relative;
		display: flex; align-items: center; justify-content: center;
		width: 100%; height: 100%; opacity: 0.5; font-size: 0.85rem;
	}
	.replay-controls { display: flex; align-items: center; gap: 0.75rem; }
	.replay-scrub { flex: 1; }
	.replay-frame { font-size: 0.75rem; opacity: 0.5; min-width: 3rem; text-align: right; }
</style>
