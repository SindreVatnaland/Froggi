<script lang="ts">
	import {
		type Command,
		CommandType,
		ObsCustomRequestOptions,
		ObsRequestOptions,
		OverlayRequestOptions,
		type PayloadType,
	} from '$lib/models/types/commandTypes';
	import Select from '$lib/components/input/Select.svelte';
	import NumberInput from '$lib/components/input/NumberInput.svelte';
	import TextInput from '$lib/components/input/TextInput.svelte';
	import { LiveStatsScene } from '$lib/models/enum';
	import { SCENE_NAMES } from '$lib/utils/flowProblems';
	import { lowerCase, upperFirst } from 'lodash';

	interface Props {
		command: Command;
		displayOverlayCommands?: boolean;
	}

	let { command = $bindable(), displayOverlayCommands = true }: Props = $props();

	/** SaveReplayBuffer → Save replay buffer */
	const words = (name: PropertyKey) => upperFirst(lowerCase(String(name))).replace(/^Obs/, 'OBS');

	const handleRequestTypeChange = (chosen: PayloadType) => {
		command = { ...command, ...chosen } as Command;
	};

	const handleCommandTypeChange = (kind: CommandType) => {
		switch (kind) {
			case CommandType.Obs:
				command = {
					type: CommandType.Obs,
					requestType: 'SaveReplayBuffer',
					payload: {},
				} as Command;
				break;
			case CommandType.ObsCustom:
				command = {
					type: CommandType.ObsCustom,
					requestType: 'ToggleSceneItem',
					payload: {
						itemName: '',
					},
				} as Command;
				break;
				// case CommandType.Overlay:
				// 	command = {
				// 		type: CommandType.Overlay,
				// 		requestType: 'ChangeScene',
				// 		payload: {
				// 			liveStatsScene: LiveStatsScene.WaitingForDolphin,
				// 		},
				// 	} as Command;
				break;
		}
	};

	let obsRequestOptions = $derived(Object.keys(ObsRequestOptions) as (keyof typeof ObsRequestOptions)[]);

	let obsCustomRequestOptions = $derived(Object.keys(
		ObsCustomRequestOptions,
	) as (keyof typeof ObsCustomRequestOptions)[]);

	let overlayRequestOptions = $derived(Object.keys(
		OverlayRequestOptions,
	) as (keyof typeof OverlayRequestOptions)[]);

	let payloadOptions = $derived(Object.keys(command?.payload ?? {}) as (keyof PayloadType)[]);
</script>

<Select bind:selected={command.type} onchange={handleCommandTypeChange} label="Kind of command">
	{#each displayOverlayCommands ? Object.keys(CommandType) : Object.keys(CommandType).filter((command) => command !== CommandType.Overlay) as scene}
		<option value={scene} selected={scene === CommandType.Obs}>
			{words(scene)}
		</option>
	{/each}
</Select>
<Select onchange={handleRequestTypeChange} label="What it does">
	{#if command.type === CommandType.Obs}
		{#each obsRequestOptions as option}
			<option
				value={{
					requestType: option,
					payload: ObsRequestOptions[option],
				}}
				selected={command.requestType === option}
			>
				{words(option)}
			</option>
		{/each}
	{:else if command.type === CommandType.ObsCustom}
		{#each obsCustomRequestOptions as option}
			<option
				value={ObsCustomRequestOptions[option]}
				selected={command.requestType === option}
			>
				{words(option)}
			</option>
		{/each}
	{:else if command.type === CommandType.Overlay}
		{#each overlayRequestOptions as option}
			<option
				value={{
					requestType: option,
					payload: OverlayRequestOptions[option],
				}}
				selected={command.requestType === option}
			>
				{words(option)}
			</option>
		{/each}
	{/if}
</Select>
{#if command.payload}
	{#each payloadOptions as option}
		{#if option === 'liveStatsScene'}
			<Select bind:selected={command.payload[option]} label={words(option)}>
				{#each Object.values(LiveStatsScene) as scene}
					<option value={scene} selected={scene === command.payload[option]}>
						{SCENE_NAMES[scene]}
					</option>
				{/each}
			</Select>
		{:else if typeof command.payload?.[option] === 'string'}
			<TextInput bind:value={command.payload[option]} label={words(option)} />
		{:else if typeof command.payload?.[option] === 'number' && option === 'inputVolumeMul'}
			<NumberInput
				bind:value={command.payload[option]}
				label={words(option)}
				max={1}
				step={0.01}
			/>
		{:else if typeof command.payload?.[option] === 'number'}
			<NumberInput bind:value={command.payload[option]} label={words(option)} />
		{/if}
	{/each}
{/if}
