<script lang="ts">
	/** Settings → Game: the programs Froggi looks for (electron/services/slippi.ts), and "Add a game" for one it doesn't know. */
	import { canDrawInGame } from '$lib/utils/inGame';
	import { onMount } from 'svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { askChat } from '$lib/components/chat/ChatPanel.svelte';
	import ChatIcon from '$lib/components/chat/ChatIcon.svelte';
	import { electronEmitter, froggiSettings, gamePrograms, openPrograms } from '$lib/utils/store.svelte';

	let adding = $state(false);
	const look = () => {
		$openPrograms = undefined;
		$electronEmitter.emit('OpenProgramsRequest');
	};
	const add = (name: string) => {
		$electronEmitter.emit('GameProgramAdd', name);
		adding = false;
	};

	onMount(() => $electronEmitter.emit('GameProgramsRequest'));
</script>

<h2 class="heading" id="game">Game</h2>
<div class="frame">
	{#each $gamePrograms as { name, label, added, state } (name)}
		<div class="row">
			<span class="grow">
				<b>{label}</b>
				{#if state === 'noData'}<span class="note">Shares no live data{canDrawInGame($froggiSettings?.platform) ? '. Overlays without live values can be shown in it' : ''}</span>{/if}
			</span>
			{#if state === 'connected'}<span class="tag tag-ok">Connected</span>{:else if state === 'open'}<span class="tag">Open</span>{/if}
			{#if added}<button class="btn-quiet" onclick={() => $electronEmitter.emit('GameProgramRemove', name)}>Remove</button>{/if}
		</div>
	{/each}
	<div class="row wrap">
		<span class="grow"><b>Is your Melee missing?</b><span class="note">Start it, then add it here</span></span>
		<button class="btn inline-flex items-center gap-1" onclick={() => askChat("Why isn't my Melee found?")}><ChatIcon size={16} /> Ask</button>
		<button class="btn" onclick={() => { look(); adding = true; }}>Add a game</button>
	</div>
</div>

<Modal open={adding} onclose={() => (adding = false)}>
	<div class="dialog">
		<p class="dialog-title">Which one is your game?</p>
		{#if !$openPrograms}
			<p class="note">Looking at what is open…</p>
		{:else if $openPrograms.length}
			<div class="frame programs">
				{#each $openPrograms as { name, title } (name)}
					<button class="row" onclick={() => add(name)}>
						<span class="grow"><b>{title}</b>{#if title !== name}<span class="note">{name}</span>{/if}</span>
					</button>
				{/each}
			</div>
		{:else}
			<p class="note">Nothing here looks like a game. Start yours, then look again.</p>
		{/if}
		<div class="dialog-actions">
			<button class="btn mr-auto" disabled={!$openPrograms} onclick={look}>Look again</button>
			<button class="btn" onclick={() => (adding = false)}>Cancel</button>
		</div>
	</div>
</Modal>

<style>
	.programs { max-height: 50vh; overflow-y: auto; }
	.programs .row { text-align: left; overflow-wrap: anywhere; }
</style>
