<script lang="ts">
	import { averageOf, timeText, type FlowTiming, type RecordedRun, type RunStat } from '$lib/utils/flowRun';

	/** "Timing" on a flow's page: how long it takes, and its last runs. */
	interface Props {
		timing: FlowTiming | undefined;
		/** The recorded run on the canvas. */
		shown: number | undefined;
		onshow: (run: RecordedRun) => void;
		onrecord: (isOn: boolean) => void;
	}
	let { timing, shown, onshow, onrecord }: Props = $props();

	const rows: [string, (stat: RunStat) => number][] = [['Last', (s) => s.last], ['Shortest', (s) => s.shortest], ['Average', averageOf], ['Longest', (s) => s.longest]];
	const clock = (at: string) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
	const state = (run: RecordedRun) => {
		const last = run.steps.filter((s) => s.card).at(-1)?.state;
		return run.steps.some((s) => s.state === 'failed') ? 'Failed' : last === 'no' ? 'No' : '';
	};
</script>

<p class="heading">Timing</p>
{#if timing?.whole}
	<table>
		<tbody>
			<tr><th>Runs</th><td>{timing.whole.runs.toLocaleString('en-US')}</td></tr>
			{#each rows as [name, of] (name)}<tr><th>{name}</th><td>{timeText(of(timing.whole))}</td></tr>{/each}
		</tbody>
		<tbody>
			<tr><th>Froggi's work</th><td>{timeText(averageOf(timing.own!))}</td></tr>
			<tr><th>Waiting</th><td>{timing.waiting!.total ? timeText(averageOf(timing.waiting!)) : 'none'}</td></tr>
		</tbody>
	</table>
{:else if timing}
	<p class="note">No runs yet. Press Test.</p>
{/if}
{#if timing}
	<label class="record">Record runs<input type="checkbox" class="switch" checked={timing.isRecording} onchange={(e) => onrecord(e.currentTarget.checked)} /></label>
	{#if timing.isRecording}
		<div class="runs">
			{#each timing.recorded as run (run.run)}
				<button class="choice" aria-pressed={run.run === shown} onclick={() => onshow(run)}>
					<span>{clock(run.at)}</span>
					{#if run.isTest}<span class="tag">Test</span>{/if}
					{#if state(run)}<span class="tag" class:tag-danger={state(run) === 'Failed'}>{state(run)}{run.times > 1 ? ` ${run.times} times` : ''}</span>{/if}
					<span class="ml-auto">{timeText(run.ms)}</span>
				</button>
			{:else}
				<p class="note">The next 20 runs come here.</p>
			{/each}
		</div>
	{/if}
{/if}

<style>
	.heading { margin: 0; }
	table { width: 100%; font-size: 0.8125rem; border-collapse: collapse; }
	th { color: var(--muted-color); font-weight: 400; text-align: left; }
	th, td { padding: 0.2rem 0; }
	td { font-variant-numeric: tabular-nums; text-align: right; }
	tbody + tbody tr:first-child > * { border-top: 1px solid var(--line-color); }
	.record { display: flex; align-items: center; justify-content: space-between; font-size: 0.8125rem; }
	.runs { display: grid; gap: 0.25rem; }
	.runs .choice { display: flex; align-items: center; gap: 0.5rem; width: 100%; font-variant-numeric: tabular-nums; text-align: left; }
</style>
