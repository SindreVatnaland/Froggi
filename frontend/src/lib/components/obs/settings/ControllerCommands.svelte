<script lang="ts">
	import AddControllerCommandModal from '$lib/components/dashboard/Modals/AddControllerCommandModal.svelte';
	import ButtonCommand from '$lib/components/dashboard/ObsCommands/ButtonCommand.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { electronEmitter, controller } from '$lib/utils/store.svelte';

	let isAddModalOpen = $state(false);

	const toggleController = () => {
		$electronEmitter.emit('ControllerCommandStateToggle');
		notifications.success(`Controller commands ${$controller.enabled ? 'disabled' : 'enabled'}`, 1500);
	};
</script>

<div class="frame">
	<label class="row">
		<b class="grow">Listen to my controller</b>
		<input type="checkbox" class="switch" checked={$controller.enabled} onchange={toggleController} />
	</label>
</div>

<div class="head">
	<h2 class="heading">Your commands</h2>
	<button class="btn" onclick={() => (isAddModalOpen = true)}>Add a command</button>
</div>
{#if $controller?.inputCommands?.length}
	<div class="frame" class:off={!$controller.enabled}>
		{#each $controller.inputCommands as cmd}
			<ButtonCommand controllerCommand={cmd} />
		{/each}
	</div>
{:else}
	<p class="note">None yet. For example: L, R and D-pad down saves the replay buffer.</p>
{/if}

<AddControllerCommandModal bind:open={isAddModalOpen} />

<style>
	.head { display: flex; align-items: center; justify-content: space-between; margin: 1.5rem 0 0.5rem; }
	.head .heading { margin: 0; }
	.off { opacity: 0.45; }
</style>
