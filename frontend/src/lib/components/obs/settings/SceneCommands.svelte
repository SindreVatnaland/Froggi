<script lang="ts">
	import { commandText } from '$lib/utils/commandText';
	import { SCENE_NAMES } from '$lib/utils/flowProblems';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import AddSceneCommandModal from '$lib/components/dashboard/Modals/AddSceneCommandModal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { LiveStatsScene } from '$lib/models/enum';
	import type { Command, SceneSwitchCommands } from '$lib/models/types/commandTypes';
	import { electronEmitter, sceneSwitch } from '$lib/utils/store.svelte';
	import { isNil } from 'lodash';

	let isAddModalOpen = $state(false);
	let isDeleteModalOpen = $state(false);
	let selectedScene: LiveStatsScene = $state(LiveStatsScene.WaitingForDolphin);
	let selectedCommand: Command = $state()!;
	let addForScene: LiveStatsScene = $state(LiveStatsScene.WaitingForDolphin);

	const scenes: LiveStatsScene[] = Object.values(LiveStatsScene);

	const toggleSceneSwitch = () => {
		$electronEmitter.emit('SceneSwitchCommandStateToggle');
		notifications.success(`Scene switching ${$sceneSwitch?.enabled ? 'off' : 'on'}`, 1500);
	};

	const openAdd = (scene: LiveStatsScene) => {
		addForScene = scene;
		isAddModalOpen = true;
	};

	const confirmDelete = () => {
		if (isNil($sceneSwitch) || isNil(selectedCommand)) return;
		$electronEmitter.emit('SceneSwitchCommandDelete', selectedScene, selectedCommand.id);
		isDeleteModalOpen = false;
		notifications.success('Command deleted', 1500);
	};

	let sceneCommands = $derived($sceneSwitch as SceneSwitchCommands | undefined);
</script>

{#if !isNil(sceneCommands)}
	<div class="frame">
		<label class="row">
			<b class="grow">Switch scenes by themselves</b>
			<input type="checkbox" class="switch" checked={$sceneSwitch?.enabled} onchange={toggleSceneSwitch} />
		</label>
	</div>

	<h2 class="heading">When Froggi shows</h2>
	<div class="frame" class:off={!$sceneSwitch?.enabled}>
		{#each scenes as scene}
			<div class="row">
				<span class="grow">
					<b>{SCENE_NAMES[scene]}</b>
					{#each sceneCommands[scene] ?? [] as command}
						<span class="command">
							<span class="note">{commandText(command)}</span>
							{#if command.format && command.format !== 'any'}<span class="tag">{command.format}</span>{/if}
							<button
								class="btn-quiet"
								onclick={() => {
									selectedScene = scene;
									selectedCommand = command;
									isDeleteModalOpen = true;
								}}>Delete</button
							>
						</span>
					{:else}
						<span class="note">Nothing yet</span>
					{/each}
				</span>
				<button class="btn" onclick={() => openAdd(scene)}>Add</button>
			</div>
		{/each}
	</div>
{/if}

<AddSceneCommandModal bind:open={isAddModalOpen} initialScene={addForScene} />
<ConfirmModal bind:open={isDeleteModalOpen} onconfirm={confirmDelete}>
	Delete this command?
</ConfirmModal>

<style>
	.off { opacity: 0.45; }
	.command { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
</style>
