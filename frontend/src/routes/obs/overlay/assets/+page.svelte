<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import Page from '$lib/components/Page.svelte';
	import BackButton from '$lib/components/navigation/BackButton.svelte';
	import { page } from '$lib/utils/pageStore';
	import { goto } from '$app/navigation';
	import { assetPacks, chatStatus, electronEmitter, isElectron, urls } from '$lib/utils/store.svelte';
	import { allPacks, asSuggested, BUILTIN_ASSET_PACKS, DEFAULT_ASSET_PACK_ID, framedSkin, resolvePack, resolvePackImage, type AssetPack } from '$lib/models/types/assetPack';
	import { MELEE_CHARACTER_SKINS, skinColor } from '$lib/models/constants/meleeCharacterSkins';
	import { X } from 'lucide-svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import CloseUpDialog from '$lib/components/CloseUpDialog.svelte';
	import PackImage from '$lib/components/PackImage.svelte';
	import ChatIcon from '$lib/components/chat/ChatIcon.svelte';
	import { askChat } from '$lib/components/chat/ChatPanel.svelte';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { watch } from '$lib/utils/watch.svelte';

	// Character asset packs: one image per Melee character per skin, used by the "Player N / Current
	// Player Character" overlay elements. Built-in packs are read-only (duplicate to customise).
	let packs = $derived(allPacks($assetPacks));
	let selectedId = $derived($page.url.searchParams.get('pack'));
	let selected = $derived(packs.find((p) => p.id === selectedId));
	let resourceBase = $derived(($isElectron ? $urls?.localResource : $urls?.externalResource) ?? '');

	const TOTAL_SLOTS = MELEE_CHARACTER_SKINS.reduce((n, c) => n + c.skins.length, 0);
	const filled = (pack: AssetPack) =>
		pack.builtIn ? TOTAL_SLOTS : Object.values(pack.slots ?? {}).reduce((n, skins) => n + Object.keys(skins).length, 0);

	// Slot files keep their name when replaced — bust the cache whenever the pack list changes.
	let version = $state(0);
	const slotSrc = (pack: AssetPack, characterId: number, skinId: number) => {
		const src = resolvePackImage(packs, pack.id, characterId, skinId, resourceBase);
		return src.startsWith('/image/') ? src : `${src}?v=${version}`;
	};
	const hasSlot = (pack: AssetPack, characterId: number, skinId: number) => pack.builtIn || !!pack.slots?.[characterId]?.[skinId];
	// The original costume (built-in art of this exact skin) — shown on hover over an empty slot.
	const originalSrc = (pack: AssetPack, characterId: number, skinId: number) =>
		resolvePackImage([], pack.builtIn ? pack.id : pack.fallback, characterId, skinId);

	/** "Duplicate" opens the copy: there everything can be changed. */
	let before: string[] | undefined;
	const duplicate = () => {
		before = packs.map((p) => p.id);
		if (selected) $electronEmitter.emit('AssetPackDuplicate', selected.id);
	};
	const openCopy = (now: AssetPack[]) => {
		const copy = before && now.find((p) => !before?.includes(p.id));
		if (!copy) return;
		before = undefined;
		goto(`/obs/overlay/assets?pack=${copy.id}`);
	};

	/** The character whose close-up is open, and the packs it starts from: as they are, or as the AI suggests. */
	let framing: { characterId: number; packs: AssetPack[] } | undefined = $state();
	let framed = $derived(framing?.packs.find((p) => p.id === selectedId));

	// The person's AI can suggest close-ups. They stand beside what is there now until the person says yes or no.
	const askStatus = () => $chatStatus?.setup !== 'ready' && $electronEmitter.emit('ChatRequest');
	let aiReady = $derived($isElectron && $chatStatus?.setup === 'ready');
	let asked = $derived(packs.map(asSuggested));
	let suggested = $derived($isElectron ? MELEE_CHARACTER_SKINS.filter((c) => selected?.suggested?.[c.id]) : []);
	const waits = waitingRow();
	const answer = (yes: boolean, characterId?: number) => selected && $electronEmitter.emit('AssetPackSuggested', selected.id, yes, characterId);

	let newTitle = $state('');
	const createPack = () => {
		$electronEmitter.emit('AssetPackCreate', newTitle.trim() || 'My character pack');
		newTitle = '';
	};

	let editingTitle = $state('');
	const fill = (pack: AssetPack | undefined) => (editingTitle = pack?.title ?? '');
	const saveTitle = () => {
		if (selected && editingTitle.trim() && editingTitle.trim() !== selected.title) $electronEmitter.emit('AssetPackUpdate', selected.id, editingTitle.trim());
	};

	let confirmDeleteOpen = $state(false);
	const deletePack = () => {
		if (!selected) return;
		const id = selected.id;
		goto('/obs/overlay/assets');
		$electronEmitter.emit('AssetPackDelete', id);
	};

	watch(() => $assetPacks, () => {
		version = Date.now();
	});
	watch(() => packs, openCopy);
	watch(() => $isElectron, (app) => {
		if (app) askStatus();
	});
	watch(() => (suggested.length ? 1 : 0), waits.set);
	watch(() => selected, (pack) => void fill(pack));
