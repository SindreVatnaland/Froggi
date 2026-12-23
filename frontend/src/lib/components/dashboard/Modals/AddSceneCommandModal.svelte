<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { LiveStatsScene } from '$lib/models/enum';
	import { Command, CommandType, type CommandFormat } from '$lib/models/types/commandTypes';
	import { electronEmitter } from '$lib/utils/store.svelte';
	import Select from '$lib/components/input/Select.svelte';
	import CommandSelect from '../ObsCommands/CommandSelect.svelte';
	import { SCENE_NAMES } from '$lib/utils/flowProblems';

	export let open: boolean;
	export let initialScene: LiveStatsScene = LiveStatsScene.WaitingForDolphin;
	const FORMATS: { value: CommandFormat; label: string }[] = [
		{ value: 'any', label: 'Both' },
		{ value: 'singles', label: 'Singles' },
		{ value: 'doubles', label: 'Doubles' },
	];
	let format: CommandFormat = 'any';

	let selectedScene: LiveStatsScene = initialScene;
	let sceneCommand: Command = {
		type: CommandType.Obs,
		requestType: 'SaveReplayBuffer',
		payload: undefined,
	} as Command;

	$: if (open) {
		selectedScene = initialScene;
		sceneCommand = { type: CommandType.Obs, requestType: 'SaveReplayBuffer', payload: undefined } as Command;
	}

	const addSceneCommand = () => {
		$electronEmitter.emit('SceneSwitchCommandAdd', selectedScene, { ...sceneCommand, format });
		notifications.success('Command added', 1500);
		open = false;
	};
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="overflow-y: auto;">
		<p class="dialog-title">Add a scene command</p>
		<Select bind:selected={selectedScene} label="When Froggi shows">
			{#each Object.values(LiveStatsScene) as scene}
				<option value={scene} selected={scene === selectedScene}>
					{SCENE_NAMES[scene]}
				</option>
			{/each}
		</Select>
		<CommandSelect bind:command={sceneCommand} displayOverlayCommands={false} />
		<div>
			<p class="note mb-1">Runs in</p>
			<div class="choices">
				{#each FORMATS as f (f.value)}
					<button class="choice" aria-pressed={format === f.value} on:click={() => (format = f.value)}>{f.label}</button>
				{/each}
			</div>
		</div>
		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" on:click={addSceneCommand}>Add command</button>
		</div>
	</div>
</Modal>
