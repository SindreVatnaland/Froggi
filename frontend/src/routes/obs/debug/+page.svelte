<script lang="ts">
	import { actionStateHistories, techniqueEvents, gameFrame, gameSettings } from '$lib/utils/store.svelte';
	import { TECHNIQUE_LABELS } from '$lib/models/constants/techniqueLabels';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import ReplayDemo from '$lib/components/viewer/ReplayDemo.svelte';
	import InGamePlayerRadar from '$lib/components/obs/overlays/element/inGame/InGamePlayerRadar.svelte';
	import { Stage } from '$lib/models/constants/stageData';
	import type { GridContentItemStyle } from '$lib/models/types/overlay';
	import { watch } from '$lib/utils/watch.svelte';

	type Section = 'events' | 'viewer';
	let section: Section = $state('events');
	const sections: { value: Section; label: string }[] = [
		{ value: 'events', label: 'Events' },
		{ value: 'viewer', label: 'Viewer' },
	];

	// ── Events (action state / techniques) ──────────────────────────────
	let p1History = $derived($actionStateHistories[0] ?? []);
	let p2History = $derived($actionStateHistories[1] ?? []);
	let p1Technique = $derived($techniqueEvents[0]);
	let p2Technique = $derived($techniqueEvents[1]);

	let p1Techniques: { frame: number; label: string }[] = $state([]);
	let p2Techniques: { frame: number; label: string }[] = $state([]);

	// ── Viewer (SlippiLab-style game-state render) ──────────────────────
	type ViewerSource = 'live' | 'demo';
	type ViewerRender = 'dots' | 'animated' | 'camera';
	let source: ViewerSource = $state('demo');
	let render: ViewerRender = $state('camera');
	const sources: { value: ViewerSource; label: string }[] = [
		{ value: 'live', label: 'Live' },
		{ value: 'demo', label: 'Demo' },
	];
	const renders: { value: ViewerRender; label: string }[] = [
		{ value: 'dots', label: 'Dots radar' },
		{ value: 'animated', label: 'Animated' },
		{ value: 'camera', label: 'Live camera' },
	];
	// InGamePlayerRadar (dots) is an overlay element; give it an empty style stub.
	const radarStyle = { classValue: '', cssValue: '' } as GridContentItemStyle;

	let frame = $derived($gameFrame);
	let settings = $derived($gameSettings);
	let hasGame = $derived(settings?.stageId != null && !!frame?.players);

	watch(() => p1Technique, (now) => {
		if (now) p1Techniques = [{ frame: now.frame, label: TECHNIQUE_LABELS[now.techniqueId] ?? now.techniqueId }, ...p1Techniques].slice(0, 10);
	});
	watch(() => p2Technique, (now) => {
		if (now) p2Techniques = [{ frame: now.frame, label: TECHNIQUE_LABELS[now.techniqueId] ?? now.techniqueId }, ...p2Techniques].slice(0, 10);
	});
</script>

