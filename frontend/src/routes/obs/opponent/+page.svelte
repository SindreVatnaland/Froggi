<script lang="ts">
	/**
	 * Watch another player's live game (streamed over the bingo peer connection).
	 * Live-camera gameplay + HUD. `?bg=` sets the background (e.g. ?bg=%2300ff00 for
	 * a chroma-key green). Shows a waiting state when no recent frame is arriving.
	 */
	import { onMount, onDestroy } from 'svelte';
	import { page } from '$lib/utils/pageStore';
	import { opponentGameState } from '$lib/utils/store.svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import LiveHud from '$lib/components/viewer/LiveHud.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// Treat the stream as stale (game ended/closed) if no new frame for ~2s.
	let lastUpdate = 0;
	let now = $state(Date.now());
	let tick: ReturnType<typeof setInterval>;
	onMount(() => { tick = setInterval(() => (now = Date.now()), 500); });
	onDestroy(() => clearInterval(tick));
	watch(() => $opponentGameState, (game) => {
		if (game?.frame) lastUpdate = Date.now();
	});
	// Without one: dark like the game, Froggi's paper while waiting.
	let ownBg = $derived($page.url.searchParams.get('bg'));
	let frame = $derived($opponentGameState?.frame ?? null);
	let settings = $derived($opponentGameState?.settings ?? null);
	let live = $derived(!!frame?.players && settings?.stageId != null && now - lastUpdate < 2000);
	let bg = $derived(ownBg || (live ? '#0b0e13' : 'var(--primary-color)'));
	let score = $derived($opponentGameState?.score ?? [0, 0]);
	let p1Index = $derived(settings?.players?.[0]?.playerIndex ?? 0);
	let p2Index = $derived(settings?.players?.[1]?.playerIndex ?? 1);
</script>

<main class="opp-root" style={`background:${bg}`}>
	{#if live}
		<div class="opp-stage">
			<GameStateRender {settings} {frame} camera="live" />
		</div>
		<LiveHud {settings} {frame} {p1Index} {p2Index} {score} />
	{:else}
		<div class="opp-idle" class:on-own={ownBg}>
			<img src="/icon.png" alt="Froggi" class="opp-icon" />
			<p class="opp-title">Waiting for their game…</p>
			<p class="opp-sub">This shows your opponent's game live while they play.</p>
		</div>
	{/if}
</main>

<style>
	.opp-root { position: fixed; inset: 0; overflow: hidden; }
	/* Light lines on the dark ground in both looks, as on /live. */
	.opp-stage { --secondary-color: #d1d1d1; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
	.opp-idle { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; padding: 1rem; text-align: center; font-size: 0.875rem; }
	.opp-icon { width: 4rem; height: 4rem; }
	.opp-title { font-size: 1.375rem; font-weight: 700; }
	.opp-sub { color: var(--muted-color); }
	/* On a colour from the address (dark or a key colour) the words are light in both looks. */
	.on-own, .on-own .opp-sub { color: #cbd5e1; }
</style>
