<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();

	function select(customElement: CustomEvent<CustomElement>) {
		dispatch('select', customElement.detail);
	}

	const plainStages: { value: CustomElement; label: string }[] = [
		{ value: CustomElement.StrikeStageImageFoD, label: 'Fountain of Dreams' },
		{ value: CustomElement.StrikeStageImageBF, label: 'Battlefield' },
		{ value: CustomElement.StrikeStageImageFD, label: 'Final Destination' },
		{ value: CustomElement.StrikeStageImageDL, label: 'Dream Land' },
		{ value: CustomElement.StrikeStageImageYS, label: "Yoshi's Story" },
		{ value: CustomElement.StrikeStageImagePS, label: 'Pokémon Stadium' },
	];
</script>

<div class="flex flex-col gap-2">
	<p class="heading">Rock paper scissors</p>
	<SelectOption value={CustomElement.StrikeRpsPlayer1Choice} description="Rock, paper or scissors" on:select={select}>Player 1 pick, in words</SelectOption>
	<SelectOption value={CustomElement.StrikeRpsPlayer2Choice} description="Rock, paper or scissors" on:select={select}>Player 2 pick, in words</SelectOption>
	<SelectOption value={CustomElement.StrikeRpsPlayer1Icon} description="Rock, paper or scissors, shuffles when both have picked" on:select={select}>Player 1 pick, as an icon</SelectOption>
	<SelectOption value={CustomElement.StrikeRpsPlayer2Icon} description="Rock, paper or scissors, shuffles when both have picked" on:select={select}>Player 2 pick, as an icon</SelectOption>
	<SelectOption value={CustomElement.StrikeRpsWinner} on:select={select}>RPS winner</SelectOption>

	<p class="heading">Striking</p>
	<SelectOption value={CustomElement.StrikeCurrentStriker} description="Whose turn it is" on:select={select}>Current striker</SelectOption>
	<SelectOption value={CustomElement.StrikeFinalStageName} on:select={select}>Chosen stage, name</SelectOption>
	<SelectOption value={CustomElement.StrikeFinalStageImage} on:select={select}>Chosen stage, picture</SelectOption>

	<p class="heading">Your stage list</p>
	{#each Array(6) as _, i}
		<SelectOption value={CustomElement.StrikeStageSlot1 + i * 10} description={`Stage ${i + 1} of your list: picture, name and if it is struck`} on:select={select}>Stage slot {i + 1}</SelectOption>
	{/each}

	<p class="heading">The set</p>
	<SelectOption value={CustomElement.StrikeRound} description="For example: Winners Final" on:select={select}>Round</SelectOption>
	<SelectOption value={CustomElement.StrikeOrderDisplay} description="For example: P2 bans 1, P1 bans 2, P2 bans 1" on:select={select}>Strike order</SelectOption>
	<SelectOption value={CustomElement.StrikeBansRemaining} description="Stages to strike or ban this turn" on:select={select}>Bans left</SelectOption>
	<SelectOption value={CustomElement.StrikeTimerSeconds} description="Time left for this step, if you turned the timer on" on:select={select}>Timer</SelectOption>

	<p class="heading">Characters</p>
	<SelectOption value={CustomElement.StrikePlayer1Name} description="Their tag when Froggi knows it" on:select={select}>Player 1 name</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer2Name} description="Their tag when Froggi knows it" on:select={select}>Player 2 name</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer1Score} description="Games won in the set, also those you added by hand" on:select={select}>Player 1 set score</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer2Score} description="Games won in the set, also those you added by hand" on:select={select}>Player 2 set score</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer1Character} description="An icon of the character they picked" on:select={select}>Player 1 character</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer2Character} description="An icon of the character they picked" on:select={select}>Player 2 character</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer1PartnerCharacter} description="Doubles" on:select={select}>Team 1, second player's character</SelectOption>
	<SelectOption value={CustomElement.StrikePlayer2PartnerCharacter} description="Doubles" on:select={select}>Team 2, second player's character</SelectOption>

	<p class="heading">Stage pictures</p>
	{#each plainStages as stage (stage.value)}
		<SelectOption value={stage.value} on:select={select}>{stage.label}</SelectOption>
	{/each}
</div>
