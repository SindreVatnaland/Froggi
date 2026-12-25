<script lang="ts">
	import { commandText } from '$lib/utils/commandText';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import type { ControllerButtons } from '$lib/models/types/controller';
	import type { ControllerCommand } from '$lib/models/types/commandTypes';
	import { getControllerIndex } from '$lib/utils/controllerCommandHelper';
	import { electronEmitter, memoryReadController } from '$lib/utils/store.svelte';

	interface Props {
		controllerCommand: ControllerCommand;
	}

	let { controllerCommand }: Props = $props();

	let isDeleteModalOpen = $state(false);

	const deleteCommand = async () => {
		$electronEmitter.emit('ControllerCommandDelete', controllerCommand.id);
		notifications.success('Command deleted', 1500);
	};

	const getSelectedInputs = (
		buttons: ControllerButtons,
	): (keyof ControllerButtons)[] =>
		(Object.entries(buttons).filter(([, v]) => v) as [keyof ControllerButtons, boolean][]).map(([k]) => k);

	const filterKey = (key: string) => {
		const match = key.match(/is(.*?)Pressed/);
		return match ? match[1] : key;
	};

	let selectedInputs = $derived(getSelectedInputs(controllerCommand.inputs));
	let activeButtons = $derived(($memoryReadController?.[getControllerIndex($memoryReadController)]?.buttons ?? {}) as Record<keyof ControllerButtons, boolean>);
</script>

<div class="row">
	<span class="buttons">
		{#each selectedInputs as key}
			<img class:pressed={activeButtons[key]} src={`/image/controller-buttons/${filterKey(key)}.svg`} alt={filterKey(key)} title={filterKey(key)} />
		{/each}
	</span>
	<span class="grow">{commandText(controllerCommand.command)}</span>
	{#if controllerCommand.format && controllerCommand.format !== 'any'}<span class="tag">{controllerCommand.format}</span>{/if}
	<button class="btn-quiet" onclick={() => (isDeleteModalOpen = true)}>Delete</button>
</div>

<ConfirmModal bind:open={isDeleteModalOpen} onconfirm={deleteCommand}>
	Delete this command?
</ConfirmModal>

<style>
	.buttons { display: flex; flex: none; gap: 0.25rem; }
	img { width: 1.5rem; height: 1.5rem; padding: 0.125rem; border-radius: 0.25rem; object-fit: contain; }
	/* Held down on the controller right now. */
	.pressed { outline: 2px solid var(--secondary-color); }
</style>
