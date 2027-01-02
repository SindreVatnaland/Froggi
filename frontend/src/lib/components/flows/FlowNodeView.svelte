<script lang="ts">
	import { getContext } from 'svelte';
	import type { Readable } from 'svelte/store';
	import { Handle, Position } from '@xyflow/svelte';
	import { Check, Minus, X } from 'lucide-svelte';
	import { FLOW_ERROR_ACTIONS, type FlowNode } from '$lib/models/types/flow';
	import { describe } from './flowOptions';
	import { keyHtml, type flowNames } from './keyText';
	import CardNote from './CardNote.svelte';
	import type { ShownRun } from '$lib/utils/flowRun';
	import { overlays } from '$lib/utils/store.svelte';

	// Svelte Flow custom node: data = the Froggi flow node (kind + config).
	interface Props {
		data: { node: FlowNode };
		selected?: boolean;
	}

	let { data, selected = false }: Props = $props();
	/** What each card calls its values (the flow's page). */
	const names = getContext<Readable<ReturnType<typeof flowNames>>>('flowNames');

	/** The cards an AI changed that aren't saved yet: 'New' or 'Changed', by id. */
	const marks = getContext<Readable<Record<string, string>>>('flowMarks');
	let mark = $derived($marks[data.node.id]);
	let color = $derived($names(data.node.id).color);
	/** Somebody points at a value of this card. */
	const lit = getContext<Readable<string[]>>('flowLit');

	/** The run that is shown, and while "Timing" is open how long the cards take. */
	const run = getContext<Readable<ShownRun | null>>('flowRun');
	const times = getContext<Readable<Record<string, string> | null>>('flowTimes');
	let now = $derived($run?.cards[data.node.id]);
	let time = $derived($times?.[data.node.id]);

	const HEAD: Record<FlowNode['kind'], string> = { trigger: 'When', condition: 'And', action: 'Then', note: 'Note' };
	let isTimer = $derived(data.node.kind === 'action' && data.node.data.type === 'timer');
	// Outputs: And cards → Yes (right) / No (bottom); actions → Continue (right) and, when they can fail,
	// Error (bottom right; the cards after it get "What went wrong").
	let isCondition = $derived(data.node.kind === 'condition');
	let canFail = $derived(data.node.kind === 'action' && FLOW_ERROR_ACTIONS.includes(data.node.data.type));
</script>

<!-- Timer cards look different: the cards after them run later. -->
<div class="flow-node flow-node--{data.node.kind}" class:flow-node--timer={isTimer} class:flow-node--selected={selected} class:lit={$lit.includes(data.node.id)} class:runs={now?.state === 'runs' || now?.state === 'waits'} class:done={now?.state === 'done' || now?.state === 'yes'} class:failed={now?.state === 'failed'} style:--from={color && `var(--card-${color})`}>
	{#if data.node.kind !== 'trigger' && data.node.kind !== 'note'}
		<Handle type="target" position={Position.Left} />
	{/if}
	<span class="head">{isTimer ? 'Timer' : HEAD[data.node.kind]}{#if mark}<span class="tag tag-warning">{mark}</span>{/if}{#if color}<span class="from ml-auto"></span>{/if}</span>
	<span class="text">{@html keyHtml(describe(data.node, (id) => $overlays[id]?.title, $names(data.node.id)), $names(data.node.id))}</span>
	{#if data.node.kind !== 'note'}
		<Handle type="source" position={Position.Right} />
	{/if}
	{#if isCondition}
		<Handle type="source" position={Position.Bottom} id="false" style="left: 50%; background: var(--danger-color);" />
		<span class="out" style="left: 50%;" title="No">No</span>
	{/if}
	{#if canFail}
		<Handle type="source" position={Position.Bottom} id="error" style="left: 75%; background: var(--warning-color);" />
		<span class="out" style="left: 75%;" title="When it fails. The next card can use What went wrong">Error</span>
	{/if}
	{#if now && now.state !== 'runs' && now.state !== 'waits'}
		<span class="sign {now.state}">{#if now.state === 'failed'}<X size={12} strokeWidth={3} />{:else if now.state === 'no'}<Minus size={12} strokeWidth={3} />{:else}<Check size={12} strokeWidth={3} />{/if}</span>
	{/if}
	{#if $times}
		{#if time}<div class="time on-canvas">{time}</div>{/if}
	{:else if now}
		{#key `${$run!.id} ${now.state === 'runs' || now.state === 'waits' ? now.state : ''}`}<CardNote node={data.node} {now} isTest={$run!.isTest} isOver={$run!.isOver} />{/key}
	{/if}
</div>

<style>
	.flow-node {
		--kind: var(--success-color);
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 11rem;
		max-width: 16rem;
		padding: 0.5rem 0.7rem;
		border: 1px solid var(--line-color);
		border-left: 3px solid var(--kind);
		border-radius: 0.375rem;
		background: var(--primary-color);
		color: var(--secondary-color);
		font-size: 0.8125rem;
	}
	.flow-node--selected { outline: 2px solid var(--secondary-color); }
	.lit { outline: 4px solid var(--from); }
	/* A run: the card that works has a yellow ring, one that is through a green line and a tick. */
	.runs { box-shadow: 0 0 0 4px #facc15; }
	.done { border-color: var(--success-ink); border-left-color: var(--kind); }
	.failed { border-color: var(--danger-ink); border-left-color: var(--kind); }
	.sign { position: absolute; top: -0.6rem; right: -0.6rem; display: grid; place-items: center; width: 1.25rem; height: 1.25rem; border-radius: 50%; background: var(--success-ink); color: var(--primary-color); }
	.sign.failed { background: var(--danger-ink); }
	.sign.no { background: var(--muted-color); }
	.time { position: absolute; top: calc(100% + 0.3rem); left: 0; padding: 0.1rem 0.3rem; font-size: 0.75rem; white-space: pre; }
	/* Text beside the cards: a line that runs behind it stays whole, so only the letters have an edge in the canvas's colour. */
	.flow-node :global(.on-canvas) { -webkit-text-stroke: 4px var(--tint-color); paint-order: stroke fill; }
	/* One colour for each kind of card, only on its edge. */
	.flow-node--trigger { --kind: #60a5fa; }
	.flow-node--condition { --kind: #facc15; }
	.flow-node--note { --kind: var(--muted-color); max-width: 20rem; }
	.flow-node--timer { border-left-style: dashed; }
	.flow-node--condition, .flow-node--action { padding-bottom: 1.3rem; }
	.text { line-height: 1.5; overflow-wrap: anywhere; }
	.head, .out { font-size: 0.75rem; font-weight: 600; color: var(--muted-color); }
	.head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
	.out { position: absolute; bottom: 0.1rem; transform: translateX(-50%); pointer-events: none; }
	/* A long question or message doesn't fill the canvas: all of it is in the card's settings. */
	.flow-node:not(.flow-node--note) .text { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 6; line-clamp: 6; overflow: hidden; }
	.flow-node--note .text { white-space: pre-wrap; }
</style>
