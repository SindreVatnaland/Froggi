<script lang="ts">
	import { getContext } from 'svelte';
	import type { Readable } from 'svelte/store';
	import { BezierEdge, getBezierPath, type EdgeProps } from '@xyflow/svelte';
	import type { ShownRun } from '$lib/utils/flowRun';

	// Svelte Flow's own line, and over it how far a run has come.
	let props: EdgeProps = $props();
	const run = getContext<Readable<ShownRun | null>>('flowRun');
	let state = $derived($run?.lines[props.id]);
	let path = $derived(state ? getBezierPath(props)[0] : '');
</script>

<BezierEdge {...props} />
{#if state}
	<path class="way" class:fills={state === 'runs'} d={path} pathLength="1" />
	{#if state === 'runs'}<circle r="5" style:offset-path="path('{path}')" />{/if}
{/if}

<style>
	.way { fill: none; stroke: var(--success-ink); stroke-width: 3; pointer-events: none; }
	.fills { stroke-dasharray: 1; animation: fill 0.3s ease-in-out both; }
	circle { fill: var(--success-ink); pointer-events: none; animation: along 0.3s ease-in-out both; }
	@keyframes fill { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
	@keyframes along { from { offset-distance: 0%; } to { offset-distance: 100%; } }
	@media (prefers-reduced-motion: reduce) {
		circle { display: none; }
	}
</style>
