<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import type { ControllerButtons } from '$lib/models/types/controller';
	import { type Command, CommandType, type CommandFormat, type ControllerCommand } from '$lib/models/types/commandTypes';
	import { getOverlappingCommands } from '$lib/utils/controllerCommandHelper';
	import { electronEmitter, controller } from '$lib/utils/store.svelte';
	import CommandSelect from '../ObsCommands/CommandSelect.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		open: boolean;
	}

	let { open = $bindable() }: Props = $props();

	const FORMATS: { value: CommandFormat; label: string }[] = [
		{ value: 'any', label: 'Both' },
		{ value: 'singles', label: 'Singles' },
		{ value: 'doubles', label: 'Doubles' },
	];
	let format: CommandFormat = $state('any');

	let controllerCommand: ControllerCommand = $state(makeEmpty());

	function makeEmpty(): ControllerCommand {
		return {
			id: '',
			inputs: {
				isAPressed: false, isBPressed: false,
				isDPadLeftPressed: false, isDPadRightPressed: false,
				isDPadUpPressed: false, isDPadDownPressed: false,
				isLPressed: false, isRPressed: false, isStartPressed: false,
				isXPressed: false, isYPressed: false, isZPressed: false,
			},
			command: { id: '', requestType: 'SaveReplayBuffer', payload: undefined, type: CommandType.Obs } as Command,
		};
	}

	let overlapping = $derived(getOverlappingCommands($controller.inputCommands, controllerCommand.inputs));
	let selectedKeys = $derived((Object.entries(controllerCommand.inputs)
		.filter(([, v]) => v)
		.map(([k]) => k)) as (keyof ControllerButtons)[]);
	let hasSelection = $derived(selectedKeys.length > 0);

	const filterKey = (key: string) => {
		const match = key.match(/is(.*?)Pressed/);
		return match ? match[1] : key;
	};

	const getKeys = (): (keyof ControllerButtons)[] =>
		Object.keys(controllerCommand.inputs) as (keyof ControllerButtons)[];

	const addCommand = () => {
		if (!hasSelection) return;
		$electronEmitter.emit('ControllerCommandAdd', { ...controllerCommand, format });
		notifications.success('Command added', 1500);
		open = false;
	};

	watch(() => open, (now) => {
		if (now) controllerCommand = makeEmpty();
	});
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="overflow-y: auto;">
		<p class="dialog-title">Add a controller command</p>
		<div class="buttons" role="group" aria-label="Buttons to hold">
			{#each getKeys() as key}
				<label class:on={controllerCommand.inputs[key]} title={filterKey(key)}>
					<input type="checkbox" class="sr-only" bind:checked={controllerCommand.inputs[key]} />
					<img src={`/image/controller-buttons/${filterKey(key)}.svg`} alt={filterKey(key)} />
				</label>
			{/each}
		</div>

		{#if hasSelection}
			<div class="combo">
				<span class="note">Hold</span>
				{#each selectedKeys as key}
					<img src={`/image/controller-buttons/${filterKey(key)}.svg`} alt={filterKey(key)} />
				{/each}
			</div>
			{#if overlapping.length > 0}
				<p class="combo"><span class="dot dot-warning"></span> Overlaps with {overlapping.length} command{overlapping.length > 1 ? 's' : ''} you have</p>
			{/if}
		{/if}

		<div class="command" class:off={!hasSelection}>
			<CommandSelect bind:command={controllerCommand.command} />
		</div>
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
			<button class="btn btn-main" disabled={!hasSelection} onclick={addCommand}>Add command</button>
		</div>
	</div>
</Modal>

<style>
	.buttons { display: grid; grid-template-columns: repeat(6, 1fr); gap: 0.375rem; }
	label { position: relative; display: grid; place-items: center; padding: 0.375rem; border: 1px solid var(--line-color); border-radius: 0.25rem; cursor: pointer; }
	label:hover { background: var(--tint-color); }
	input:focus-visible + img { outline: 2px solid var(--secondary-color); outline-offset: 0.375rem; }
	label img { opacity: 0.45; }
	.on { border-color: var(--secondary-color); background: var(--tint-color); }
	.on img { opacity: 1; }
	img { width: 1.75rem; height: 1.75rem; object-fit: contain; }
	.combo { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
	.command { display: flex; flex-direction: column; gap: 0.875rem; }
	.off { opacity: 0.45; pointer-events: none; }
</style>
