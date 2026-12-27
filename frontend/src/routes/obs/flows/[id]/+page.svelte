<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import { beforeNavigate, goto } from '$app/navigation';
	import { page } from '$lib/utils/pageStore';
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
	import FlowSwitch from '$lib/components/flows/FlowSwitch.svelte';
	import FlowNodeView from '$lib/components/flows/FlowNodeView.svelte';
	import FlowNodeConfig from '$lib/components/flows/FlowNodeConfig.svelte';
	import FitOnLoad from '$lib/components/flows/FitOnLoad.svelte';
	import { flowNames, keyHtml, keyWords, wholeFlow } from '$lib/components/flows/keyText';
	import { waitingRow } from '$lib/utils/waitingRow';
	import SecretLines from '$lib/components/secrets/SecretLines.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	onMount(() => {
		$electronEmitter.emit('FlowsRequest');
		$electronEmitter.emit('FlowFailuresRequest');
	});

	let flow: Flow | undefined = $state();
	let loadedId = $state('');
	// Svelte Flow works on its own node/edge stores; the Froggi node lives in data.node.
	const nodes = writable<Node[]>([]);
	const edges = writable<Edge[]>([]);
	const nodeTypes = { flow: FlowNodeView };
	let editorWidth = $state(0);

	/** A card's own copy: the form writes into it, and the card on the canvas and the problems follow by themselves. */
	const cardOf = (node: FlowNode) => {
		const card = $state(node);
		return { node: card };
	};
	/** updatedAt of the saved copy on the canvas, and the canvas right after loading (to tell unsaved edits). */
	let loadedAt: string | undefined = $state();
	let baseline: string | null = $state(null);
	let changedElsewhere = $state(false);
	/** Its web requests as they came: with what an AI or an import put there, which "Save" doesn't allow. */
	let before: WebRequest[] = $state([]);
	function load(f: Flow | undefined) {
		changedElsewhere = false;
		loadedId = f?.id ?? '';
		flow = f && structuredClone(f);
		if (!f) return;
		loadedAt = f.updatedAt;
		baseline = null;
		before = storedRequests(f);
		nodes.set(f.nodes.map((n) => ({ id: n.id, type: 'flow', position: n.position, data: cardOf(structuredClone(n)) })));
		edges.set(f.edges.map((e) => ({ ...e })));
		if (selectedId && !f.nodes.some((n) => n.id === selectedId)) selectedId = null;
	}
	/** What matters for "unsaved edits": name, on/off, cards and connections. Not the names in an answer: a test writes those. */
	const snap = (f: Flow | undefined) =>
		f
			? JSON.stringify({
					name: f.name,
					enabled: f.enabled,
					nodes: f.nodes.map((n) => ({ ...n, data: { ...n.data, answer: undefined }, position: { x: Math.round(n.position.x), y: Math.round(n.position.y) } })),
					edges: f.edges.map((e) => ({ id: e.id, source: e.source, target: e.target, ...(e.sourceHandle ? { sourceHandle: e.sourceHandle } : {}) })),
				})
			: '';
	function storedChanged(s: Flow) {
		const edited = baseline !== null && draft !== undefined && snap(draft) !== baseline;
		if (edited && snap(s) === baseline) {
			// The own save comes back and more was typed since, or an AI only wrote its note, or a test what a site answers.
			loadedAt = s.updatedAt;
			if (flow) flow.aiNote = s.aiNote;
			for (const { data } of $nodes) {
				const card = data.node as FlowNode, tested = s.nodes.find((n) => n.id === card.id);
				if (tested?.data.type === 'httpPost' && tested.data.answer && card.data.type === 'httpPost') card.data.answer = tested.data.answer;
			}
		} else if (!edited || snap(s) === snap(draft)) load(s);
		else {
			loadedAt = s.updatedAt;
			changedElsewhere = true;
		}
	}

	// Yes / No / Error outputs: colour and label their lines (new connections too).
	const styleFor = (h: string | null | undefined) =>
		h === 'false' ? { label: 'No', style: 'stroke: var(--danger-color);' } : h === 'true' ? { label: 'Yes', style: 'stroke: var(--success-color);' } : h === 'error' ? { label: 'Error', style: 'stroke: var(--warning-color); stroke-dasharray: 5 4;' } : null;

	let selectedId: string | null = $state(null);
	/** A card fills in its fields as it opens (a number as text, an empty name): that is nobody's edit. */
	const opened = async () => {
		const same = baseline !== null && snap(current()) === baseline;
		await tick();
		if (same) baseline = snap(current());
	};

	/** Backspace deletes a card for somebody who works on the canvas, not after a button or a window of the panel. */
	let inPanel = $state(false);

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
		nodes.update((list) => [...list, { id, type: 'flow', position, data: cardOf(node) }]);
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

	// What each card calls its values: new when a card or a line changed, not while one is dragged.
	const names = writable(flowNames({ nodes: [], edges: [] }));
	setContext('flowNames', names);
	let named = '';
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

	/** A secret may go where the person wrote it themselves. */
	const allowOwn = (f: Flow | undefined) => {
		if ($isElectron && f) for (const { name, site } of ownSites(webRequests(f), before, $secrets ?? [])) $electronEmitter.emit('SecretAllow', name, site);
	};

	const save = () => {
		formatJson();
		const f = current();
		if (!f) return;
		const issues = validateFlow(f);
		if (issues.length) return notifications.warning(keyWords(issues.join('. '), wholeFlow(f)), 4000);
		allowOwn(f);
		// What the last test asked for was about the requests before.
		if (stored && JSON.stringify(webRequests(stored)) !== JSON.stringify(webRequests(f))) flowTestResult.set(undefined);
		$electronEmitter.emit('FlowSave', f);
		baseline = snap(f); // it comes back with typed tokens as secrets: no edit from somewhere else
		notifications.success('Flow saved', 1500);
	};
	// Another page would throw the edits away. The window can close as ever.
	let leaveFor = '';
	let asksToLeave = $state(false);
	beforeNavigate(({ to, type, cancel }) => {
		if (type === 'leave' || !to || !draft || baseline === null || snap(draft) === baseline) return;
		cancel();
		leaveFor = to.url.pathname + to.url.search + to.url.hash;
		asksToLeave = true;
	});
	const leave = () => {
		baseline = snap(draft); // the edits are given up, so the page doesn't ask again
		goto(leaveFor);
	};
	let testing = $state(false);
	const test = () => {
		const f = current();
		if (!f || validateFlow(f).length) return save();
		save();
		testing = true;
		flowTestResult.set(undefined);
		setTimeout(() => $electronEmitter.emit('FlowTest', f.id), 200);
	};
	const waits = waitingRow();
	let flowId = $derived($page.params.id);
	// The saved flow changed (saved here, by the AI assistant, an import…): show it — unless there are
	// unsaved edits on the canvas; then offer Reload instead of throwing them away.
	let stored = $derived($flows.find((f) => f.id === flowId));
	// Not before Froggi has answered this page: a flow that was just made can be missing in the list from before.
	const listBefore = $flows;
	let gone = $derived(!flow && !stored && $flows !== listBefore);
	let selected = $derived($nodes.find((n) => n.id === selectedId)?.data.node as FlowNode | undefined);
	let triggerCount = $derived($nodes.filter((n) => (n.data.node as FlowNode).kind === 'trigger').length);
	// $nodes / $edges listed so problems follow every edit on the canvas (current() reads them).
	let draft = $derived(flow && $nodes && $edges ? current() : undefined);
	let problems = $derived(draft ? validateFlow(draft) : []);
	let testResult = $derived($flowTestResult?.flowId === flowId ? $flowTestResult : undefined);
	let failures = $derived($flowFailures.filter((f) => f.flowId === flowId));
	/** What went wrong since it was saved. A secret has a line of its own. */
	let failed = $derived(failures.filter((f) => !f.secret && f.at > (stored?.updatedAt ?? '')).slice(0, 3));
	let asked = $derived([...failures, ...(testResult?.results ?? [])].flatMap((r) => r.secret ?? []));

	// Another address, or it was deleted: only edits that aren't saved stay on the canvas. On the way to another page the address has no flow.
	watch(() => [stored, flowId, loadedId] as const, ([found, id, loaded]) => {
		if (id && (id !== loaded || (!found && snap(draft) === baseline))) load(found);
	});
	watch(() => [stored, loadedAt] as const, () => {
		if (stored && flow && stored.id === loadedId && stored.updatedAt !== loadedAt) storedChanged(stored);
	});
	watch(() => $edges, (now) => {
		if (now.some((e) => styleFor(e.sourceHandle) && e.label === undefined))
			edges.update((list) => list.map((e) => (styleFor(e.sourceHandle) && e.label === undefined ? { ...e, ...styleFor(e.sourceHandle) } : e)));
	});
	watch(() => selectedId, (id) => {
		if (id) void opened();
	});
	watch(() => [baseline, draft] as const, () => {
		if (baseline === null && draft) baseline = snap(draft);
	});
	watch(() => draft, (now) => {
		if (now) nameValues(now);
	});
	watch(() => $flowTestResult?.flowId === flowId, (done) => {
		if (done) testing = false;
	});
	watch(() => (changedElsewhere ? 2 : 0), waits.set);
