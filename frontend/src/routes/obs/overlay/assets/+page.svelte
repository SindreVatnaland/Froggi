<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import BackButton from '$lib/components/navigation/BackButton.svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { assetPacks, electronEmitter, isElectron, urls } from '$lib/utils/store.svelte';
	import { BUILTIN_ASSET_PACKS, resolvePackImage, type AssetPack } from '$lib/models/types/assetPack';
	import { MELEE_CHARACTER_SKINS, skinColor } from '$lib/models/constants/meleeCharacterSkins';
	import { X } from 'lucide-svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';

	// Character asset packs: one image per Melee character per skin, used by the "Player N / Current
	// Player Character" overlay elements. Built-in packs are read-only (duplicate to customise).
	$: packs = [...BUILTIN_ASSET_PACKS, ...$assetPacks];
	$: selectedId = $page.url.searchParams.get('pack');
	$: selected = packs.find((p) => p.id === selectedId);
	$: resourceBase = ($isElectron ? $urls?.localResource : $urls?.externalResource) ?? '';

	const TOTAL_SLOTS = MELEE_CHARACTER_SKINS.reduce((n, c) => n + c.skins.length, 0);
	const filled = (pack: AssetPack) =>
		pack.builtIn ? TOTAL_SLOTS : Object.values(pack.slots ?? {}).reduce((n, skins) => n + Object.keys(skins).length, 0);

	// Slot files keep their name when replaced — bust the cache whenever the pack list changes.
	let version = 0;
	$: $assetPacks, (version = Date.now());
	const slotSrc = (pack: AssetPack, characterId: number, skinId: number) => {
		const src = resolvePackImage(packs, pack.id, characterId, skinId, resourceBase);
		return pack.builtIn ? src : `${src}?v=${version}`;
	};
	const hasSlot = (pack: AssetPack, characterId: number, skinId: number) => pack.builtIn || !!pack.slots?.[characterId]?.[skinId];
	// The original costume (built-in art of this exact skin) — shown on hover over an empty slot.
	const originalSrc = (pack: AssetPack, characterId: number, skinId: number) =>
		resolvePackImage([], pack.builtIn ? pack.id : pack.fallback, characterId, skinId);

	let newTitle = '';
	const createPack = () => {
		$electronEmitter.emit('AssetPackCreate', newTitle.trim() || 'My character pack');
		newTitle = '';
	};

	let editingTitle = '';
	const fill = (pack: AssetPack | undefined) => (editingTitle = pack?.title ?? ''); // a function: typing must not run it again
	$: fill(selected);
	const saveTitle = () => {
		if (selected && editingTitle.trim() && editingTitle.trim() !== selected.title) $electronEmitter.emit('AssetPackUpdate', selected.id, editingTitle.trim());
	};

	let confirmDeleteOpen = false;
	const deletePack = () => {
		if (!selected) return;
		const id = selected.id;
		goto('/obs/overlay/assets');
		$electronEmitter.emit('AssetPackDelete', id);
	};
</script>

<Page
	wide
	title={selected?.title ?? 'Asset packs'}
	lead={selected
		? selected.builtIn ? 'Comes with Froggi. Duplicate it to change it.' : ''
		: ''}
>
	<svelte:fragment slot="back">
		{#if selected}<BackButton href="/obs/overlay/assets" label="Asset packs" />{:else}<BackButton />{/if}
	</svelte:fragment>
	<svelte:fragment slot="actions">
		{#if $isElectron && !selected}
			<button class="btn" on:click={() => $electronEmitter.emit('AssetPackImport')}>Import .froggi</button>
		{:else if $isElectron && selected}
			{#if !selected.builtIn}
				<button class="btn" on:click={() => (confirmDeleteOpen = true)}>Delete</button>
				<button class="btn" on:click={() => selected && $electronEmitter.emit('AssetPackExport', selected.id)}>Export .froggi</button>
				<button class="btn" on:click={() => selected && $electronEmitter.emit('AssetPackImportFolder', selected.id)}>Import folder</button>
			{/if}
			<button class="btn" on:click={() => selected && $electronEmitter.emit('AssetPackDuplicate', selected.id)}>Duplicate</button>
		{/if}
	</svelte:fragment>

		{#if !selected}
			{#if $isElectron}
				<form class="new" on:submit|preventDefault={createPack}>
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
						<p class="note">{pack.builtIn ? 'Comes with Froggi' : `${filled(pack)} of ${TOTAL_SLOTS} skins`}</p>
					</a>
				{/each}
			</div>
		{:else}
			{#if !selected.builtIn}
				<div class="frame mb-4">
					{#if $isElectron}
						<label class="row">
							<span class="grow"><b>Name</b></span>
							<input class="field" bind:value={editingTitle} on:blur={saveTitle} on:keydown={(e) => e.key === 'Enter' && saveTitle()} />
						</label>
					{/if}
					<div class="row flex-wrap">
						<span class="grow"><b>Missing characters use</b></span>
						<div class="choices">
							{#each BUILTIN_ASSET_PACKS as fb}
								<button
									class="choice"
									aria-pressed={selected.fallback === fb.id}
									on:click={() => selected && $electronEmitter.emit('AssetPackUpdate', selected.id, undefined, fb.id)}
								>
									{fb.title.replace('Default ', '')}
								</button>
							{/each}
						</div>
					</div>
					<p class="row note">{filled(selected)} of {TOTAL_SLOTS} skins</p>
				</div>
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
								<div class="slot" class:slot--empty={!present} class:slot--required={!present && skinId === 0}>
									<button
										class="slot-img"
										disabled={selected.builtIn || !$isElectron}
										title={selected.builtIn ? `${skinName} (skin ${skinId})` : `Upload ${character.name}, ${skinName} (skin ${skinId})`}
										on:click={() => selected && $electronEmitter.emit('AssetPackSetSlot', selected.id, character.id, skinId)}
									>
										<img class="slot-current" src={slotSrc(selected, character.id, skinId)} alt={skinName} />
										{#if !present}
											<img class="slot-original" src={originalSrc(selected, character.id, skinId)} alt="" />
										{/if}
										<span
											class="skin-dot"
											class:skin-dot--default={!skinColor(character.id, skinId)}
											style:background={skinColor(character.id, skinId)}
										/>
									</button>
									<span class="slot-label">{skinId} {skinName}{skinId === 0 ? ' *' : ''}</span>
									{#if !selected.builtIn && selected.slots?.[character.id]?.[skinId] && $isElectron}
										<button class="slot-remove" title="Remove" aria-label="Remove" on:click={() => selected && $electronEmitter.emit('AssetPackRemoveSlot', selected.id, character.id, skinId)}><X size={12} /></button>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		{/if}
</Page>

<ConfirmModal bind:open={confirmDeleteOpen} on:confirm={deletePack}>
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
