<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { LiveStatsScene } from '$lib/models/enum';
	import { type Command, CommandType, type CommandFormat } from '$lib/models/types/commandTypes';
	import { electronEmitter } from '$lib/utils/store.svelte';
	import Select from '$lib/components/input/Select.svelte';
	import CommandSelect from '../ObsCommands/CommandSelect.svelte';
	import { SCENE_NAMES } from '$lib/utils/flowProblems';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		open: boolean;
		initialScene?: LiveStatsScene;
	}

	let { open = $bindable(), initialScene = LiveStatsScene.WaitingForDolphin }: Props = $props();
	const FORMATS: { value: CommandFormat; label: string }[] = [
		{ value: 'any', label: 'Both' },
		{ value: 'singles', label: 'Singles' },
		{ value: 'doubles', label: 'Doubles' },
	];
	let format: CommandFormat = $state('any');

	// svelte-ignore state_referenced_locally
	let selectedScene: LiveStatsScene = $state(initialScene);
	let sceneCommand: Command = $state({
		type: CommandType.Obs,
		requestType: 'SaveReplayBuffer',
		payload: undefined,
	} as Command);

	const addSceneCommand = () => {
		$electronEmitter.emit('SceneSwitchCommandAdd', selectedScene, { ...sceneCommand, format });
		notifications.success('Command added', 1500);
		open = false;
	};

	watch(() => [open, initialScene] as const, ([now, scene]) => {
		if (!now) return;
		selectedScene = scene;
		sceneCommand = { type: CommandType.Obs, requestType: 'SaveReplayBuffer', payload: undefined } as Command;
	});
</script>

<Modal {open} onclose={() => (open = false)}>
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
					<button class="choice" aria-pressed={format === f.value} onclick={() => (format = f.value)}>{f.label}</button>
				{/each}
			</div>
		</div>
		<div class="dialog-actions">
			<button class="btn" onclick={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" onclick={addSceneCommand}>Add command</button>
		</div>
	</div>
</Modal>
