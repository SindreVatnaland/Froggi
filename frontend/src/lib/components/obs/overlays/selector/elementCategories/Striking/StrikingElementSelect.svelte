<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';


	const plainStages: { value: CustomElement; label: string }[] = [
		{ value: CustomElement.StrikeStageImageFoD, label: 'Fountain of Dreams' },
		{ value: CustomElement.StrikeStageImageBF, label: 'Battlefield' },
		{ value: CustomElement.StrikeStageImageFD, label: 'Final Destination' },
		{ value: CustomElement.StrikeStageImageDL, label: 'Dream Land' },
		{ value: CustomElement.StrikeStageImageYS, label: "Yoshi's Story" },
		{ value: CustomElement.StrikeStageImagePS, label: 'Pokémon Stadium' },
	];

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<p class="heading">Rock paper scissors</p>
	<SelectOption value={CustomElement.StrikeRpsPlayer1Choice} description="Rock, paper or scissors" {onselect}>Player 1 pick, in words</SelectOption>
	<SelectOption value={CustomElement.StrikeRpsPlayer2Choice} description="Rock, paper or scissors" {onselect}>Player 2 pick, in words</SelectOption>
	<SelectOption value={CustomElement.StrikeRpsPlayer1Icon} description="Rock, paper or scissors, shuffles when both have picked" {onselect}>Player 1 pick, as an icon</SelectOption>
	<SelectOption value={CustomElement.StrikeRpsPlayer2Icon} description="Rock, paper or scissors, shuffles when both have picked" {onselect}>Player 2 pick, as an icon</SelectOption>
	<SelectOption value={CustomElement.StrikeRpsWinner} {onselect}>RPS winner</SelectOption>

	<p class="heading">Striking</p>
	<SelectOption value={CustomElement.StrikeCurrentStriker} description="Whose turn it is" {onselect}>Current striker</SelectOption>
	<SelectOption value={CustomElement.StrikeFinalStageName} {onselect}>Chosen stage, name</SelectOption>
	<SelectOption value={CustomElement.StrikeFinalStageImage} {onselect}>Chosen stage, picture</SelectOption>

	<p class="heading">Your stage list</p>
	{#each Array(6) as _, i}
		<SelectOption value={CustomElement.StrikeStageSlot1 + i * 10} description={`Stage ${i + 1} of your list: picture, name and if it is struck`} {onselect}>Stage slot {i + 1}</SelectOption>
	{/each}

	<p class="heading">The set</p>
	<SelectOption value={CustomElement.StrikeRound} description="For example: Winners Final" {onselect}>Round</SelectOption>
	<SelectOption value={CustomElement.StrikeOrderDisplay} description="For example: P2 bans 1, P1 bans 2, P2 bans 1" {onselect}>Strike order</SelectOption>
	<SelectOption value={CustomElement.StrikeBansRemaining} description="Stages to strike or ban this turn" {onselect}>Bans left</SelectOption>
	<SelectOption value={CustomElement.StrikeTimerSeconds} description="Time left for this step, if you turned the timer on" {onselect}>Timer</SelectOption>

	<p class="heading">Characters</p>
	<SelectOption value={CustomElement.StrikePlayer1Name} description="Their tag when Froggi knows it" {onselect}>Player 1 name</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer2Name} description="Their tag when Froggi knows it" {onselect}>Player 2 name</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer1Score} description="Games won in the set, also those you added by hand" {onselect}>Player 1 set score</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer2Score} description="Games won in the set, also those you added by hand" {onselect}>Player 2 set score</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer1Character} description="An icon of the character they picked" {onselect}>Player 1 character</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer2Character} description="An icon of the character they picked" {onselect}>Player 2 character</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer1PartnerCharacter} description="Doubles" {onselect}>Team 1, second player's character</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer2PartnerCharacter} description="Doubles" {onselect}>Team 2, second player's character</SelectOption>

	<p class="heading">Stage pictures</p>
	{#each plainStages as stage (stage.value)}
		<SelectOption value={stage.value} {onselect}>{stage.label}</SelectOption>
	{/each}
</div>
