<script lang="ts">
	import { mapValues } from 'lodash';
	import Modal from '$lib/components/modal/Modal.svelte';
	import StateTree from './StateTree.svelte';
	import { fromClass, treeKey, valueTree, type KeyNames } from './keyText';
	import { electronEmitter, flowGameState, sharedValues } from '$lib/utils/store.svelte';
	import { SAMPLE_TOKENS, type valuesByCard } from '$lib/utils/flowEngine';
	import { triggerSchema } from '$lib/utils/flowKeys';
	import { MY_STATS_FROM, READY_MADE, readyMade, stateValues, triggerValues, type ValueGroup, type ValueRow } from '$lib/utils/flowLabels';
	import { SAMPLE_GAME_STATE } from '$lib/utils/flowState';
	import { isShared } from '$lib/utils/sharedValues';
	import { watch } from '$lib/utils/watch.svelte';

	// "Insert a value": what each card before this one hands on, what all flows share, then the game as it is now (examples when there is none).
	interface Props {
		open: boolean;
		names: KeyNames;
		/** What the cards before it hand on. */
		cards?: ReturnType<typeof valuesByCard>;
		/** A whole structure makes sense here: "Insert all". */
		whole?: boolean;
		/** The group of the game that is open at the start. */
		start?: string;
		/** A text on an overlay: only what all flows share. */
		sharedOnly?: boolean;
		onpick: (key: string) => void;
		onclose?: () => void;
	}

	let {
		open = $bindable(),
		names,
		cards = [],
		whole = false,
		start = '',
		sharedOnly = false,
		onpick,
		onclose
	}: Props = $props();

	let filter = $state('');
	const begin = () => {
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
	/** Also one that a card before saves for the first time. */
	let yours = $derived([...new Set([...Object.keys($sharedValues.own).map((name) => `shared.${name}`), ...cards.flatMap(({ keys }) => keys.filter(isShared))])]);
	let ready = $derived(readyMade($sharedValues.me));
	const rowOf = (key: string): ValueRow => ({ key, name: names.label(key), label: names.label(key), about: names.about(key), value: names.about(key) });
	let sections = $derived([
		...(open ? cards : []).map(({ card, keys }) => {
			const tree = treeKey(card), rest = keys.filter((key) => !isShared(key)), from = names.from?.(keys[0])?.find((f) => f.card === card.id);
			return {
				id: card.id, from: from && fromClass(from), title: from?.text ?? '', note: '',
				...(tree ? valueTree(rest, tree, names) : card.kind === 'trigger' ? triggerValues(triggerSchema(card.data.type, SAMPLE_TOKENS)) : { rows: rest.map(rowOf), groups: [] }),
			};
		}),
		{ id: 'yours', from: 'from-always', title: 'My values', note: '', rows: yours.map((key): ValueRow => ({ key, name: names.label(key), label: names.label(key), value: $sharedValues.own[key.slice(7)] ?? null })), groups: [] },
		{ id: 'me', from: 'from-always', title: READY_MADE, note: MY_STATS_FROM, key: ready.key, rows: ready.rows, groups: [] },
	].filter((s) => s.rows.length || s.groups.length)); // the clock has none

	const flat = (groups: ValueGroup[], path = ''): (ValueRow & { path: string })[] =>
		groups.flatMap((g) => [...g.rows.map((r) => ({ ...r, name: r.label, path: `${path} ${g.name}` })), ...flat(g.groups, `${path} ${g.name}`)]);
	let words = $derived(filter.toLowerCase().split(/\s+/).filter(Boolean));
	/** Every word is in the name, the group, the meaning or the key. The When cards' own values first; a value once. */
	let matches = $derived(words.length
		? [...new Map(flat([...sections.map((s) => ({ name: s.title, hint: '', rows: s.rows, groups: s.groups })), ...now]).reverse().map((r) => [r.key, r])).values()]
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

	const atStart = (node: HTMLElement, yes: boolean) => void (yes && node.scrollIntoView({ block: 'start' }));

	watch(() => open, () => { if (open) begin(); });
</script>

{#snippet title({ title, from, key }: { title: string; from?: string; key?: string })}
	<div class="heading top" use:atStart={title === 'The game now' && !!start}>
		{#if from}<span class="from {from}"></span>{/if}<span class="grow">{title}</span>
		{#if whole && key}<button class="btn-quiet all" data-value={key} onclick={() => pick(key)}>Insert all</button>{/if}
	</div>
{/snippet}

<Modal {open} onclose={close}>
	<div class="dialog" style="width: min(90vw, 26rem)">
		<p class="dialog-title">Insert a value</p>
		<input class="field" placeholder="Search" bind:value={filter} />
		<div class="list">
			{#if words.length}
				<StateTree rows={matches} onpick={pick} />
				{#if !matches.length}<p class="note">Nothing matches.</p>{/if}
			{:else}
				{#each sections as section (section.id)}
					{@render title(section)}
					{#if section.note}<p class="note">{section.note}</p>{/if}
					<StateTree rows={section.rows} groups={section.groups} {whole} onpick={pick} />
				{/each}
				{#if !sharedOnly}
					{@render title({ title: 'The game now', from: 'from-always', key: 'state' })}
					{#if !live}<p class="note">No game yet, so these are example values.</p>{/if}
					<StateTree groups={now} {whole} {start} onpick={pick} />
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
	.top { display: flex; align-items: center; gap: 0.5rem; }
	.all { padding-right: 0.5rem; text-decoration: underline; text-underline-offset: 0.2em; }
</style>
