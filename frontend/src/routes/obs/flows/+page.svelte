<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { electronEmitter, flowDrafts, flowFailures, flows, isElectron, secrets } from '$lib/utils/store.svelte';
	import { flowProblems } from '$lib/utils/flowProblems';
	import { waitingRow } from '$lib/utils/waitingRow';
	import type { Flow } from '$lib/models/types/flow';
	import { describe } from '$lib/components/flows/flowOptions';
	import FlowSwitch from '$lib/components/flows/FlowSwitch.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { MODAL_CLOSE_MS } from '$lib/models/const';
	import { DEMO_FLOWS } from '$lib/content/demoFlows';
	import { watch } from '$lib/utils/watch.svelte';

	/** Copy a demo into your flows (disabled) and open it to set your URL / scene names. */
	const useDemo = (demo: Flow) => {
		const id = `flow-${Date.now().toString(36)}`;
		const { description: _d, ...flow } = demo as Flow & { description?: string };
		$electronEmitter.emit('FlowSave', { ...flow, id, enabled: false });
		setTimeout(() => goto(`/obs/flows/${id}`), 150);
	};

	// Automation flows: WHEN something happens AND conditions hold THEN do things (POST / OBS).
	onMount(() => {
		$electronEmitter.emit('FlowsRequest');
		$electronEmitter.emit('FlowFailuresRequest');
	});

	const newFlow = () => {
		const id = `flow-${Date.now().toString(36)}`;
		const flow: Flow = {
			id,
			name: 'New flow',
			enabled: false,
			nodes: [
				{ id: 'trigger', kind: 'trigger', position: { x: 40, y: 120 }, data: { type: 'gameStart' } },
				{ id: 'action', kind: 'action', position: { x: 300, y: 120 }, data: { type: 'obsSaveReplay' } },
			],
			edges: [{ id: 'trigger-action', source: 'trigger', target: 'action' }],
		};
		$electronEmitter.emit('FlowSave', flow);
		setTimeout(() => goto(`/obs/flows/${id}`), 150);
	};

	const toggle = (flow: Flow) => $electronEmitter.emit('FlowSave', { ...flow, enabled: !flow.enabled });
	const summary = (flow: Flow) => {
		const t = flow.nodes.find((n) => n.kind === 'trigger');
		const actions = flow.nodes.filter((n) => n.kind === 'action').length;
		return `${t ? describe(t) : 'Never starts'}, ${actions} action${actions === 1 ? '' : 's'}`;
	};

	let deleting: Flow | null = $state(null);
	let confirmOpen = $state(false);
	const askDelete = (flow: Flow) => {
		deleting = flow;
		confirmOpen = true;
	};
	const doDelete = () => {
		const id = deleting?.id;
		confirmOpen = false;
		setTimeout(() => id && $electronEmitter.emit('FlowDelete', id), MODAL_CLOSE_MS);
	};
	/** The edits that weren't saved are gone, the flow is as it was. */
	let discarding: Flow | null = $state(null);
	let discardOpen = $state(false);
	const discard = () => discarding && $electronEmitter.emit('FlowEdit', { id: discarding.id, draft: null, card: null, isOpen: false });
	/** Singles / Doubles tag when the flow has a "Game format is" condition. */
	const formatTag = (flow: Flow) => {
		const c = flow.nodes.find((n) => n.kind === 'condition' && n.data.type === 'gameFormat');
		return c?.kind === 'condition' && c.data.type === 'gameFormat' ? c.data.format : '';
	};
	let sorted = $derived([...$flows].sort((a, b) => a.name.localeCompare(b.name)));
	// Flows → Problems (generic checks: scenes nothing switches to, invalid flows, failures).
	let problems = $derived(flowProblems($flows, $flowFailures, $secrets));
	let problemCount = $derived(problems.length);
	// A flow that is on and can't run.
	const waits = waitingRow();
	watch(() => (problems.some((p) => p.kind === 'invalid') ? 1 : 0), waits.set);
</script>

<Page>
	{#snippet actions()}
	
			<!-- These two open a window on the computer. -->
			{#if $isElectron}<button class="btn" onclick={() => $electronEmitter.emit('FlowImport')}>Import .froggi</button>{/if}
			<button class="btn btn-main" onclick={newFlow}>New flow</button>
		
	{/snippet}

	{#if problemCount}
		<a class="frame row mb-4" class:row-waits={$waits} href="/obs/flows/problems">
			{#if !$waits}<span class="dot dot-warning"></span>{/if}
			<span class="grow">{problemCount} problem{problemCount === 1 ? '' : 's'}</span>
			<span class={$waits ? 'btn btn-main' : 'btn-quiet'}>See {problemCount === 1 ? 'it' : 'them'}</span>
		</a>
	{/if}
	{#if sorted.length}
		<h2 class="heading">Yours</h2>
		<div class="frame">
			{#each sorted as flow (flow.id)}
				<div class="row flex-wrap">
					<a class="grow" style="min-width: 9rem" href="/obs/flows/{flow.id}"><b>{flow.name}</b><span class="note">{summary(flow)}</span></a>
					{#if formatTag(flow)}<span class="tag">{formatTag(flow)}</span>{/if}
					{#if $isElectron && $flowDrafts?.[flow.id]}
						<span class="tag tag-warning">Unsaved changes</span>
						<button class="btn-quiet" onclick={() => ((discarding = flow), (discardOpen = true))}>Discard</button>
					{/if}
					{#if $isElectron}<button class="btn-quiet" onclick={() => $electronEmitter.emit('FlowExport', flow.id)}>Export</button>{/if}
					<button class="btn-quiet" onclick={() => askDelete(flow)}>Delete</button>
					<FlowSwitch {flow} set={() => toggle(flow)} />
				</div>
			{/each}
		</div>
	{:else}
		<p>No flows yet. Start from an example, or ask your AI to build one.</p>
	{/if}

	<h2 class="heading">Examples</h2>
	<div class="frame">
		{#each DEMO_FLOWS as demo (demo.id)}
			<div class="row flex-wrap">
				<span class="grow" style="min-width: 9rem"><b>{demo.name}</b><span class="note">{demo.description}</span></span>
				{#if formatTag(demo)}<span class="tag">{formatTag(demo)}</span>{/if}
				<button class="btn" onclick={() => useDemo(demo)}>Use</button>
			</div>
		{/each}
	</div>
</Page>

<ConfirmModal bind:open={confirmOpen} onconfirm={doDelete}>Delete the flow "{deleting?.name}"?</ConfirmModal>
<ConfirmModal bind:open={discardOpen} onconfirm={discard} yes="Discard">Discard your unsaved changes to "{discarding?.name}"?</ConfirmModal>
