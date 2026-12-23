<script lang="ts">
	import ObsCommandModal from './Modals/ObsCommandModal.svelte';

	let isModalOpen = false;
</script>

<button class="btn w-full" on:click={() => (isModalOpen = true)}>
	OBS Commands
</button>

<ObsCommandModal bind:open={isModalOpen} />
