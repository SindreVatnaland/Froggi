<script lang="ts">
	import type { FlowNode } from '$lib/models/types/flow';
	import { showValue } from '$lib/utils/flowLabels';
	import { timeText, type ShownCard } from '$lib/utils/flowRun';
	import type { KeyNames } from './keyText';

	/** All of what the selected card did in the run that is shown, and what it read (a recorded run). */
	let { node, now, names }: { node: FlowNode; now: ShownCard; names: KeyNames } = $props();
	const WORDS: Partial<Record<ShownCard['state'], string>> = { runs: 'Works', waits: 'Waits', failed: 'Failed', yes: 'Yes', no: 'No' };
	let head = $derived(WORDS[now.state] ?? (node.kind === 'trigger' ? 'It fired' : now.ms === undefined ? 'Done' : `Done in ${timeText(now.ms)}`));
</script>

<div class="run">
	<b class:bad={now.state === 'failed'}>{head}</b>
	{#if now.detail}<p>{now.detail}</p>{/if}
	{#if now.read}
		<dl>{#each Object.entries(now.read) as [key, value] (key)}<dt>{names.label(key)}</dt><dd>{showValue(value)}</dd>{/each}</dl>
	{/if}
</div>

<style>
	.run { display: grid; gap: 0.25rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--line-color); font-size: 0.8125rem; user-select: text; }
	.bad { color: var(--danger-ink); }
	p { max-height: 12rem; overflow: auto; overflow-wrap: anywhere; white-space: pre-wrap; }
	dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0.1rem 0.75rem; }
	dt { color: var(--muted-color); }
	dd { overflow-wrap: anywhere; }
</style>
