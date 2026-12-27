<script lang="ts">
	import { onMount } from 'svelte';
	import { FolderOpen, Star } from 'lucide-svelte';
	import Page from '$lib/components/Page.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import HighlightPlayer from '$lib/components/highlights/HighlightPlayer.svelte';
	import { HIGHLIGHTS_FLOW } from '$lib/content/highlightsFlow';
	import { MODAL_CLOSE_MS } from '$lib/models/const';
	import { characterNameByExternalId } from '$lib/models/constants/ids';
	import type { LibraryHighlight, LibraryPage } from '$lib/models/types/highlight';
	import type { Flow } from '$lib/models/types/flow';
	import { validateFlow } from '$lib/utils/flowEngine';
	import { currentPlayer, electronEmitter, flows, isElectron, localEmitter } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	/** Every highlight the "Save highlight" cards kept. Froggi looks them up: there can be thousands. */
	const NOTHING = { starred: false, kos: false, mine: false, character: '', against: '', stage: '', day: '' };
	const MORE = 50;
	let best = $state(false);
	let filter = $state({ ...NOTHING });
	let limit = $state(MORE);
	/** null = Froggi can't open the file they are in. */
	let found: LibraryPage | null | undefined = $state.raw();
	let open: LibraryHighlight | undefined = $state.raw();
	let confirmOpen = $state(false);

	const ask = () => void $electronEmitter.emit('HighlightsRequest', { ...$state.snapshot(filter), best, limit });
	const show = (page: LibraryPage | null) => {
		found = page;
		if (open && page) open = page.rows.find((h) => h.id === open!.id) ?? open;
	};
	onMount(() => {
		const emitter = $localEmitter;
		emitter.on('Highlights', show);
		emitter.on('HighlightsChanged', ask);
		$electronEmitter.emit('FlowsRequest');
		const again = setInterval(() => found === undefined && ask(), 2000); // the first question can go out before the connection is up
		return () => {
			emitter.off('Highlights', show);
			emitter.off('HighlightsChanged', ask);
			clearInterval(again);
		};
	});
	watch(() => JSON.stringify([filter, best, limit]), ask);
	watch(() => JSON.stringify([filter, best]), () => { limit = MORE; });

	let isFiltered = $derived(JSON.stringify(filter) !== JSON.stringify(NOTHING));
	const PICKS = [['character', 'Any character'], ['against', 'Against anyone'], ['stage', 'Any stage'], ['day', 'Any day']] as const;
	let toggles = $derived([['starred', 'Starred'], ['kos', 'KOs'], ...($currentPlayer?.connectCode ? [['mine', 'Mine']] : [])] as ['starred' | 'kos' | 'mine', string][]);

	const dayOf = (at: string) => new Date(at).toDateString();
	/** "Today", "Sunday 25 October", in a line with more beside it "25 Oct". */
	const dayName = (at: string, short = false) => {
		const date = new Date(at), today = new Date(), ago = Math.round((new Date(today.toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 86_400_000);
		return ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : date.toLocaleDateString([], { ...(!short && { weekday: 'long' }), day: 'numeric', month: short ? 'short' : 'long', ...(date.getFullYear() !== today.getFullYear() && { year: 'numeric' }) });
	};
	const time = (at: string) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	/** By day, and the best in one list. */
	let groups = $derived.by(() => {
		const all: { name: string; rows: LibraryHighlight[] }[] = [];
		for (const h of found?.rows ?? []) {
			if (all.length && (best || dayOf(all.at(-1)!.rows[0].at) === dayOf(h.at))) all.at(-1)!.rows.push(h);
			else all.push({ name: best ? '' : dayName(h.at), rows: [h] });
		}
		return all;
	});
	const did = (h: LibraryHighlight) => [h.hits && `${h.hits} hit${h.hits === 1 ? '' : 's'}`, h.damage && `${Math.round(h.damage)}%`].filter(Boolean).join(', ');

	const star = (h: LibraryHighlight) => {
		$electronEmitter.emit('HighlightStar', h.id, !h.starred);
		if (open?.id === h.id) open = { ...h, starred: Number(!h.starred) };
	};
	const remove = () => {
		const id = open!.id;
		open = undefined;
		setTimeout(() => $electronEmitter.emit('HighlightRemove', id), MODAL_CLOSE_MS);
	};

	// Nothing here yet: what is missing is a flow with the card, on. The person's own Highlights flow can be from before there was one.
	const saves = (flow?: Flow) => !!flow?.nodes.some((n) => n.data.type === 'saveHighlight');
	let mine = $derived($flows.find((f) => f.id === HIGHLIGHTS_FLOW.id));
	let isOn = $derived($flows.some((f) => f.enabled && saves(f)));
	const turnOn = () => {
		const before = mine && !saves(mine) && { ...mine, id: `flow-${Date.now().toString(36)}`, name: `${mine.name} (before)`, enabled: false };
		if (before) $electronEmitter.emit('FlowSave', before);
		if (before && validateFlow(before).length) return; // no copy, and Froggi says why: then theirs stays where it is
		$electronEmitter.emit('FlowSave', { ...(saves(mine) ? mine! : HIGHLIGHTS_FLOW), enabled: true });
	};
</script>

{#snippet face(character: string | null)}
	{@const id = characterNameByExternalId.indexOf(character as never)}
	{#if id >= 0}<img src="/image/characters/{id}/0/stock.png" alt={character} title={character} />{/if}
{/snippet}
{#snippet who(h: LibraryHighlight)}
	<span class="who">{@render face(h.character)}<b>{h.playerName}</b><span class="note">on</span>{@render face(h.victimCharacter)}<span>{h.victimName}</span></span>
{/snippet}
{#snippet starOf(h: LibraryHighlight)}
	<button class="btn-quiet star" aria-pressed={!!h.starred} aria-label="Star" title="Star" onclick={() => star(h)}><Star size={18} fill={h.starred ? 'currentColor' : 'none'} /></button>
{/snippet}

<Page>
	{#if found?.all}
		<div class="filters">
			<div class="choices">
				<button class="choice" aria-pressed={!best} onclick={() => (best = false)}>Newest</button>
				<button class="choice" aria-pressed={best} onclick={() => (best = true)}>Best</button>
			</div>
			<div class="choices">
				{#each toggles as [key, label] (key)}
					<button class="choice" aria-pressed={filter[key]} onclick={() => (filter[key] = !filter[key])}>{label}</button>
				{/each}
			</div>
		</div>
		<div class="picks">
			{#each PICKS as [key, any] (key)}
				<select class="field" aria-label={any} bind:value={filter[key]}>
					<option value="">{any}</option>
					{#each found.choices[key] as choice (choice)}<option value={choice}>{key === 'day' ? dayName(`${choice}T12:00`) : key === 'against' ? `Against ${choice}` : choice}</option>{/each}
				</select>
			{/each}
		</div>
		{#each groups as { name, rows } (rows[0].id)}
			{#if name}<h2 class="heading">{name}</h2>{/if}
			<div class="frame">
				{#each rows as h (h.id)}
					<div class="row">
						<button class="open" onclick={() => (open = h)}>
							{@render who(h)}
							<span class="note">{[best && dayName(h.at, true), time(h.at), h.stage, did(h)].filter(Boolean).join(', ')}</span>
						</button>
						{#if h.didKill}<span class="tag">KO</span>{/if}
						{#if h.score !== null}<span class="points"><b>{Math.round(h.score)}</b><span class="note">{Math.round(h.score) === 1 ? 'point' : 'points'}</span></span>{/if}
						{@render starOf(h)}
					</div>
				{/each}
			</div>
		{:else}
			<div class="frame row"><span class="grow">No highlights like that</span><button class="btn" onclick={() => (filter = { ...NOTHING })}>Show all</button></div>
		{/each}
		<p class="count note">
			{isFiltered ? `${found.total.toLocaleString()} of ${found.all.toLocaleString()}` : found.all.toLocaleString()} highlight{found.all === 1 ? '' : 's'}
			{#if found.total > found.rows.length && limit < 1000}<button class="btn" onclick={() => (limit += MORE)}>Show more</button>{/if}
		</p>
	{:else if found}
		<div class="frame row">
			{#if isOn}
				<span class="grow">Play a game: its best moments come here</span>
			{:else if mine && !saves(mine)}
				<span class="grow">The new Highlights flow keeps every highlight here. Yours stays as a copy.</span>
				<button class="btn btn-main" onclick={turnOn}>Use the new one</button>
			{:else}
				<span class="grow">Turn on the Highlights flow to keep your best moments here</span>
				<button class="btn btn-main" onclick={turnOn}>Turn on</button>
			{/if}
		</div>
	{:else if found === null}
		<div class="frame row"><span class="grow">Froggi can't open the file with your highlights. Restart Froggi and try again.</span></div>
	{/if}
</Page>

<Modal open={!!open} onclose={() => (open = undefined)}>
	{#if open}
		<div class="dialog" style="width: min(92vw, 40rem);">
			<div class="dialog-title">{@render who(open)}</div>
			{#key open.id}<HighlightPlayer highlight={open} />{/key}
			<div>
				<p>{[`${dayName(open.at, true)} ${time(open.at)}`, open.stage, open.didKill ? 'KO' : '', did(open), open.score !== null && `${Math.round(open.score)} ${Math.round(open.score) === 1 ? 'point' : 'points'}`].filter(Boolean).join(', ')}</p>
				{#if open.moves}<p class="note">{open.moves}</p>{/if}
			</div>
			<div class="dialog-actions">
				<button class="btn mr-auto" onclick={() => (confirmOpen = true)}>Remove</button>
				{#if $isElectron && open.file}<button class="btn" onclick={() => $electronEmitter.emit('HighlightShowFile', open!.file!)}><FolderOpen size={16} />Show in folder</button>{/if}
				<button class="btn" aria-pressed={!!open.starred} onclick={() => star(open!)}><Star size={16} fill={open.starred ? 'currentColor' : 'none'} />{open.starred ? 'Starred' : 'Star'}</button>
			</div>
		</div>
		<ConfirmModal bind:open={confirmOpen} yes="Remove" onconfirm={remove}>Remove this highlight from your list?</ConfirmModal>
	{/if}
</Modal>

<style>
	.filters { display: flex; flex-wrap: wrap; gap: 0.5rem 0.75rem; }
	.picks { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem; margin: 0.5rem 0 1rem; }
	.picks select { min-width: 0; }
	@media (max-width: 640px) { .picks { grid-template-columns: 1fr 1fr; } }
	.open { display: flex; flex: 1; flex-direction: column; align-items: flex-start; min-width: 0; min-height: 2.75rem; justify-content: center; text-align: left; }
	.who { display: flex; flex-wrap: wrap; align-items: center; gap: 0 0.375rem; overflow-wrap: anywhere; }
	.who img { width: 1.5rem; height: 1.5rem; }
	.points { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.2; font-variant-numeric: tabular-nums; }
	.star { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; margin: -0.5rem -0.75rem -0.5rem -0.5rem; }
	.star[aria-pressed='true'] { color: var(--secondary-color); }
	.count { display: flex; align-items: center; justify-content: space-between; min-height: 2rem; margin-top: 0.75rem; }
</style>