</script>

<!-- The frame of the overlay editor: what you build in the middle, its settings at the right. -->
<Page title={gone ? "This flow doesn't exist" : flow?.name || 'Flow'} fill={!gone}>
	{#snippet actions()}
	
			{#if flow}
				<FlowSwitch flow={draft ?? flow} set={(on) => flow && (flow.enabled = on)}>Enabled</FlowSwitch>
				<button class="btn" disabled={testing} onclick={test}>{testing ? 'Testing…' : 'Test'}</button>
				<button class="btn btn-main" onclick={save}>Save</button>
			{/if}
		
	{/snippet}

	{#if changedElsewhere}
		<div class="frame row flex-wrap" class:row-waits={$waits}>
			{#if !$waits}<span class="dot dot-warning"></span>{/if}
			<span class="grow" style="min-width: 14rem">Your AI or another window changed this flow meanwhile.</span>
			<button class="btn" class:btn-main={$waits} onclick={() => load(stored)}>Load that one</button>
			<button class="btn" class:btn-main={$waits} onclick={() => (changedElsewhere = false)}>Keep mine</button>
		</div>
	{/if}
	{#if gone}
		<a class="btn btn-main" href="/obs/flows">Flows</a>
	{:else if !flow}
		<p class="note">Loading flow…</p>
	{:else}
		<div class="editor frame" class:narrow={editorWidth > 0 && editorWidth < 800} bind:clientWidth={editorWidth}>
			<div class="canvas" onpointerdowncapture={() => (inPanel = false)} onfocusin={() => (inPanel = false)}>
				<SvelteFlow
					bind:nodes={$nodes}
					bind:edges={$edges}
					{nodeTypes}
					fitView
					minZoom={0.2}
					elevateEdgesOnSelect={false}
					deleteKey={inPanel ? null : 'Backspace'}
					onnodeclick={({ node }) => (selectedId = node.id)}
					onpaneclick={() => (selectedId = null)}
				>
					<Background />
					<Controls />
					<FitOnLoad nodes={$nodes} />
				</SvelteFlow>
			</div>
			<aside onpointerdown={() => (inPanel = true)} onfocusin={() => (inPanel = true)}>
				<div class="add">
					<button class="btn" onclick={() => addNode('trigger')}>+ When</button>
					<button class="btn" onclick={() => addNode('condition')}>+ And</button>
					<button class="btn" onclick={() => addNode('action')}>+ Then</button>
					<button class="btn" onclick={() => addNode('note')}>+ Note</button>
				</div>
				{#if selected && selectedId && draft}
					{#key selectedId}
						<FlowNodeConfig
							node={selected}
							names={$names(selectedId)}
							triggers={triggersBefore(draft, selectedId)}
							available={keysBefore(draft, selectedId)}
							origins={keyOrigins(draft, selectedId)}
							listItemFields={(list) => listFields(draft!, list)}
							allow={() => allowOwn(draft)}
							canRemove={selected.kind !== 'trigger' || triggerCount > 1}
							onchange={refreshSelected}
							ondelete={removeSelected}
						/>
					{/key}
				{:else}
					<label class="prop"><span>Name</span><input class="field" bind:value={flow.name} /></label>
					<p class="note">Click a card to change it.</p>
				{/if}
				{#if problems.length}
					<div class="lines">
						{#each problems as problem}<p class="line"><span class="dot dot-warning"></span><span>{@html keyHtml(problem, wholeFlow(draft))}</span></p>{/each}
					</div>
				{/if}
				{#if failed.length}
					<div class="lines">
						{#each failed as f}
							<p class="line result"><span class="dot dot-danger"></span><span><b>{ACTIONS.find((a) => a.type === f.action)?.label ?? f.action} failed</b> {@html keyHtml(f.message, wholeFlow(draft))}</span></p>
						{/each}
					</div>
				{/if}
				{#if draft}<div class="lines"><SecretLines requests={webRequests(draft)} {before} {asked} /></div>{/if}
				{#if testResult}
					<div class="lines">
						<p class="heading">Test result</p>
						{#each testResult.results as r}
							<p class="line result"><span class="dot {r.ok ? 'dot-ok' : 'dot-danger'}"></span><span><b>{ACTIONS.find((a) => a.type === r.action)?.label ?? r.action}{r.ok ? '' : ' failed'}</b> {@html keyHtml(r.detail, wholeFlow(draft))}</span></p>
						{:else}
							<p class="note">Nothing ran.</p>
						{/each}
					</div>
				{/if}
			</aside>
		</div>
	{/if}
</Page>

<ConfirmModal bind:open={asksToLeave} onconfirm={leave}>Leave without saving "{flow?.name}"?</ConfirmModal>

<style>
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
		--xy-edge-label-color: var(--secondary-color);
		--xy-controls-button-color: var(--secondary-color);
		--xy-controls-button-color-hover: var(--secondary-color);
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
