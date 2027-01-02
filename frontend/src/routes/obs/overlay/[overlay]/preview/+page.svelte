<script lang="ts">
	import SampleGame from '$lib/components/obs/overlays/sample/SampleGame.svelte';
	import SecondaryOverlay from '$lib/components/obs/overlays/SecondaryOverlay.svelte';
	import { page } from '$lib/utils/pageStore';
	import { LiveStatsScene } from '$lib/models/enum';
	import { isElectron, overlays, currentMatch, recentGames, currentPlayers, gameFrame, gameScore, gameSettings, gameState, liveFightStats, postGame, previewFrozen, previewTestAnimation } from '$lib/utils/store.svelte';
	import { InGameState } from '$lib/models/enum';
	import type { PreviewOption } from '$lib/models/types/overlay';
	import type { PreviewState } from '$lib/models/types/slippiData';
	import { onMount } from 'svelte';
	import { HUD_REFERENCES } from '$lib/content/hudReferences';
	import { watch } from '$lib/utils/watch.svelte';

	// ?sample: with the sample game, inside the editor and the overlays page (SamplePlayer.svelte).
	const isSample = window !== window.top && $page.url.searchParams.has('sample');

	// ?option=<id>: a version that isn't saved (MCP preview_overlay_options), zoomed in on what differs.
	const optionId = $page.url.searchParams.get('option');
	let option: PreviewOption | undefined = $state();
	let innerWidth = $state(0);
	let innerHeight = $state(0);
	onMount(async () => {
		const res = optionId && (await fetch(`/preview-option/${encodeURIComponent(optionId)}`));
		if (res && res.ok) option = await res.json();
	});

	// ?state=<id>: a frozen replay moment for an overlay screenshot (MCP capture_overlay_screenshot).
	// Screenshots (MCP capture_overlay_screenshot) wait for this: overlay loaded, state applied, entry animations done.
	let stateReady = $state(!$page.url.searchParams.get('state'));

	onMount(async () => {
		const id = $page.url.searchParams.get('state');
		if (!id) return;
		const res = await fetch(`/preview-state/${encodeURIComponent(id)}`);
		if (!res.ok) return;
		const s: PreviewState = await res.json();
		previewFrozen.set(true);
		gameSettings.set(s.gameSettings);
		currentPlayers.set(s.currentPlayers);
		gameFrame.set(s.gameFrame);
		postGame.set(s.postGame);
		gameScore.set(s.gameScore);
		liveFightStats.set(s.fightStats);
		recentGames.set(s.recentGames);
		if (s.matchStats) currentMatch.set(s.matchStats);
		gameState.set(InGameState.Running);
		stateReady = true;
	});

	const testAnimations = () => previewTestAnimation.set({ overlayId: option?.overlay.id ?? $page.params.overlay, itemIds: option?.items, n: Date.now() });
	// ?scene=inGame pins a scene (MCP preview links), otherwise it follows the live game state.
	let scene = $derived($page.url.searchParams.get('scene') as LiveStatsScene | null);
	let sceneOverride = $derived(option?.scene ?? (scene && Object.values(LiveStatsScene).includes(scene) ? scene : undefined));
	// ?layers=<ids> shows only those (a picture of one layer for the AI).
	const layerIds = $page.url.searchParams.get('layers')?.split(',').map(Number);
	// ?controls shows a button that replays every element's animations (used by the MCP preview).
	let showControls = $derived($page.url.searchParams.has('controls'));
	// ?bg=<HUD reference id> draws that game screenshot behind the overlay (centered cover = center crop).
	let bgRef = $derived(HUD_REFERENCES.find((r) => r.id === (option?.background ?? $page.url.searchParams.get('bg'))));
	/** Opened in a browser ("Open live preview" in an AI app): it keeps its shape, on a dark ground, as on any other screen (SecondaryOverlay). A frame and a picture have its shape already. */
	const alone = window === window.top && !$isElectron && !$page.url.searchParams.has('picture');
	onMount(() => void (alone && (document.documentElement.style.colorScheme = 'dark')));
	let shape = $derived($overlays?.[$page.params.overlay]?.aspectRatio ?? { width: 16, height: 9 });
	let width = $derived(option ? innerWidth / option.focus.w : alone ? Math.min(innerWidth, (innerHeight * shape.width) / shape.height) : undefined);
	let height = $derived(option ? innerHeight / option.focus.h : width && (width * shape.height) / shape.width);
	let place = $derived(!width || !height ? [] : option ? [-option.focus.x * width, -option.focus.y * height] : [(innerWidth - width) / 2, (innerHeight - height) / 2]);
	let zoom = $derived(place.length ? `width: ${width}px; height: ${height}px; transform: translate(${place[0]}px, ${place[1]}px)` : '');
	watch(() => stateReady && !!$overlays?.[$page.params.overlay], (ready) => {
		if (!ready) return;
		if (parent !== window) parent.postMessage('froggi-preview', '*'); // the view in an AI app (mcp/tools/overlayPreviewView.ts) shows this page once it answers
		setTimeout(() => ((window as unknown as { __froggiReady?: boolean }).__froggiReady = true), 1500);
	});
</script>

<svelte:window bind:innerWidth bind:innerHeight />

{#if isSample}
	<SampleGame overlayId={$page.params.overlay} />
{:else if option || !optionId}
	<!-- With a transform this box is what "fixed" things inside it are placed in. -->
	<div class:zoom style={zoom}>
		{#if bgRef}
			<div class="game-bg" style="background-image: url('/image/hud-references/{bgRef.image}');"></div>
		{/if}
		<SecondaryOverlay preview={true} {layerIds} {sceneOverride} overlay={option?.overlay} designWidth={width} designHeight={height} />
	</div>
{/if}

{#if showControls}
	<button class="test-btn" title="Test animations" onclick={testAnimations}>▶<span>&nbsp;Test animations</span></button>
{/if}

<style>
	.zoom {
		position: fixed;
		top: 0;
		left: 0;
	}

	.game-bg {
		position: fixed;
		inset: 0;
		background-size: cover;
		background-position: center;
	}

	.test-btn {
		position: fixed;
		right: 0.5rem;
		bottom: 0.5rem;
		z-index: 50;
		padding: 0.3rem 0.7rem;
		font: 600 0.8rem system-ui, sans-serif;
		color: #fff;
		background: rgba(0, 0, 0, 0.6);
		border: 1px solid var(--line-color);
		border-radius: 0.25rem;
		cursor: pointer;
	}
	/* The small views in Froggi's chat. */
	@media (max-width: 480px) {
		.test-btn span { display: none; }
	}
</style>
