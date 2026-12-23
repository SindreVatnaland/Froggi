<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { BestOf } from '$lib/models/enum';
	import { electronEmitter, gameSettings } from '$lib/utils/store.svelte';

	export let open: boolean;

	$: currentBestOf = $gameSettings?.matchInfo?.bestOf;

	const handleUpdate = (bestOf: BestOf) => {
		$electronEmitter.emit('BestOfUpdate', bestOf);
		open = false;
	};
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog">
		<p class="dialog-title">Games in this set</p>
		<div class="choices">
			{#each Object.values(BestOf).filter((bestOf) => typeof bestOf === 'number') as bestOf}
				<button class="choice" aria-pressed={currentBestOf === bestOf} on:click={() => handleUpdate(bestOf)}>Best of {bestOf}</button>
			{/each}
		</div>
	</div>
</Modal>
