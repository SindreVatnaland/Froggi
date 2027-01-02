<script lang="ts">
	import { onMount } from 'svelte';
	import { Pause, Play } from 'lucide-svelte';
	import { pauseRun, phaseOf, runFrom, SAMPLE_MOMENTS, type SampleMoment, type SampleRun } from '$lib/utils/sampleGame';

	/** Where the sample game is, and the way to another moment of it. */
	interface Props {
		run: SampleRun;
		/** One row: a list to choose from. */
		small?: boolean;
	}
	let { run = $bindable(), small = false }: Props = $props();

	let now = $state(Date.now());
	onMount(() => {
		const clock = setInterval(() => (now = Date.now()), 250);
		return () => clearInterval(clock);
	});
	let at = $derived(run.scene ? undefined : phaseOf(run, Math.max(now, run.since ?? 0)).phase.moment);
	let paused = $derived(run.since === undefined);
	const go = (moment: SampleMoment) => (run = runFrom(run.format, moment, Date.now()));
	const pause = () => (run = paused ? { ...run, scene: undefined, since: Date.now() } : pauseRun(run, Date.now()));
</script>

<div class="moments">
	<button class="btn btn-icon" title={paused ? 'Play' : 'Pause'} aria-label={paused ? 'Play' : 'Pause'} onclick={pause}>{#if paused}<Play size={14} />{:else}<Pause size={14} />{/if}</button>
	{#if small}
		<select class="field" aria-label="Moment" value={at ?? ''} onchange={(e) => go(e.currentTarget.value as SampleMoment)}>
			{#if !at}<option value="" disabled>Go to…</option>{/if}
			{#each SAMPLE_MOMENTS as [moment, name] (moment)}<option value={moment}>{name}</option>{/each}
		</select>
	{:else}
		<div class="choices">
			{#each SAMPLE_MOMENTS as [moment, name] (moment)}
				<button class="choice" aria-pressed={at === moment} onclick={() => go(moment)}>{name}</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.moments .btn { flex: none; width: 1.75rem; height: 1.75rem; }
	.moments .field { flex: 1; height: 1.75rem; font-size: 0.8125rem; }
	.moments { display: flex; align-items: flex-start; gap: 0.5rem; min-width: 0; }
</style>
