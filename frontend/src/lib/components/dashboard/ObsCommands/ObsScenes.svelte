<script lang="ts">
	import { CommandType } from '$lib/models/types/commandTypes';
	import { electronEmitter, obsConnection } from '$lib/utils/store.svelte';
	import { onMount } from 'svelte';
	import Modal from '$lib/components/modal/Modal.svelte';

	// Dashboard scene switcher. Favourites are shown first as big buttons; picked in a modal and stored
	// per device (localStorage), so each control device can keep its own shortlist.
	const FAVOURITES_KEY = 'froggi.dashboard.favouriteScenes';
	let favourites: string[] = $state([]);
	let showAll = $state(false);
	let pickOpen = $state(false);

	onMount(() => {
		try {
			favourites = JSON.parse(localStorage.getItem(FAVOURITES_KEY) ?? '[]');
		} catch {
			favourites = [];
		}
	});

	const toggleFavourite = (name: string) => {
		favourites = favourites.includes(name) ? favourites.filter((f) => f !== name) : [...favourites, name];
		localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites));
	};

	const switchScene = (sceneName: string) =>
		$electronEmitter.emit('ExecuteCommand', CommandType.Obs, 'SetCurrentProgramScene', { sceneName });

	// OBS lists scenes bottom-up; show them top-down like the OBS scene dock.
	let scenes = $derived([...($obsConnection?.scenes?.scenes ?? [])].reverse().map((s) => s.sceneName));
	let current = $derived($obsConnection?.scenes?.currentProgramSceneName);
	let favouriteScenes = $derived(favourites.filter((f) => scenes.includes(f)));
	let listed = $derived(showAll || !favouriteScenes.length ? scenes : []);
</script>

{#if scenes.length}
	{#if favouriteScenes.length}
		<div class="favourites">
			{#each favouriteScenes as name (name)}
				<button class="choice" aria-pressed={current === name} onclick={() => switchScene(name)}>{name}</button>
			{/each}
		</div>
	{/if}
	{#if listed.length}
		<div class="choices">
			{#each listed as name (name)}
				<button class="choice" aria-pressed={current === name} onclick={() => switchScene(name)}>{name}</button>
			{/each}
		</div>
	{/if}
	<div class="more">
		{#if favouriteScenes.length}<button class="btn-quiet" onclick={() => (showAll = !showAll)}>{showAll ? 'Hide other scenes' : 'All scenes'}</button>{/if}
		<button class="btn-quiet" onclick={() => (pickOpen = true)}>{favouriteScenes.length ? 'Edit favorites' : 'Pick favorite scenes'}</button>
	</div>

	<Modal open={pickOpen} onclose={() => (pickOpen = false)}>
		<div class="dialog">
			<p class="dialog-title">Favorite scenes</p>
			<div class="frame list">
				{#each scenes as name (name)}
					<label class="row">
						<span class="grow">{name}</span>
						<input type="checkbox" class="switch" checked={favourites.includes(name)} onchange={() => toggleFavourite(name)} />
					</label>
				{/each}
			</div>
			<div class="dialog-actions">
				<button class="btn btn-main" onclick={() => (pickOpen = false)}>Done</button>
			</div>
		</div>
	</Modal>
{:else}
	<p class="note">OBS has no scenes yet.</p>
{/if}

<style>
	.favourites { display: grid; grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr)); gap: 0.375rem; margin-bottom: 0.5rem; }
	.favourites, .choices { width: 100%; }
	.choice { height: auto; min-height: 1.75rem; padding-block: 0.25rem; white-space: normal; overflow-wrap: anywhere; line-height: 1.25; }
	.favourites .choice { min-height: 2.75rem; }
	.more { display: flex; gap: 0.875rem; margin-top: 0.5rem; }
	.list { overflow-y: auto; }
</style>
