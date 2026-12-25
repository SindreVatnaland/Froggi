<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { Player } from '$lib/models/types/slippiData';
	import { cloneDeep } from 'lodash';
	import { currentPlayers, electronEmitter } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		open: boolean;
	}

	let { open = $bindable() }: Props = $props();

	let players: Player[] = $state(cloneDeep($currentPlayers));
	// Once, as it opens: a name that comes in meanwhile must not wipe what is being typed. A copy, so Cancel changes nothing.
	const fill = () => (players = cloneDeep($currentPlayers));

	const updateTag = () => {
		open = false;
		$electronEmitter.emit('PlayersUpdate', players);
	};

	watch(() => open, (now) => {
		if (now) fill();
	});
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog">
		<p class="dialog-title">Names</p>
		{#each [0, 1] as i}
			<label class="flex flex-col gap-1">
				<span class="note">Player {i + 1}{$currentPlayers[i].displayName ? `, now ${$currentPlayers[i].displayName}` : ''}</span>
				<input class="field" type="text" bind:value={players[i].displayName} />
			</label>
		{/each}
		<div class="dialog-actions">
			<button class="btn" onclick={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" onclick={updateTag}>Save</button>
		</div>
	</div>
</Modal>
