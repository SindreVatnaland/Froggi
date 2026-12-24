<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import { beforeNavigate, goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { onMount, setContext, tick } from 'svelte';
	import { writable } from 'svelte/store';
	import { SvelteFlow, Background, Controls, type Node, type Edge } from '@xyflow/svelte';
	import '@xyflow/svelte/dist/style.css';
	import { electronEmitter, flowFailures, flows, flowTestResult, isElectron, secrets } from '$lib/utils/store.svelte';
	import type { Flow, FlowAction, FlowNode } from '$lib/models/types/flow';
	import { ownSites, type WebRequest } from '$lib/utils/secrets';
	import { keyOrigins, keysBefore, listFields, prettifyTemplate, storedRequests, triggersBefore, validateFlow, webRequests } from '$lib/utils/flowEngine';
	import { ACTIONS, CONDITIONS, TRIGGERS } from '$lib/components/flows/flowOptions';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import FlowNodeView from '$lib/components/flows/FlowNodeView.svelte';
	import FlowNodeConfig from '$lib/components/flows/FlowNodeConfig.svelte';
	import FitOnLoad from '$lib/components/flows/FitOnLoad.svelte';
	import { flowNames, keyHtml, keyWords, wholeFlow } from '$lib/components/flows/keyText';
	import { waitingRow } from '$lib/utils/waitingRow';
	import SecretLines from '$lib/components/secrets/SecretLines.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';

	onMount(() => {
		$electronEmitter.emit('FlowsRequest');
		$electronEmitter.emit('FlowFailuresRequest');
	});

	$: flowId = $page.params.id;
	let flow: Flow | undefined;
	let loadedId = '';
	// Svelte Flow works on its own node/edge stores; the Froggi node lives in data.node.
	const nodes = writable<Node[]>([]);
	const edges = writable<Edge[]>([]);
	const nodeTypes = { flow: FlowNodeView };
	let editorWidth = 0;

	$: if ($flows.length && flowId !== loadedId) load($flows.find((f) => f.id === flowId));
	/** updatedAt of the saved copy on the canvas, and the canvas right after loading (to tell unsaved edits). */
	let loadedAt: string | undefined;
	let baseline: string | null = null;
	let changedElsewhere = false;
	/** Its web requests as they came: with what an AI or an import put there, which "Save" doesn't allow. */
	let before: WebRequest[] = [];
	function load(f: Flow | undefined) {
		if (!f) return;
		loadedId = f.id;
		loadedAt = f.updatedAt;
		baseline = null;
		changedElsewhere = false;
		before = storedRequests(f);
		flow = structuredClone(f);
		nodes.set(f.nodes.map((n) => ({ id: n.id, type: 'flow', position: n.position, data: { node: structuredClone(n) } })));
		edges.set(f.edges.map((e) => ({ ...e })));
		if (selectedId && !f.nodes.some((n) => n.id === selectedId)) selectedId = null;
	}
	/** What matters for "unsaved edits": name, on/off, cards and connections. */
	const snap = (f: Flow | undefined) =>
		f
			? JSON.stringify({
					name: f.name,
					enabled: f.enabled,
					nodes: f.nodes.map((n) => ({ ...n, position: { x: Math.round(n.position.x), y: Math.round(n.position.y) } })),
					edges: f.edges.map((e) => ({ id: e.id, source: e.source, target: e.target, ...(e.sourceHandle ? { sourceHandle: e.sourceHandle } : {}) })),
				})
			: '';
	// The saved flow changed (saved here, by the AI assistant, an import…): show it — unless there are
	// unsaved edits on the canvas; then offer Reload instead of throwing them away.
	$: stored = $flows.find((f) => f.id === flowId);
	$: if (stored && flow && stored.id === loadedId && stored.updatedAt !== loadedAt) storedChanged(stored);
	function storedChanged(s: Flow) {
		const edited = baseline !== null && draft !== undefined && snap(draft) !== baseline;
		if (edited && snap(s) === baseline) {
			// The own save comes back and more was typed since, or an AI only wrote its note.
			loadedAt = s.updatedAt;
			if (flow) flow.aiNote = s.aiNote;
		} else if (!edited || snap(s) === snap(draft)) load(s);
		else {
			loadedAt = s.updatedAt;
			changedElsewhere = true;
		}
	}

	// Yes / No / Error outputs: colour and label their lines (new connections too).
	const styleFor = (h: string | null | undefined) =>
		h === 'false' ? { label: 'No', style: 'stroke: var(--danger-color);' } : h === 'true' ? { label: 'Yes', style: 'stroke: var(--success-color);' } : h === 'error' ? { label: 'Error', style: 'stroke: var(--warning-color); stroke-dasharray: 5 4;' } : null;
	$: if ($edges.some((e) => styleFor(e.sourceHandle) && e.label === undefined)) {
		edges.update((list) => list.map((e) => (styleFor(e.sourceHandle) && e.label === undefined ? { ...e, ...styleFor(e.sourceHandle) } : e)));
	}

	let selectedId: string | null = null;
	/** A card fills in its fields as it opens (a number as text, an empty name): that is nobody's edit. */
	const opened = async () => {
		const same = baseline !== null && snap(current()) === baseline;
		await tick();
		if (same) baseline = snap(current());
	};
	$: if (selectedId) void opened();
	$: selected = $nodes.find((n) => n.id === selectedId)?.data.node as FlowNode | undefined;
	$: triggerCount = $nodes.filter((n) => (n.data.node as FlowNode).kind === 'trigger').length;

	/** Backspace deletes a card for somebody who works on the canvas, not after a button or a window of the panel. */
	let inPanel = false;

	const refreshSelected = () => nodes.update((list) => list.map((n) => (n.id === selectedId ? { ...n, data: { node: n.data.node } } : n)));

	/** A new And or Then goes on from the selected card (or the only one there is) and is connected to it. */
	const addNode = (kind: FlowNode['kind']) => {
		const from = kind === 'condition' || kind === 'action' ? $nodes.find((n) => n.id === selectedId && (n.data.node as FlowNode).kind !== 'note') ?? ($nodes.length === 1 ? $nodes[0] : undefined) : undefined;
		const id = `${kind}-${Date.now().toString(36)}`;
		const data = kind === 'note' ? { type: 'note', text: '' } : kind === 'trigger' ? TRIGGERS[0].make() : kind === 'condition' ? CONDITIONS[0].make() : ACTIONS[0].make();
		// New When cards go below the lowest card on the left.
		const position =
			kind === 'trigger'
				? { x: 40, y: 110 + Math.max(0, ...$nodes.map((n) => n.position.y)) }
				: kind === 'note'
				? { x: 40, y: Math.min(0, ...$nodes.map((n) => n.position.y)) - 120 }
				: from
				? { x: from.position.x + 320, y: from.position.y + 140 * $edges.filter((e) => e.source === from.id).length }
				: { x: 260 + Math.max(0, ...$nodes.map((n) => n.position.x)), y: 120 };
		const node = { id, kind, position, data } as FlowNode;
		nodes.update((list) => [...list, { id, type: 'flow', position, data: { node } }]);
		if (from) edges.update((list) => [...list, { id: `${from.id}-${id}`, source: from.id, target: id }]);
		selectedId = id;
	};

	const removeSelected = () => {
		const id = selectedId;
		nodes.update((list) => list.filter((n) => n.id !== id));
		edges.update((list) => list.filter((e) => e.source !== id && e.target !== id));
		selectedId = null;
	};

	/** Canvas → Froggi flow. */
	const current = (): Flow | undefined =>
		flow && {
			...flow,
			nodes: $nodes.map((n) => ({ ...(n.data.node as FlowNode), position: { x: Math.round(n.position.x), y: Math.round(n.position.y) } })),
			edges: $edges.map((e) => ({
				id: e.id,
				source: e.source,
				target: e.target,
				...(e.sourceHandle === 'true' || e.sourceHandle === 'false' || e.sourceHandle === 'error' ? { sourceHandle: e.sourceHandle } : {}),
			})),
		};

	// $nodes / $edges listed so problems follow every edit on the canvas (current() reads them).
	$: draft = flow && $nodes && $edges ? current() : undefined;
	$: if (baseline === null && draft) baseline = snap(draft);
	$: problems = draft ? validateFlow(draft) : [];

	// What each card calls its values: new when a card or a line changed, not while one is dragged.
	const names = writable(flowNames({ nodes: [], edges: [] }));
	setContext('flowNames', names);
	let named = '';
	$: if (draft) nameValues(draft);
	function nameValues(f: Flow) {
		const now = JSON.stringify([f.nodes, f.edges], (key, value) => (key === 'position' ? undefined : value));
		if (now === named) return;
		named = now;
		names.set(flowNames(f));
	}

	/** JSON gets its lines and indents by itself. */
	const formatJson = () => {
		for (const { data } of $nodes) {
			const action = (data.node as FlowNode).data as FlowAction;
			if (action.type === 'httpPost' && action.body === 'custom') action.template = prettifyTemplate(action.template ?? '') ?? action.template;
		}
		refreshSelected();
	};

	const save = () => {
		formatJson();
		const f = current();
		if (!f) return;
		const issues = validateFlow(f);
		if (issues.length) return notifications.warning(keyWords(issues.join('. '), wholeFlow(f)), 4000);
		if ($isElectron) for (const { name, site } of ownSites(webRequests(f), before, $secrets ?? [])) $electronEmitter.emit('SecretAllow', name, site);
		// What the last test asked for was about the requests before.
		if (stored && JSON.stringify(webRequests(stored)) !== JSON.stringify(webRequests(f))) flowTestResult.set(undefined);
		$electronEmitter.emit('FlowSave', f);
		baseline = snap(f); // it comes back with typed tokens as secrets: no edit from somewhere else
		notifications.success('Flow saved', 1500);
	};
	// Another page would throw the edits away. The window can close as ever.
	let leaveFor: string | undefined;
	let asksToLeave = false;
	beforeNavigate(({ to, type, cancel }) => {
		if (type === 'leave' || !to || (leaveFor && type === 'goto') || !draft || baseline === null || snap(draft) === baseline) return;
		cancel();
		leaveFor = to.url.pathname + to.url.search + to.url.hash;
		asksToLeave = true;
	});
	$: if (!asksToLeave) leaveFor = undefined;
	let testing = false;
	const test = () => {
		const f = current();
		if (!f || validateFlow(f).length) return save();
		save();
		testing = true;
		flowTestResult.set(undefined);
		setTimeout(() => $electronEmitter.emit('FlowTest', f.id), 200);
	};
	$: if ($flowTestResult?.flowId === flowId) testing = false;
	const waits = waitingRow();
	$: waits.set(changedElsewhere ? 2 : 0);
	$: testResult = $flowTestResult?.flowId === flowId ? $flowTestResult : undefined;
	$: asked = [...$flowFailures.filter((f) => f.flowId === flowId), ...(testResult?.results ?? [])].flatMap((r) => r.secret ?? []);
</script>

<!-- The frame of the overlay editor: what you build in the middle, its settings at the right. -->
<Page title={flow?.name || 'Flow'} fill>
	<svelte:fragment slot="actions">
		{#if flow}
			<label class="enabled"><input type="checkbox" class="switch" bind:checked={flow.enabled} /> Enabled</label>
			<button class="btn" disabled={testing} on:click={test}>{testing ? 'Testing…' : 'Test'}</button>
			<button class="btn btn-main" on:click={save}>Save</button>
		{/if}
	</svelte:fragment>

	{#if changedElsewhere}
		<div class="frame row flex-wrap" class:row-waits={$waits}>
			{#if !$waits}<span class="dot dot-warning" />{/if}
			<span class="grow" style="min-width: 14rem">Your AI or another window changed this flow meanwhile.</span>
			<button class="btn" class:btn-main={$waits} on:click={() => load(stored)}>Load that one</button>
			<button class="btn" class:btn-main={$waits} on:click={() => (changedElsewhere = false)}>Keep mine</button>
		</div>
	{/if}
	{#if !flow}
		<p class="note">Loading flow…</p>
	{:else}
		<div class="editor frame" class:narrow={editorWidth > 0 && editorWidth < 800} bind:clientWidth={editorWidth}>
			<div class="canvas" on:pointerdown|capture={() => (inPanel = false)} on:focusin={() => (inPanel = false)}>
				<SvelteFlow
					{nodes}
					{edges}
					{nodeTypes}
					fitView
					minZoom={0.2}
					deleteKey={inPanel ? null : 'Backspace'}
					on:nodeclick={(e) => (selectedId = e.detail.node.id)}
					on:paneclick={() => (selectedId = null)}
				>
					<Background />
					<Controls />
					<FitOnLoad nodes={$nodes} />
				</SvelteFlow>
			</div>
			<aside on:pointerdown={() => (inPanel = true)} on:focusin={() => (inPanel = true)}>
				<div class="add">
					<button class="btn" on:click={() => addNode('trigger')}>+ When</button>
					<button class="btn" on:click={() => addNode('condition')}>+ And</button>
					<button class="btn" on:click={() => addNode('action')}>+ Then</button>
					<button class="btn" on:click={() => addNode('note')}>+ Note</button>
				</div>
				{#if selected && selectedId && draft}
					{#key selectedId}
						<FlowNodeConfig
							node={selected}
							names={$names(selectedId)}
							triggers={triggersBefore(draft, selectedId)}
							available={keysBefore(draft, selectedId)}
							origins={keyOrigins(draft, selectedId)}
							listItemFields={selected.kind === 'action' && selected.data.type === 'list' ? listFields(draft, selected.data.key) : []}
							canRemove={selected.kind !== 'trigger' || triggerCount > 1}
							on:change={refreshSelected}
							on:delete={removeSelected}
						/>
					{/key}
				{:else}
					<label class="prop"><span>Name</span><input class="field" bind:value={flow.name} /></label>
					<p class="note">Click a card to change it.</p>
				{/if}
				{#if problems.length}
					<div class="lines">
						{#each problems as problem}<p class="line"><span class="dot dot-warning" /><span>{@html keyHtml(problem, wholeFlow(draft))}</span></p>{/each}
					</div>
				{/if}
				{#if draft}<div class="lines"><SecretLines requests={webRequests(draft)} {before} {asked} /></div>{/if}
				{#if testResult}
					<div class="lines">
						<p class="heading">Test result</p>
						{#each testResult.results as r}
							<p class="line result"><span class="dot {r.ok ? 'dot-ok' : 'dot-danger'}" /><span><b>{ACTIONS.find((a) => a.type === r.action)?.label ?? r.action}{r.ok ? '' : ' failed'}</b> {@html keyHtml(r.detail, wholeFlow(draft))}</span></p>
						{:else}
							<p class="note">Nothing ran.</p>
						{/each}
					</div>
				{/if}
			</aside>
		</div>
	{/if}
</Page>

<ConfirmModal bind:open={asksToLeave} on:confirm={() => leaveFor && goto(leaveFor)}>Leave without saving "{flow?.name}"?</ConfirmModal>

<style>
	.enabled { display: flex; align-items: center; gap: 0.4rem; font-size: 0.8125rem; }
	.editor { display: grid; grid-template-columns: minmax(0, 1fr) 19rem; flex: 1; min-height: 0; overflow: hidden; }
	.editor.narrow { grid-template: minmax(0, 1.2fr) minmax(0, 1fr) / minmax(0, 1fr); }
	.canvas {
		overflow: hidden;
		--xy-background-color: var(--tint-color);
		--xy-background-pattern-color: var(--line-color);
		--xy-edge-stroke: var(--muted-color);
		--xy-edge-stroke-selected: var(--secondary-color);
		--xy-connectionline-stroke: var(--secondary-color);
		--xy-handle-background-color: var(--secondary-color);
		--xy-handle-border-color: var(--primary-color);
		--xy-edge-label-background-color: var(--tint-color);
		--xy-controls-button-background-color: var(--primary-color);
		--xy-controls-button-background-color-hover: var(--tint-color);
		--xy-controls-button-border-color: var(--line-color);
		--xy-controls-box-shadow: 0 0 0 1px var(--line-color);
		--xy-attribution-background-color: transparent;
	}
	aside { display: flex; flex-direction: column; gap: 0.75rem; padding: 0.75rem; overflow-y: auto; border-left: 1px solid var(--line-color); }
	.narrow aside { border-top: 1px solid var(--line-color); border-left: 0; }
	.add { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
	.lines { display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.8125rem; }
	.line { display: flex; align-items: baseline; gap: 0.6rem; }
	.line > span:last-child { min-width: 0; overflow-wrap: anywhere; }
	.result { user-select: text; }
</style>