<main class="flex justify-center">
	<div class="w-full max-w-3xl p-4 flex flex-col gap-4">
		<div class="flex items-center justify-between gap-4">
			<p class="heading">Debug</p>
			<div class="choices">
				{#each sections as s}
					<button class="choice" aria-pressed={section === s.value} onclick={() => (section = s.value)}>{s.label}</button>
				{/each}
			</div>
		</div>

		{#if section === 'events'}
			<p class="heading">Action State</p>
			<div class="flex gap-4">
				<!-- Player 1 -->
				<div class="flex-1 flex flex-col gap-3">
					<p class="dash-label">Player 1</p>

					<div class="dash-card border-secondary flex flex-col gap-1">
						<p class="dash-label">State History</p>
						{#if p1History.length === 0}
							<p style="font-size: 0.8rem; opacity: 0.4;">No data</p>
						{:else}
							{#each [...p1History].reverse() as entry}
								<div class="flex justify-between gap-2" style="font-size: 0.75rem;">
									<span style="opacity: 0.5;">F{entry.frame}</span>
									<span style="opacity: 0.6;">{entry.category}</span>
									<span>{entry.stateName}</span>
									<span style="opacity: 0.4;">{entry.stateId}</span>
								</div>
							{/each}
						{/if}
					</div>

					<div class="dash-card border-secondary flex flex-col gap-1">
						<p class="dash-label">Techniques</p>
						{#if p1Techniques.length === 0}
							<p style="font-size: 0.8rem; opacity: 0.4;">No data</p>
						{:else}
							{#each p1Techniques as entry}
								<div class="flex justify-between gap-2" style="font-size: 0.75rem;">
									<span style="opacity: 0.5;">F{entry.frame}</span>
									<span>{entry.label}</span>
								</div>
							{/each}
						{/if}
					</div>
				</div>

				<!-- Player 2 -->
				<div class="flex-1 flex flex-col gap-3">
					<p class="dash-label">Player 2</p>

					<div class="dash-card border-secondary flex flex-col gap-1">
						<p class="dash-label">State History</p>
						{#if p2History.length === 0}
							<p style="font-size: 0.8rem; opacity: 0.4;">No data</p>
						{:else}
							{#each [...p2History].reverse() as entry}
								<div class="flex justify-between gap-2" style="font-size: 0.75rem;">
									<span style="opacity: 0.5;">F{entry.frame}</span>
									<span style="opacity: 0.6;">{entry.category}</span>
									<span>{entry.stateName}</span>
									<span style="opacity: 0.4;">{entry.stateId}</span>
								</div>
							{/each}
						{/if}
					</div>

					<div class="dash-card border-secondary flex flex-col gap-1">
						<p class="dash-label">Techniques</p>
						{#if p2Techniques.length === 0}
							<p style="font-size: 0.8rem; opacity: 0.4;">No data</p>
						{:else}
							{#each p2Techniques as entry}
								<div class="flex justify-between gap-2" style="font-size: 0.75rem;">
									<span style="opacity: 0.5;">F{entry.frame}</span>
									<span>{entry.label}</span>
								</div>
							{/each}
						{/if}
					</div>
				</div>
			</div>
		{:else if section === 'viewer'}
			<div class="flex items-center justify-between gap-4 flex-wrap">
				<p class="heading">Game-state render (no HUD)</p>
				<div class="flex gap-3 flex-wrap">
					<div class="choices">
						{#each sources as s}
							<button class="choice" aria-pressed={source === s.value} onclick={() => (source = s.value)}>{s.label}</button>
						{/each}
					</div>
					<div class="choices">
						{#each renders as r}
							<button class="choice" aria-pressed={render === r.value} onclick={() => (render = r.value)}>{r.label}</button>
						{/each}
					</div>
				</div>
			</div>

			<div class="flex justify-center">
				<div class="viewer-square border-secondary">
					{#if render === 'dots'}
						{#if hasGame}
							<InGamePlayerRadar
								style={radarStyle}
								defaultPreview={false}
								stageId={settings?.stageId}
								fallbackStageId={Stage.BATTLEFIELD}
							/>
						{:else}
							<div class="note flex items-center justify-center w-full h-full">
								Dots radar needs a live game.
							</div>
						{/if}
					{:else if source === 'demo'}
						<ReplayDemo controls camera={render === 'camera' ? 'live' : 'static'} />
					{:else if hasGame}
						<GameStateRender {settings} {frame} camera={render === 'camera' ? 'live' : 'static'} />
					{:else}
						<div class="note flex items-center justify-center w-full h-full">
							Waiting for a game frame… (or switch source to Demo)
						</div>
					{/if}
				</div>
			</div>

			{#if source === 'live' && hasGame}
				<p class="note text-center">frame {frame?.frame} · stage {settings?.stageId}</p>
			{/if}
		{/if}
	</div>
</main>

<style>
	.viewer-square {
		width: min(80vw, 70vh);
		height: min(80vw, 70vh);
		border-radius: 0.375rem;
		overflow: hidden;
		padding: 0.5rem;
	}
</style>