</script>

<Page
	wide
	title={selected?.title ?? 'Asset packs'}
	lead={selected
		? selected.builtIn ? 'Comes with Froggi. Duplicate it to change it.' : ''
		: ''}
>
	{#snippet back()}
	
			{#if selected}<BackButton href="/obs/overlay/assets" label="Asset packs" />{:else}<BackButton />{/if}
		
	{/snippet}
	{#snippet actions()}
	
			{#if $isElectron && !selected}
				<button class="btn" onclick={() => $electronEmitter.emit('AssetPackImport')}>Import .froggi</button>
			{:else if $isElectron && selected}
				{#if !selected.builtIn}
					<button class="btn" onclick={() => (confirmDeleteOpen = true)}>Delete</button>
					<button class="btn" onclick={() => selected && $electronEmitter.emit('AssetPackExport', selected.id)}>Export .froggi</button>
					<button class="btn" onclick={() => selected && $electronEmitter.emit('AssetPackImportFolder', selected.id)}>Import folder</button>
				{/if}
				<button class="btn" class:btn-main={selected.builtIn} onclick={duplicate}>Duplicate</button>
			{/if}
		
	{/snippet}

		{#if !selected}
			{#if $isElectron}
				<form class="new" onsubmit={prevent(createPack)}>
					<input class="field" placeholder="Name of a new pack" bind:value={newTitle} />
					<button class="btn btn-main">New pack</button>
				</form>
			{/if}
			<div class="gallery">
				{#each packs as pack (pack.id)}
					<a class="frame pack" href={`/obs/overlay/assets?pack=${pack.id}`}>
						<div class="pack-thumbs">
							{#each [2, 20, 9, 15, 0] as charId}
								<img src={slotSrc(pack, charId, 0)} alt="" />
							{/each}
						</div>
						<b>{pack.title}</b>
						<p class="note">{pack.builtIn ? 'Comes with Froggi' : `${filled(pack)} of ${TOTAL_SLOTS} pictures are yours`}</p>
					</a>
				{/each}
			</div>
		{:else}
			{#if !selected.builtIn}
				<div class="frame mb-4">
					{#if $isElectron}
						<label class="row">
							<span class="grow"><b>Name</b></span>
							<input class="field" bind:value={editingTitle} onblur={saveTitle} onkeydown={(e) => e.key === 'Enter' && saveTitle()} />
						</label>
					{/if}
					<div class="row flex-wrap">
						<span class="grow"><b>{selected.copy ? 'All other pictures' : 'Missing characters use'}</b></span>
						<div class="choices">
							{#each BUILTIN_ASSET_PACKS as fb}
								<button
									class="choice"
									aria-pressed={selected.fallback === fb.id}
									onclick={() => selected && $electronEmitter.emit('AssetPackUpdate', selected.id, undefined, fb.id)}
								>
									{fb.title.replace('Default ', '')}
								</button>
							{/each}
						</div>
					</div>
					<p class="row note">{filled(selected)} of {TOTAL_SLOTS} pictures are yours</p>
				</div>
			{/if}

			{#if selected.id !== DEFAULT_ASSET_PACK_ID}
				<div class="top" class:mt-6={!selected.builtIn}>
					<h2 class="heading">Close-ups</h2>
					{#if aiReady && !selected.builtIn}
						<button class="btn inline-flex items-center gap-1" onclick={() => askChat(`Suggest close-ups for my asset pack "${selected?.title}"`)}><ChatIcon size={16} /> Suggest close-ups</button>
					{/if}
				</div>
				{#if suggested.length}
					<div class="frame mb-4">
						<div class="row flex-wrap" class:row-waits={$waits}>
							<b class="grow">Suggested by your AI</b>
							<button class="btn-quiet" onclick={() => answer(false)}>{suggested.length > 1 ? 'Dismiss all' : 'Dismiss'}</button>
							{#if aiReady}<button class="btn" onclick={() => askChat(`Change the close-ups you suggested for "${selected?.title}": `)}>Ask for changes</button>{/if}
							<button class="btn btn-main" onclick={() => answer(true)}>{suggested.length > 1 ? 'Use all' : 'Use'}</button>
						</div>
						<div class="row pairs">
							{#each suggested as character (character.id)}
								{@const skin = framedSkin(selected, character.id)}
								<div class="pair">
									<b>{character.name}</b>
									<div class="before-after">
										<figure>
											<div class="closeup"><PackImage {...resolvePack(packs, selected.id, character.id, skin, resourceBase)} src={slotSrc(selected, character.id, skin)} fit="crop" alt={`${character.name} now`} /></div>
											<figcaption class="note">Now</figcaption>
										</figure>
										<figure>
											<button class="closeup" title={`Move ${character.name}'s frame`} onclick={() => (framing = { characterId: character.id, packs: asked })}>
												<PackImage {...resolvePack(asked, selected.id, character.id, skin, resourceBase)} src={slotSrc(selected, character.id, skin)} fit="crop" alt={`${character.name} as suggested`} />
											</button>
											<figcaption class="note">Suggested</figcaption>
										</figure>
									</div>
									{#if suggested.length > 1}
										<div class="answers">
											<button class="btn" onclick={() => answer(true, character.id)}>Use</button>
											<button class="btn-quiet" onclick={() => answer(false, character.id)}>Dismiss</button>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{/if}
				<div class="closeups">
					{#each MELEE_CHARACTER_SKINS as character (character.id)}
						{@const skin = framedSkin(selected, character.id)}
						<button class="closeup" disabled={selected.builtIn || !$isElectron} title={selected.builtIn || !$isElectron ? character.name : `Move ${character.name}'s frame`} onclick={() => (framing = { characterId: character.id, packs })}>
							<PackImage {...resolvePack(packs, selected.id, character.id, skin, resourceBase)} src={slotSrc(selected, character.id, skin)} fit="crop" alt={character.name} />
						</button>
					{/each}
				</div>
				<h2 class="heading">Costumes</h2>
			{/if}
			<div class="frame">
				{#each MELEE_CHARACTER_SKINS as character (character.id)}
					<div class="row char-row">
						<div class="char-name">
							<b>{character.name}</b>
							<span class="note">id {character.id}</span>
						</div>
						<div class="slots">
							{#each character.skins as skinName, skinId}
								{@const present = hasSlot(selected, character.id, skinId)}
								<div class="slot" class:slot--empty={!present && !selected.copy} class:slot--required={!present && !selected.copy && skinId === 0}>
									<button
										class="slot-img"
										disabled={selected.builtIn || !$isElectron}
										title={selected.builtIn ? `${skinName} (skin ${skinId})` : `Upload ${character.name}, ${skinName} (skin ${skinId})`}
										onclick={() => selected && $electronEmitter.emit('AssetPackSetSlot', selected.id, character.id, skinId)}
									>
										<img class="slot-current" src={slotSrc(selected, character.id, skinId)} alt={skinName} />
										{#if !present}
											<img class="slot-original" src={originalSrc(selected, character.id, skinId)} alt="" />
										{/if}
										<span
											class="skin-dot"
											class:skin-dot--default={!skinColor(character.id, skinId)}
											style:background={skinColor(character.id, skinId)}
										></span>
									</button>
									<span class="slot-label">{skinId} {skinName}{skinId === 0 && !selected.builtIn && !selected.copy ? ' *' : ''}</span>
									{#if !selected.builtIn && selected.slots?.[character.id]?.[skinId] && $isElectron}
										<button class="slot-remove" title="Remove" aria-label="Remove" onclick={() => selected && $electronEmitter.emit('AssetPackRemoveSlot', selected.id, character.id, skinId)}><X size={12} /></button>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		{/if}
</Page>

{#if framed && framing}
	<CloseUpDialog
		packs={framing.packs}
		pack={framed}
		characterId={framing.characterId}
		{resourceBase}
		onclose={() => (framing = undefined)}
		onsave={(crop) => {
			if (framed && framing) $electronEmitter.emit('AssetPackSetCrop', framed.id, framing.characterId, crop);
			framing = undefined;
		}}
	/>
{/if}

<ConfirmModal bind:open={confirmDeleteOpen} onconfirm={deletePack}>
	Delete this asset pack and its images? Overlays using it fall back to the default stock icons.
</ConfirmModal>

<style>
	.new { display: flex; gap: 0.5rem; max-width: 24rem; margin-bottom: 1rem; }
	.new .field { flex: 1; }
	.pack { display: block; padding: 0.75rem; }
	.pack:hover { background-color: var(--tint-color); }
	.pack b { font-weight: 600; }
	.pack-thumbs {
		display: flex;
		gap: 0.25rem;
		height: 2.5rem;
		margin-bottom: 0.5rem;
	}
	.pack-thumbs img {
		flex: 1;
		min-width: 0;
		height: 100%;
		object-fit: contain;
	}
	.closeups { display: grid; grid-template-columns: repeat(auto-fill, minmax(6rem, 1fr)); gap: 0.5rem; }
	.closeup { height: 7.25rem; overflow: hidden; border: 1px solid var(--line-color); border-radius: 0.25rem; background: var(--tint-color); }
	button.closeup:hover:not(:disabled) { border-color: var(--secondary-color); }
	.top { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.5rem; }
	.top .heading { margin-bottom: 0; }
	.pairs { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: 1rem; }
	.pair b { font-weight: 600; }
	.before-after { display: flex; gap: 0.5rem; margin: 0.375rem 0; }
	.before-after .closeup { display: block; width: 7.6rem; height: 9.5rem; }
	.answers { display: flex; align-items: center; gap: 0.5rem; }
	.char-name { flex: none; width: 9rem; }
	/* On a phone the name stands above its pictures. */
	@media (max-width: 640px) { .char-row { flex-wrap: wrap; } .char-name { width: 100%; } }
	.slots {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
	.slot {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		width: 4.5rem;
	}
	.slot-img {
		position: relative;
		width: 4rem;
		height: 4rem;
		border-radius: 0.25rem;
		background: var(--tint-color);
		border: 1px solid transparent;
	}
	.slot-img:not(:disabled):hover {
		border-color: var(--secondary-color);
	}
	.slot-img img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.slot--empty .slot-img .slot-current {
		opacity: 0.25;
		filter: grayscale(1);
	}
	.slot-original {
		position: absolute;
		inset: 0;
		opacity: 0;
		transition: opacity 0.12s;
	}
	.slot-img:hover .slot-original {
		opacity: 1;
	}
	.slot--empty .slot-img:hover .slot-current {
		opacity: 0 !important;
	}
	.skin-dot {
		position: absolute;
		right: 0.2rem;
		bottom: 0.2rem;
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
		border: 1px solid var(--secondary-color);
	}
	.skin-dot--default {
		background: var(--primary-color);
	}
	.slot--required .slot-img {
		border: 1px dashed var(--secondary-color);
	}
	.slot-label {
		font-size: 0.75rem;
		color: var(--muted-color);
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}
	.slot-remove {
		position: absolute;
		top: -0.3rem;
		right: 0.1rem;
		width: 1.1rem;
		height: 1.1rem;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--secondary-color);
		color: var(--primary-color);
	}
</style>
