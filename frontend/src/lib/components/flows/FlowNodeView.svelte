<script lang="ts">
	import { Handle, Position } from '@xyflow/svelte';
	import { FLOW_ERROR_ACTIONS, type FlowNode } from '$lib/models/types/flow';
	import { describe } from './flowOptions';

	// Svelte Flow custom node: data = the Froggi flow node (kind + config).
	export let data: { node: FlowNode };
	export let selected = false;

	const HEAD: Record<FlowNode['kind'], string> = { trigger: 'When', condition: 'And', action: 'Then', note: 'Note' };
	$: isTimer = data.node.kind === 'action' && data.node.data.type === 'timer';
	// Outputs: And cards → Yes (right) / No (bottom); actions → Continue (right) and, when they can fail,
	// Error (bottom right, {{error}} = the reason).
	$: isCondition = data.node.kind === 'condition';
	$: canFail = data.node.kind === 'action' && FLOW_ERROR_ACTIONS.includes(data.node.data.type);
</script>

<!-- Timer cards look different: the cards after them run later. -->
<div class="flow-node flow-node--{data.node.kind}" class:flow-node--timer={isTimer} class:flow-node--selected={selected}>
	{#if data.node.kind !== 'trigger' && data.node.kind !== 'note'}
		<Handle type="target" position={Position.Left} />
	{/if}
	<span class="head">{isTimer ? 'Timer' : HEAD[data.node.kind]}</span>
	<span class="text">{describe(data.node)}</span>
	{#if data.node.kind !== 'note'}
		<Handle type="source" position={Position.Right} />
	{/if}
	{#if isCondition}
		<Handle type="source" position={Position.Bottom} id="false" style="left: 50%; background: var(--danger-color);" />
		<span class="out" style="left: 50%;" title="No">No</span>
	{/if}
	{#if canFail}
		<Handle type="source" position={Position.Bottom} id="error" style="left: 75%; background: var(--warning-color);" />
		<span class="out" style="left: 75%;" title="It failed. {'{{error}}'} holds the reason">Error</span>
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
	/* One colour for each kind of card, only on its edge. */
	.flow-node--trigger { --kind: #60a5fa; }
	.flow-node--condition { --kind: #facc15; }
	.flow-node--note { --kind: var(--muted-color); max-width: 20rem; }
	.flow-node--timer { border-left-style: dashed; }
	.flow-node--condition, .flow-node--action { padding-bottom: 1.1rem; }
	.head, .out { font-size: 0.75rem; font-weight: 600; color: var(--muted-color); }
	.out { position: absolute; bottom: 0.1rem; transform: translateX(-50%); pointer-events: none; }
	.flow-node--note .text { white-space: pre-wrap; line-height: 1.35; }
</style>
