<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import { beforeNavigate, goto } from '$app/navigation';
	import { page } from '$lib/utils/pageStore';
	import { onMount, setContext, tick } from 'svelte';
	import { writable } from 'svelte/store';
	import { SvelteFlow, Background, Controls, type Node, type Edge } from '@xyflow/svelte';
	import '@xyflow/svelte/dist/style.css';
	import { electronEmitter, flowDrafts, flowFailures, flows, flowTestResult, isElectron, localEmitter, overlays, pageAbout, secrets } from '$lib/utils/store.svelte';
	import type { Flow, FlowAction, FlowNode } from '$lib/models/types/flow';
	import type { MessageEvents } from '$lib/utils/customEventEmitter';
	import { aiChangeWords, flowText as snap, mergeFlow, sameCard, wayText, withoutAi, type AiChange } from '$lib/utils/flowDraft';
	import { averageOf, isWaiting, RunShow, timeText, tokensOf, type FlowTiming, type RecordedRun, type ShownRun } from '$lib/utils/flowRun';
	import { workAbout } from '$lib/utils/chatText';
	import { TypedSecrets, ownSites, type WebRequest } from '$lib/utils/secrets';
	import { hideFlow, keysBefore, listFields, prettifyTemplate, storedRequests, validateFlow, valuesByCard, webRequests } from '$lib/utils/flowEngine';
	import { AND, cardName, describe, THEN, WHEN } from '$lib/components/flows/flowOptions';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import FlowSwitch from '$lib/components/flows/FlowSwitch.svelte';
	import FlowNodeView from '$lib/components/flows/FlowNodeView.svelte';
	import FlowLine from '$lib/components/flows/FlowLine.svelte';
	import CardRun from '$lib/components/flows/CardRun.svelte';
	import FlowTimes from '$lib/components/flows/FlowTimes.svelte';
	import FlowNodeConfig from '$lib/components/flows/FlowNodeConfig.svelte';
	import ValueHint from '$lib/components/flows/ValueHint.svelte';
	import FitOnLoad from '$lib/components/flows/FitOnLoad.svelte';
	import { flowNames, keyHtml, keyWords, wholeFlow } from '$lib/components/flows/keyText';
	import { waitingRow } from '$lib/utils/waitingRow';
	import SecretLines from '$lib/components/secrets/SecretLines.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	onMount(() => {
		$electronEmitter.emit('FlowsRequest');
		$electronEmitter.emit('FlowFailuresRequest');
		const emitter = $localEmitter;
		emitter.on('FlowDraftChanged', fromAi);
		emitter.on('FlowStep', onStep);
		emitter.on('FlowTiming', onTiming);
		return () => {
			emitter.off('FlowDraftChanged', fromAi);
			emitter.off('FlowStep', onStep);
			emitter.off('FlowTiming', onTiming);
			if (timesOpen) $electronEmitter.emit('FlowTimingRequest', null);
			runShow.clear();
			pageAbout.set([]);
		};
	});

	let flow: Flow | undefined = $state();
	let loadedId = $state('');
	// Svelte Flow works on its own node/edge stores; the Froggi node lives in data.node.
	const nodes = writable<Node[]>([]);
	const edges = writable<Edge[]>([]);
	const nodeTypes = { flow: FlowNodeView }, edgeTypes = { default: FlowLine };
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
	/** While that isn't answered: the saved flow these edits were made from. */
	let madeFrom = '';
	/** Its web requests as they came: with what an AI or an import put there, which "Save" doesn't allow. */
	let loadedRequests: WebRequest[] = $state.raw([]);
	function load(f: Flow | undefined) {
		changedElsewhere = false;
		loadedId = f?.id ?? '';
		flow = undefined;
		ai = undefined;
		if (!f) return;
		loadedAt = f.updatedAt;
		baseline = snap(f);
		loadedRequests = storedRequests(f);
		show(f);
	}
	/** Puts a flow on the canvas. A card that stays as it is isn't drawn again: somebody may be typing in it. */
	function show(f: Flow) {
		const now = new Map($nodes.map((n) => [n.id, n]));
		flow = $state.snapshot(f) as Flow;
		nodes.set(f.nodes.map((n) => {
			const old = now.get(n.id), card = old?.data.node as FlowNode | undefined;
			if (!old || !card || !sameCard(card, n)) return { id: n.id, type: 'flow', position: n.position, data: cardOf($state.snapshot(n) as FlowNode), selected: !!old?.selected };
			if (n.data.type === 'httpPost' && n.data.answer && card.data.type === 'httpPost') card.data.answer = n.data.answer;
			return { ...old, position: n.position };
		}));
		edges.set(f.edges.map((e) => ({ ...e })));
		if (selectedId && !f.nodes.some((n) => n.id === selectedId)) selectedId = null;
	}

	/** What an AI changed here and isn't saved yet. */
	let ai: AiChange | undefined = $state.raw();
	let before = $derived(ai ? [...loadedRequests, ...storedRequests({ nodes: ai.after.nodes.filter((n) => ai!.cards.includes(n.id)) })] : loadedRequests);
	const marks = writable<Record<string, string>>({});
	setContext('flowMarks', marks);
	const fromAi: MessageEvents['FlowDraftChanged'] = ({ id, from, flow: next, ai: change, isUsed }) => {
		const now = current();
		if (!now || id !== now.id) return;
		const { flow: both, cards } = mergeFlow(from, next, now);
		show(both);
		if (cards.length) void view?.reveal(cards);
		ai = isUsed ? undefined : change;
		if (isUsed) baseline = snap(next); // the saved one follows, with typed tokens as secrets
	};
	let view: FitOnLoad | undefined = $state();
	const undoAi = () => {
		const now = current();
		if (now && ai) show(withoutAi(now, ai));
		ai = undefined;
	};
	/** Froggi keeps what isn't saved, also when the page is left, and an AI reads it there. Only from its own window. */
	let telling: ReturnType<typeof setTimeout>;
	let isLeft = false;
	const tell = (isOpen: boolean) => {
		clearTimeout(telling);
		const now = current();
		if (!$isElectron || !now || !stored || isLeft) return;
		isLeft = !isOpen;
		$electronEmitter.emit('FlowEdit', { id: now.id, draft: snap(now) === baseline ? null : { flow: now, base: changedElsewhere ? madeFrom : snap(stored), ai }, card: selectedId, isOpen });
	};
	function storedChanged(s: Flow) {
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
			if (!changedElsewhere) madeFrom = baseline!;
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
		const data = kind === 'note' ? { type: 'note', text: '' } : kind === 'trigger' ? WHEN[1].events[0].make() : kind === 'condition' ? AND[0].events[0].make() : THEN[1].events[0].make();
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
	/** The cards of the value somebody points at. */
	const lit = writable<string[]>([]);
	setContext('flowLit', lit);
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

	/** "Save" was pressed and something is missing: what it is stays at the button until it is there. */
	let refused = $state(false);
	const save = () => {
		formatJson();
		const f = current();
		if (!f) return;
		const issues = validateFlow(f);
		refused = issues.length > 0;
		if (refused) return;
		allowOwn(f);
		// What the last test asked for was about the requests before.
		if (stored && JSON.stringify(webRequests(stored)) !== JSON.stringify(webRequests(f))) flowTestResult.set(undefined);
		$electronEmitter.emit('FlowSave', f);
		ai = undefined;
		baseline = snap(f); // it comes back with typed tokens as secrets: no edit from somewhere else
		notifications.success('Flow saved', 1500);
	};
	// Froggi's own window keeps the edits. In a browser, or when the flow was deleted, another page would throw them away.
	let leaveFor = '';
	let asksToLeave = $state(false);
	beforeNavigate(({ to, type, cancel }) => {
		if ($isElectron && stored) return void (to?.url.pathname !== $page.url.pathname && tell(false));
		if (type === 'leave' || !to || !draft || baseline === null || snap(draft) === baseline) return;
		cancel();
		leaveFor = to.url.pathname + to.url.search + to.url.hash;
		asksToLeave = true;
	});
	const leave = () => {
		baseline = snap(draft); // the edits are given up, so the page doesn't ask again
		goto(leaveFor);
	};
	// What it does while it runs, card by card: a test, or a real run while the page is open. Only Froggi's own window is told.
	const run = writable<ShownRun | null>(null);
	setContext('flowRun', run);
	const runShow = new RunShow((now) => run.set(now));
	const onStep: MessageEvents['FlowStep'] = (step) => {
		if (step.flowId !== flowId || (shownRun && !step.isTest)) return; // somebody looks at a recorded one
		shownRun = undefined;
		if (step.isTest) testing = false; // from here on the run says it
		runShow.add(step);
	};
	setContext('flowGo', (card: string) => $electronEmitter.emit('FlowTestGo', flowId!, card));
	/** What stands on the canvas is about these cards and lines. */
	let shownFor = '';
	watch(() => $run?.id, (id) => {
		if (id) shownFor = wayText(current());
	});
	let isRunning = $derived(!!$run?.isTest && !$run.isOver);
	let done = $derived(!$run?.isTest || isRunning ? undefined : { bad: Object.values($run.cards).some((c) => c.state === 'failed'), stopped: Object.values($run.cards).some((c) => c.stops), time: timeText($run.ms ?? 0) });

	// "Timing"
	let timesOpen = $state(false);
	let timing: FlowTiming | undefined = $state.raw();
	const times = writable<Record<string, string> | null>(null);
	setContext('flowTimes', times);
	const onTiming: MessageEvents['FlowTiming'] = (now) => {
		if (now.flowId === flowId) timing = now;
	};
	let shownRun: RecordedRun | undefined = $state.raw();
	const showRun = (recorded: RecordedRun | undefined) => {
		shownRun = recorded;
		if (recorded) runShow.all(recorded);
		else runShow.clear();
	};
	const showTimes = () => {
		if (timesOpen && selectedId && !shownRun) return void (selectedId = null); // back from a card's settings
		if (shownRun) showRun(undefined);
		timesOpen = !timesOpen;
		selectedId = null;
		timing = undefined;
		$electronEmitter.emit('FlowTimingRequest', timesOpen ? flowId! : null);
	};
	let testing = $state(false);
	const test = () => {
		if (isRunning) return $electronEmitter.emit('FlowTestGo', flowId!, null);
		const f = current();
		if (!f || validateFlow(f).length) return save();
		save();
		testing = true;
		flowTestResult.set(undefined);
		runShow.clear();
		const card = selectedId;
		setTimeout(() => $electronEmitter.emit('FlowTest', f.id, undefined, card), 200);
	};
	const waits = waitingRow();
	let flowId = $derived($page.params.id);
	// Another flow on the same page.
	watch(() => flowId, () => {
		if (timesOpen) $electronEmitter.emit('FlowTimingRequest', null);
		timesOpen = testing = false;
		showRun(undefined);
	});
	// The saved flow changed (saved here, by the AI assistant, an import…): show it — unless there are
	// unsaved edits on the canvas; then offer Reload instead of throwing them away.
	let stored = $derived($isElectron && !$flowDrafts ? undefined : $flows.find((f) => f.id === flowId));
	// Not before Froggi has answered this page: a flow that was just made can be missing in the list from before.
	const listBefore = $flows;
	let gone = $derived(!flow && !stored && $flows !== listBefore);
	let selected = $derived($nodes.find((n) => n.id === selectedId)?.data.node as FlowNode | undefined);
	let triggerCount = $derived($nodes.filter((n) => (n.data.node as FlowNode).kind === 'trigger').length);
	// $nodes / $edges listed so problems follow every edit on the canvas (current() reads them).
	let draft = $derived(flow && $nodes && $edges ? current() : undefined);
	let problems = $derived(draft ? validateFlow(draft) : []);
	let edited = $derived(baseline !== null && !!draft && snap(draft) !== baseline);
	let discardOpen = $state(false);
	let testResult = $derived($flowTestResult?.flowId === flowId ? $flowTestResult : undefined);
	let failures = $derived($flowFailures.filter((f) => f.flowId === flowId));
	/** What went wrong since it was saved. A secret has a line of its own. */
	let failed = $derived(failures.filter((f) => !f.secret && f.at > (stored?.updatedAt ?? '')).slice(0, 3));
	let asked = $derived([...failures, ...(testResult?.results ?? [])].flatMap((r) => r.secret ?? []));

	// Another address, or it was deleted: only edits that aren't saved stay on the canvas. On the way to another page the address has no flow.
	watch(() => [stored, flowId, loadedId] as const, ([found, id, loaded]) => {
		if (!id || (id === loaded && (found || snap(draft) !== baseline))) return;
		if (id !== loaded) nodes.set([]);
		load(found);
		isLeft = false;
		const kept = found && $isElectron ? $flowDrafts?.[id] : undefined;
		if (!found || !kept) return;
		show(kept.flow);
		ai = kept.ai;
		changedElsewhere = kept.base !== snap(found);
		madeFrom = kept.base;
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
	watch(() => [draft, selectedId, ai, baseline] as const, () => {
		clearTimeout(telling);
		telling = setTimeout(() => tell(true), 300);
	});
	watch(() => ai, (now) => marks.set(Object.fromEntries((now?.cards ?? []).map((id) => [id, now!.before.nodes.some((n) => n.id === id) ? 'Changed' : 'New']))));
	watch(() => problems.length, (count) => {
		if (!count) refused = false;
	});
	watch(() => [draft, selectedId, edited, problems] as const, () => {
		if (!draft) return pageAbout.set([]);
		// It goes to an AI: a password typed into the address isn't in it.
		const card = hideFlow({ ...draft, nodes: draft.nodes.filter((n) => n.id === selectedId) }, new TypedSecrets().hide, [], true).nodes[0];
		const words = card && keyWords(describe(card, (id) => $overlays[id]?.title, $names(card.id)), $names(card.id));
		pageAbout.set(workAbout('flow', { id: flowId, name: draft.name, card: card && { id: card.id, words: words! }, isUnsaved: edited, isKept: $isElectron, missing: problems.map((p) => keyWords(p, wholeFlow(draft))) }));
	});
	watch(() => draft, (now) => {
		if (now) nameValues(now);
		// Another flow, or a card was changed: what stands there isn't about it any more. A test that still runs ends with it.
		if (!$run || wayText(now) === shownFor) return;
		if (isRunning) $electronEmitter.emit('FlowTestGo', flowId!, null);
		runShow.drop();
	});
	watch(() => [timesOpen, timing, $nodes.length, ($run && !$run.isOver) || !!shownRun] as const, ([isOpen, now, , isShown]) => {
		const cards = now?.cards ?? {};
		times.set(!isOpen || isShown ? null : Object.fromEntries($nodes.flatMap(({ id, data }) => {
			const stat = cards[id], node = data.node as FlowNode, used = tokensOf(now?.tokens?.[id]), count = (n: number) => n.toLocaleString('en-US');
			return stat ? [[id, `${timeText(averageOf(stat))}${node.kind === 'action' && isWaiting(node.data.type) ? ' waiting' : ''}, ${stat.runs === 1 ? 'once' : `${count(stat.runs)} times`}${used ? `\n${count(used.in)} tokens in, ${count(used.out)} out` : ''}`]] : [];
		})));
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
				{#if edited && $isElectron}
					<span class="note">Unsaved changes</span>
					<button class="btn-quiet" onclick={() => (discardOpen = true)}>Discard</button>
				{/if}
				{#if testing || isRunning}<span class="note" role="status">Testing</span>
				{:else if done}<b class="done" class:bad={done.bad || done.stopped} role="status">{done.stopped ? 'Stopped' : done.bad ? 'Failed' : `Done in ${done.time}`}</b>{/if}
				<FlowSwitch flow={draft ?? flow} set={(on) => flow && (flow.enabled = on)}>Enabled</FlowSwitch>
				{#if $isElectron}<button class="btn" aria-pressed={timesOpen} onclick={showTimes}>Timing</button>{/if}
				<button class="btn test" disabled={testing} onclick={test}>{isRunning ? 'Stop' : 'Test'}</button>
				<button class="btn btn-main" onclick={save}>Save</button>
			{/if}
		
	{/snippet}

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
					{edgeTypes}
					fitView
					minZoom={0.2}
					elevateEdgesOnSelect={false}
					deleteKey={inPanel ? null : 'Backspace'}
					onnodeclick={({ node }) => (selectedId = node.id)}
					onpaneclick={() => (selectedId = null)}
				>
					<Background />
					<Controls />
					<FitOnLoad bind:this={view} nodes={$nodes} />
				</SvelteFlow>
				<!-- Over the canvas: nothing beside it moves while somebody types. -->
				<div class="says">
					{#if refused && problems.length}
						<div class="frame row not-saved" role="status">
							<span class="dot dot-warning"></span>
							<span class="grow"><b>Not saved yet</b><span class="lines">{#each problems as problem}<span>{@html keyHtml(problem, wholeFlow(draft))}</span>{/each}</span></span>
						</div>
					{/if}
					{#if ai}
						<div class="frame row">
							<span class="grow"><b>{aiChangeWords(ai)}</b></span>
							<button class="btn" onclick={undoAi}>Undo</button>
						</div>
					{/if}
					{#if changedElsewhere && stored}
						<div class="frame row flex-wrap" class:row-waits={$waits}>
							{#if !$waits}<span class="dot dot-warning"></span>{/if}
							<span class="grow" style="min-width: 14rem">Another window saved this flow meanwhile.</span>
							<button class="btn" class:btn-main={$waits} onclick={() => load(stored)}>Load that one</button>
							<button class="btn" class:btn-main={$waits} onclick={() => (changedElsewhere = false)}>Keep mine</button>
						</div>
					{/if}
				</div>
			</div>
			<aside onpointerdown={() => (inPanel = true)} onfocusin={() => (inPanel = true)}>
				<div class="add">
					<button class="btn" onclick={() => addNode('trigger')}>+ When</button>
					<button class="btn" onclick={() => addNode('condition')}>+ And</button>
					<button class="btn" onclick={() => addNode('action')}>+ Then</button>
					<button class="btn" onclick={() => addNode('note')}>+ Note</button>
				</div>
				{#if selected && selectedId && $run?.cards[selectedId]}<CardRun node={selected} now={$run.cards[selectedId]} names={$names(selectedId)} />{/if}
				{#if timesOpen && (!selectedId || shownRun)}
					<FlowTimes {timing} shown={shownRun?.run} onshow={(recorded) => showRun(shownRun?.run === recorded.run ? undefined : recorded)} onrecord={(isOn) => $electronEmitter.emit('FlowRecord', flowId!, isOn)} />
				{:else if selected && selectedId && draft}
					<!-- A card the AI changed is another one. -->
					{#key selected}
						<FlowNodeConfig
							node={selected}
							names={$names(selectedId)}
							available={keysBefore(draft, selectedId)}
							groups={valuesByCard(draft, selectedId)}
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
				{#if problems.length && !refused}
					<div class="lines">
						{#each problems as problem}<p class="line"><span class="dot dot-warning"></span><span>{@html keyHtml(problem, wholeFlow(draft))}</span></p>{/each}
					</div>
				{/if}
				{#if failed.length}
					<div class="lines">
						{#each failed as f}
							<p class="line result"><span class="dot dot-danger"></span><span><b>{cardName('action', { type: f.action })} failed</b> {@html keyHtml(f.message, wholeFlow(draft))}</span></p>
						{/each}
					</div>
				{/if}
				{#if draft}<div class="lines"><SecretLines requests={webRequests(draft)} {before} {asked} /></div>{/if}
				{#if testResult && !$isElectron}
					<div class="lines">
						<p class="heading">Test result</p>
						{#each testResult.results as r}
							<p class="line result"><span class="dot {r.ok ? 'dot-ok' : 'dot-danger'}"></span><span><b>{cardName('action', { type: r.action })}{r.ok ? '' : ' failed'}</b> {@html keyHtml(r.detail, wholeFlow(draft))}</span></p>
						{:else}
							<p class="note">{testResult.stopped ? `Stopped: ${testResult.stopped}` : 'Nothing ran.'}</p>
						{/each}
					</div>
				{/if}
			</aside>
		</div>
	{/if}
</Page>

<ValueHint namesOf={(card) => (card ? $names(card) : wholeFlow(draft))} selected={selectedId} onlit={(cards) => lit.set(cards)} />
<ConfirmModal bind:open={discardOpen} yes="Discard" onconfirm={() => load(stored)}>Discard your unsaved changes to "{stored?.name}"?</ConfirmModal>
<ConfirmModal bind:open={asksToLeave} onconfirm={leave}>Leave without saving "{flow?.name}"?</ConfirmModal>

<style>
	.editor { display: grid; grid-template-columns: minmax(0, 1fr) 19rem; flex: 1; min-height: 0; overflow: hidden; }
	.editor.narrow { grid-template: minmax(0, 1.2fr) minmax(0, 1fr) / minmax(0, 1fr); }
	.canvas {
		position: relative;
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
	.done { color: var(--success-ink); font-size: 0.8125rem; }
	.done.bad { color: var(--danger-ink); }
	.btn[aria-pressed='true'] { background: var(--secondary-color); color: var(--primary-color); }
	.test { min-width: 4rem; }
	.says { position: absolute; inset: 0.75rem 0.75rem auto; z-index: 5; display: grid; gap: 0.5rem; }
	.says .frame { background: var(--primary-color); }
	.not-saved { align-items: baseline; }
	.not-saved .lines { gap: 0; }
</style>
