<script lang="ts">
	import { mapValues } from 'lodash';
	import Modal from '$lib/components/modal/Modal.svelte';
	import StateTree from './StateTree.svelte';
	import { TRIGGERS } from './flowOptions';
	import type { KeyNames } from './keyText';
	import { electronEmitter, flowGameState, sharedValues } from '$lib/utils/store.svelte';
	import { SAMPLE_TOKENS } from '$lib/utils/flowEngine';
	import { triggerSchema } from '$lib/utils/flowKeys';
	import { READY_MADE, readyMade, stateValues, triggerValues, type ValueGroup, type ValueRow } from '$lib/utils/flowLabels';
	import { SAMPLE_GAME_STATE } from '$lib/utils/flowState';
	import { isShared } from '$lib/utils/sharedValues';
	import type { FlowTrigger } from '$lib/models/types/flow';
	import { watch } from '$lib/utils/watch.svelte';

	// "Insert a value": what the cards before this one hand on, what all flows share, then the game as it is now (examples when there is none).
	interface Props {
		open: boolean;
		names: KeyNames;
		/** The When cards that lead to the card. */
		triggers?: FlowTrigger['type'][];
		/** What the other cards before it made. */
		own?: string[];
		/** A text on an overlay: only what all flows share. */
		sharedOnly?: boolean;
		onpick: (key: string) => void;
		onclose?: () => void;
	}

	let {
		open = $bindable(),
		names,
		triggers = [],
		own = [],
		sharedOnly = false,
		onpick,
		onclose
	}: Props = $props();

	let filter = $state('');
	const start = () => {
		$electronEmitter.emit('FlowStateRequest');
		filter = '';
	};
	// Before the first game there are players too, with nothing filled in.
	let live = $derived(Object.values($flowGameState?.players ?? {}).some((p) => p.character));
	// Public addresses stay hidden here, like everywhere else. A flow still gets the real one.
	const hideLinks = (st: typeof SAMPLE_GAME_STATE | undefined) =>
		st && { ...st, links: mapValues(st.links, (link) => (link ? 'hidden' : null)) };
	// The date and the time are real also before the first game.
	let shown = $derived(live ? $flowGameState : { ...SAMPLE_GAME_STATE, time: $flowGameState?.time ?? SAMPLE_GAME_STATE.time });
	let now = $derived(open && !sharedOnly ? stateValues(hideLinks(shown)).filter((g) => g.name !== READY_MADE) : []);
	let made = $derived(own.filter((key) => !isShared(key)));
	/** Also one that a card before saves for the first time. */
	let yours = $derived([...new Set([...Object.keys($sharedValues.own).map((name) => `shared.${name}`), ...own.filter(isShared)])]);
	let ready = $derived(readyMade($sharedValues.me));
	// What a web request answered folds out: it can be a lot.
	let answers = $derived(made.filter((key) => /^\w+\.statusCode$/.test(key)).map((key) => key.split('.')[0]));
	const rowOf = (key: string) => ({ key, name: names.label(key), label: names.label(key), about: names.about(key), value: names.about(key) });
	let before = $derived([
		...(made.length ? [{
			title: 'From the cards before',
			rows: made.filter((key) => !answers.includes(key.split('.')[0])).map(rowOf),
			groups: answers.map((name) => ({ name, hint: 'The answer', rows: made.filter((key) => key.split('.')[0] === name).map((key) => ({ ...rowOf(key), name: names.label(key).replace(new RegExp(`^${name}: `), '') })), groups: [] })),
		}] : []),
		...(open ? triggers : []).map((t) => ({ title: `When ${TRIGGERS.find((x) => x.type === t)?.when ?? t}`, ...triggerValues(triggerSchema(t, SAMPLE_TOKENS).filter((r) => !own.includes(r.key))) })),
		{ title: 'Values', rows: [...yours.map((key) => ({ key, name: names.label(key), label: names.label(key), value: $sharedValues.own[key.slice(7)] ?? null })), ...(sharedOnly ? ready.rows : [])], groups: sharedOnly ? [] : [ready] },
	].filter((s) => s.rows.length || s.groups.length)); // the clock has none

	const flat = (groups: ValueGroup[], path = ''): (ValueRow & { path: string })[] =>
		groups.flatMap((g) => [...g.rows.map((r) => ({ ...r, name: r.label, path: `${path} ${g.name}` })), ...flat(g.groups, `${path} ${g.name}`)]);
	let words = $derived(filter.toLowerCase().split(/\s+/).filter(Boolean));
	/** Every word is in the name, the group, the meaning or the key. The When cards' own values first; a value once. */
	let matches = $derived(words.length
		? [...new Map(flat([...before.map((s) => ({ name: s.title, hint: '', rows: s.rows, groups: s.groups })), ...now]).reverse().map((r) => [r.key, r])).values()]
				.reverse()
				.filter((r) => words.every((w) => `${r.name} ${r.path} ${r.about ?? ''} ${r.key}`.toLowerCase().includes(w)))
				.slice(0, 80)
		: []);

	const pick = (key: string) => {
		if (!open) return; // the second half of a double click, while the window fades out
		open = false;
		onpick(key);
	};
	const close = () => {
		open = false;
		onclose?.();
	};

	watch(() => open, () => { if (open) start(); });
</script>

<Modal {open} onclose={close}>
	<div class="dialog" style="width: min(90vw, 26rem)">
		<p class="dialog-title">Insert a value</p>
		<input class="field" placeholder="Search" bind:value={filter} />
		<div class="list">
			{#if words.length}
				<StateTree rows={matches} onpick={pick} />
				{#if !matches.length}<p class="note">Nothing matches.</p>{/if}
			{:else}
				{#each before as section (section.title)}
					<p class="heading">{section.title}</p>
					<StateTree rows={section.rows} groups={section.groups} onpick={pick} />
				{/each}
				{#if !sharedOnly}
					<p class="heading">The game now</p>
					{#if !live}<p class="note">No game yet, so these are example values.</p>{/if}
					<StateTree groups={now} onpick={pick} />
				{/if}
			{/if}
		</div>
		<div class="dialog-actions">
			<button class="btn" onclick={close}>Cancel</button>
		</div>
	</div>
</Modal>

<style>
	.list { height: 55vh; overflow-y: auto; }
</style>
