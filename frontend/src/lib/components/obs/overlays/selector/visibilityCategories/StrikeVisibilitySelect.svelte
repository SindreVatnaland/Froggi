<script lang="ts">
	import SelectOption from './SelectVisibilityOption.svelte';
	import { VisibilityOption as Option, type SelectedVisibilityCondition } from '$lib/models/types/animationOption';
	import { STRIKE_STAGES } from '$lib/utils/strikeStageStatus';

	interface Props {
		selectedVisibilityOption: SelectedVisibilityCondition;
		onselect: (value: Option) => void;
	}

	let { selectedVisibilityOption = $bindable(), onselect }: Props = $props();

	const HINTS: Partial<Record<Option, string>> = {
		[Option.StrikePhaseRpsResult]: 'To strike first or second',
		[Option.StrikeAgreementPending]: 'On a stage that DSR blocks',
	};
	// The two older ones per stage say the same as the five states: listed only where an element already uses them.
	const OLD = ['FoD', 'BF', 'FD', 'DL', 'YS', 'PS'].map((stage) => [Option[`StrikeIs${stage}Struck` as keyof typeof Option], Option[`StrikeIs${stage}Disabled` as keyof typeof Option]]);
	const used = new Set(OLD.flat().filter((option) => selectedVisibilityOption[option]));

	const groups: { title: string; options: Option[] }[] = [
		{
			title: 'Phase',
			options: [
				Option.StrikePhaseCharSelect, Option.StrikePhaseRps, Option.StrikePhaseRpsResult, Option.StrikePhaseStriking, Option.StrikePhaseStageBan,
				Option.StrikePhaseStagePick, Option.StrikePhaseCharacterPick, Option.StrikePhasePlaying, Option.StrikePhaseComplete,
				Option.StrikeIsFirstGame, Option.StrikeAgreementPending,
			],
		},
		{ title: 'Turn', options: [Option.StrikeIsPlayer1Turn, Option.StrikeIsPlayer2Turn] },
		{
			title: 'Picks',
			options: [
				Option.StrikePlayer1RpsSelected, Option.StrikePlayer2RpsSelected, Option.StrikePlayer1CharacterSelected, Option.StrikePlayer2CharacterSelected,
				Option.StrikeIsStageFinal,
			],
		},
		...STRIKE_STAGES.map((stage, i) => ({ title: stage.name, options: [...Object.values(stage.conditions), ...OLD[i].filter((option) => used.has(option))] })),
	];
</script>

<div class="flex flex-col gap-2">
	{#each groups as { title, options } (title)}
		<p class="heading">{title}</p>
		{#each options as value (value)}
			<SelectOption {value} description={HINTS[value]} selected={selectedVisibilityOption[value]} {onselect} />
		{/each}
	{/each}
</div>
