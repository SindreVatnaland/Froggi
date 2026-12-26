<script lang="ts">
	/**
	 * Plays a pre-extracted replay clip (see scripts/extract-demo-replay.js) through
	 * GameStateRender at game speed. Because the whole clip is in memory it can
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
	import {
		toViewerState,
		resolveFetchExternalId,
		type ViewerFrame,
		type ViewerSettings,
		type ViewerPlayerState,
	} from '$lib/utils/viewer/renderData';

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
		/** Only these frames, again and again. */
		only?: [number, number];
	}

	let {
		src = '/demo/sample-game.json',
		autoplay = true,
		loop = true,
		controls = false,
		camera = 'static',
		hud = false,
		ownColors = false,
		stageEdge = false,
		stageBehind = true,
		start,
		only
	}: Props = $props();

	interface DemoData {
		source: string;
		settings: ViewerSettings;
		startFrame: number;
		frames: ViewerFrame[];
	}

	let data = $state.raw<DemoData | null>(null);
	let index = $state(0);
	let playing = $state(false);
	let wide = $state(16);
	let high = $state(9);
	let frameByNumber = new Map<number, ViewerFrame>();

	let raf: number | null = null;
	let last = 0;
	let acc = 0;
	const FRAME_MS = 1000 / 60;
	/** As a ranked game looks, made up. */
	const RANKED = { p1Name: 'Nova', p2Name: 'Kite', ranks: { 0: { rank: 'DIAMOND 2', rating: 2104 }, 1: { rank: 'MASTER 1', rating: 2232 } } };

	const getStateOnFrame = (playerIndex: number, frameNumber: number): ViewerPlayerState | undefined => {
		const f = frameByNumber.get(frameNumber);
		const p = f?.players[playerIndex];
		return p?.post ? toViewerState(p.post, p.pre ?? undefined, frameNumber) : undefined;
	};

	function tick(now: number) {
		if (!data) return;
		if (!last) last = now;
		acc += now - last;
		last = now;
		while (acc >= FRAME_MS) {
			acc -= FRAME_MS;
			index++;
			if (index >= data.frames.length) {
				if (loop) index = 0;
				else {
					index = data.frames.length - 1;
					stop();
					return;
				}
			}
		}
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
	function toggle() {
		playing ? stop() : play();
	}

	onMount(async () => {
		try {
			const res = await fetch(src);
			const json = (await res.json()) as DemoData;
			frameByNumber = new Map(json.frames.map((f) => [f.frame ?? 0, f]));
			const { frames } = json, at = (f: ViewerFrame) => f.frame ?? 0;
			data = only ? { ...json, frames: frames.filter((f) => at(f) >= only[0] && at(f) <= only[1]) } : json;
			if (start !== undefined) index = Math.max(0, frames.findIndex((f) => at(f) >= start));
			prefetchAnimations(
				json.settings.players
					.filter(Boolean)
					.map((p) => resolveFetchExternalId(p!.characterId ?? 0, p!.characterId ?? 0)),
			);
			if (autoplay) play();
		} catch (err) {
			console.warn('[ReplayDemo] failed to load', src, err);
		}
	});
	onDestroy(stop);

	let current = $derived(data?.frames[index]);
</script>

<div class="replay-demo">
	<div class="replay-stage" class:dark={stageBehind} bind:clientWidth={wide} bind:clientHeight={high}>
		{#if stageBehind}<StageBehind stageId={data?.settings.stageId} />{/if}
		{#if data && current}
			<GameStateRender settings={data.settings} frame={current} {getStateOnFrame} {camera} {ownColors} stageEdge={stageEdge || stageBehind} />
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
				min="0"
				max={data.frames.length - 1}
				bind:value={index}
				oninput={stop}
				class="replay-scrub"
			/>
			<span class="replay-frame">{current?.frame ?? 0}</span>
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
