<script lang="ts">
	/**
	 * Shareable live game view (SlippiLab-style): live-camera gameplay with a fixed
	 * HUD (names, percents, stocks, timer). Read-only — viewers can watch without
	 * the host password. Meant to be opened via a shared ngrok/Tailscale URL.
	 */
	import { gameFrame, gameSettings, currentPlayers, gameScore, gameState } from '$lib/utils/store.svelte';
	import { InGameState } from '$lib/models/enum';
	import { scoreByPort } from '$lib/utils/sides';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import LiveHud from '$lib/components/viewer/LiveHud.svelte';
	import SlippiAd from '$lib/components/SlippiAd.svelte';

	let frame = $derived($gameFrame);
	let settings = $derived($gameSettings);
	// Only show gameplay while a game is actually live — once it ends/closes,
	// fall back to the waiting screen instead of freezing on the last frame.
	let gameActive = $derived($gameState === InGameState.Running || $gameState === InGameState.Paused);
	let hasGame = $derived(gameActive && settings?.stageId != null && !!frame?.players);

	let p1Index = $derived($currentPlayers?.[0]?.playerIndex ?? 0);
	let p2Index = $derived($currentPlayers?.[1]?.playerIndex ?? 1);
	let names = $derived(Object.fromEntries(($currentPlayers ?? []).map((p) => [p.playerIndex, p.displayName])));
</script>

<main class="live-root" class:playing={hasGame}>
	{#if hasGame}
		<div class="live-stage">
			<GameStateRender {settings} {frame} camera="live" />
		</div>
		<LiveHud {settings} {frame} {names} {p1Index} {p2Index} score={scoreByPort($currentPlayers ?? [], $gameScore)} />
	{:else}
		<div class="live-idle">
			<img src="/icon.png" alt="Froggi" class="idle-icon" />
			<p class="idle-title">Waiting for a live game…</p>
			<p class="idle-sub">This page shows the host's live game as it happens.</p>
			<div class="idle-ad"><SlippiAd /></div>
		</div>
	{/if}
</main>

<style>
	.live-root { position: fixed; inset: 0 0 var(--bar, 0rem); overflow: hidden; }
	/* The game itself is dark. */
	.playing { --secondary-color: #d1d1d1; background: #0b0e13; }
	.live-stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
	.live-idle { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; padding: 1rem; text-align: center; font-size: 0.875rem; }
	.idle-icon { width: 4.5rem; height: 4.5rem; }
	.idle-title { font-size: 1.375rem; font-weight: 700; }
	.idle-sub { color: var(--muted-color); }
	.idle-ad { margin-top: 0.75rem; width: min(90cqw, 26rem); }
</style>
