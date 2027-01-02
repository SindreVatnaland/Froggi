<script lang="ts">
	import { getContext } from 'svelte';
	import type { FlowNode } from '$lib/models/types/flow';
	import { timeText, type ShownCard } from '$lib/utils/flowRun';

	/** What a card did in the run that is shown, in short under it. All of it stands in the panel when the card is selected. */
	interface Props {
		node: FlowNode;
		now: ShownCard;
		isTest: boolean;
		/** The run is over: a "No" can be passed now. */
		isOver: boolean;
	}
	let { node, now, isTest, isOver }: Props = $props();
	const go = getContext<(card: string) => void>('flowGo');

	// It counts only while the card works or waits.
	const began = Date.now();
	let time = $state(Date.now());
	$effect(() => {
		if (now.state !== 'runs' && now.state !== 'waits') return;
		const clock = setInterval(() => (time = Date.now()), 100);
		return () => clearInterval(clock);
	});
	let worked = $derived(time - began);
	let head = $derived(
		now.state === 'yes' ? 'Yes'
		: now.state === 'no' ? 'No'
		: now.state === 'failed' ? 'Failed'
		: node.kind === 'trigger' ? (!now.detail ? '' : node.data.type === 'appCall' ? 'It sent' : isTest ? 'Example' : '')
		: node.data.type !== 'timer' && (now.ms ?? 0) >= 100 ? timeText(now.ms!) : '',
	);
</script>

<div class="says" class:bad={now.state === 'failed'} class:good={now.state === 'yes' || (now.state === 'done' && node.kind !== 'trigger')}>
	{#if now.state === 'waits'}
		<span>Goes on in {timeText(Math.max(0, Math.ceil(((now.until ?? 0) - time) / 1000)) * 1000).replace(/^under.*/, '0 s')}</span>
		{#if isTest}<button class="btn nodrag nopan" onclick={(e) => (e.stopPropagation(), go(node.id))}>Go on now</button>{/if}
	{:else if now.state === 'runs'}
		{#if worked > 900}<span>{node.data.type === 'askAi' ? 'Waits for the AI' : 'Works'}, {(worked / 1000).toFixed(1)} s</span>{/if}
	{:else}
		{#if head}<b>{head}</b>{/if}
		{#if now.detail}<span class="detail">{now.detail}</span>{/if}
		{#if now.stops && isTest && isOver}<button class="btn nodrag nopan" onclick={(e) => (e.stopPropagation(), go(node.id))}>Go on anyway</button>{/if}
	{/if}
</div>

<style>
	.says { position: absolute; top: calc(100% + 0.3rem); left: 0; z-index: 1; display: grid; justify-items: start; gap: 0.15rem; max-width: 15rem; padding: 0.1rem 0.3rem; border-radius: 0.25rem; background: var(--tint-color); color: var(--secondary-color); font-size: 0.75rem; line-height: 1.35; cursor: default; }
	.says:empty { display: none; }
	.says > span:first-child { color: var(--muted-color); }
	.good b { color: var(--success-ink); }
	.bad b { color: var(--danger-ink); }
	.says .detail, .says > .detail:first-child { display: -webkit-box; overflow: hidden; overflow-wrap: anywhere; color: var(--secondary-color); white-space: pre-line; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; }
	.btn { margin-top: 0.2rem; }
</style>
