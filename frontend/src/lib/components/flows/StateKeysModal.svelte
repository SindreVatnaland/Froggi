<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import StateTree from './StateTree.svelte';
	import { TRIGGERS } from './flowOptions';
	import type { KeyNames } from './keyText';
	import { electronEmitter, flowGameState } from '$lib/utils/store.svelte';
	import { SAMPLE_TOKENS } from '$lib/utils/flowEngine';
	import { triggerSchema } from '$lib/utils/flowKeys';
	import { stateValues, triggerValues, type ValueGroup, type ValueRow } from '$lib/utils/flowLabels';
	import { SAMPLE_GAME_STATE } from '$lib/utils/flowState';
	import type { FlowTrigger } from '$lib/models/types/flow';

	// "Insert a value": what the cards before this one hand on, then the game as it is now (examples when there is none).
	export let open: boolean;
	export let names: KeyNames;
	/** The When cards that lead to the card. */
	export let triggers: FlowTrigger['type'][] = [];
	/** What the other cards before it made. */
	export let own: string[] = [];
	const dispatch = createEventDispatcher<{ pick: string; close: void }>();

	let filter = '';
	/** A function: with `filter = ''` in the statement itself, everything typed there would run it again. */
	const start = () => {
		$electronEmitter.emit('FlowStateRequest');
		filter = '';
	};
	$: if (open) start();
	// Before the first game there are players too, with nothing filled in.
	$: live = Object.values($flowGameState?.players ?? {}).some((p) => p.character);
	// Public addresses stay hidden here, like everywhere else. A flow still gets the real one.
	const hideLinks = (st: typeof SAMPLE_GAME_STATE | undefined) =>
		st && { ...st, links: { tailscale: st.links?.tailscale ? 'hidden' : null, ngrok: st.links?.ngrok ? 'hidden' : null } };
	$: now = open ? stateValues(hideLinks(live ? $flowGameState : SAMPLE_GAME_STATE)) : [];
	$: before = [
		...(own.length ? [{ title: 'From the cards before', rows: own.map((key) => ({ key, name: names.label(key), label: names.label(key), about: names.about(key), value: names.about(key) })), groups: [] }] : []),
		...(open ? triggers : []).map((t) => ({ title: `When ${TRIGGERS.find((x) => x.type === t)?.when ?? t}`, ...triggerValues(triggerSchema(t, SAMPLE_TOKENS).filter((r) => !own.includes(r.key))) })),
	];

	const flat = (groups: ValueGroup[], path = ''): (ValueRow & { path: string })[] =>
		groups.flatMap((g) => [...g.rows.map((r) => ({ ...r, name: r.label, path: `${path} ${g.name}` })), ...flat(g.groups, `${path} ${g.name}`)]);
	$: words = filter.toLowerCase().split(/\s+/).filter(Boolean);
	/** Every word is in the name, the group, the meaning or the key. The When cards' own values first; a value once. */
	$: matches = words.length
		? [...new Map(flat([...before.map((s) => ({ name: s.title, hint: '', rows: s.rows, groups: s.groups })), ...now]).reverse().map((r) => [r.key, r])).values()]
				.reverse()
				.filter((r) => words.every((w) => `${r.name} ${r.path} ${r.about ?? ''} ${r.key}`.toLowerCase().includes(w)))
				.slice(0, 80)
		: [];

	const pick = (e: CustomEvent<string>) => {
		if (!open) return; // the second half of a double click, while the window fades out
		open = false;
		dispatch('pick', e.detail);
	};
	const close = () => {
		open = false;
		dispatch('close');
	};
</script>

<Modal bind:open on:close={close}>
	<div class="dialog" style="width: min(90vw, 26rem)">
		<p class="dialog-title">Insert a value</p>
		<input class="field" placeholder="Search" bind:value={filter} />
		<div class="list">
			{#if words.length}
				<StateTree rows={matches} on:pick={pick} />
				{#if !matches.length}<p class="note">Nothing matches.</p>{/if}
			{:else}
				{#each before as section (section.title)}
					<p class="heading">{section.title}</p>
					<StateTree rows={section.rows} groups={section.groups} on:pick={pick} />
				{/each}
				<p class="heading">The game now</p>
				{#if !live}<p class="note">No game yet, so these are example values.</p>{/if}
				<StateTree groups={now} on:pick={pick} />
			{/if}
		</div>
		<div class="dialog-actions">
			<button class="btn" on:click={close}>Cancel</button>
		</div>
	</div>
</Modal>

<style>
	.list { height: 55vh; overflow-y: auto; }
</style>
