<script lang="ts">
	import { LiveStatsScene } from '$lib/models/enum';
	import { statsScene } from '$lib/utils/store.svelte';
	import Picker from '../Picker.svelte';
	import SessionStateVisibilitySelect from './SessionStateVisibilitySelect.svelte';
	import InGameStateVisibilitySelect from './InGameStateVisibilitySelect.svelte';
	import InGamePlayer1StateVisibilitySelect from './InGamePlayer1StateVisibilitySelect.svelte';
	import InGamePlayer2StateVisibilitySelect from './InGamePlayer2StateVisibilitySelect.svelte';
	import DoublesVisibilitySelect from './DoublesVisibilitySelect.svelte';
	import RecentGameVisibilitySelect from './RecentGameVisibilitySelect.svelte';
	import Game1SummaryVisibilitySelect from './Game1SummaryVisibilitySelect.svelte';
	import Game2SummaryVisibilitySelect from './Game2SummaryVisibilitySelect.svelte';
	import Game3SummaryVisibilitySelect from './Game3SummaryVisibilitySelect.svelte';
	import Game4SummaryVisibilitySelect from './Game4SummaryVisibilitySelect.svelte';
	import Game5SummaryVisibilitySelect from './Game5SummaryVisibilitySelect.svelte';
	import RankStatsVisibilitySelect from './RankStatsVisibilitySelect.svelte';
	import {
		VisibilityCategory,
		type SelectedVisibilityCondition,
		type VisibilityOption,
	} from '$lib/models/types/animationOption';
	import { VisibilityToggle } from '$lib/models/types/animationOption';
	import MatchStatsVisibilitySelect from './MatchStatsVisibilitySelect.svelte';
	import RankPredictionVisibilitySelect from './RankPredictionVisibilitySelect.svelte';
	import InGameNumberVisibilitySelect from './InGameNumberVisibilitySelect.svelte';
	import StrikeVisibilitySelect from './StrikeVisibilitySelect.svelte';
	import IronManVisibilitySelect from './IronManVisibilitySelect.svelte';
	import StartggVisibilitySelect from './StartggVisibilitySelect.svelte';
	import ControllerVisibilitySelect from './ControllerVisibilitySelect.svelte';

	export let selectedVisibilityOption: SelectedVisibilityCondition;

	function select(event: CustomEvent<VisibilityOption>) {
		switch (selectedVisibilityOption[event.detail]) {
			case VisibilityToggle.Disabled:
				selectedVisibilityOption[event.detail] = VisibilityToggle.True;
				return;
			case VisibilityToggle.True:
				selectedVisibilityOption[event.detail] = VisibilityToggle.False;
				return;
			case VisibilityToggle.False:
				selectedVisibilityOption[event.detail] = VisibilityToggle.Disabled;
				return;
			default:
				selectedVisibilityOption[event.detail] = VisibilityToggle.Disabled;
		}
	}

	const buttons = [
		{
			category: VisibilityCategory.DolphinState,
			visible: [LiveStatsScene.WaitingForDolphin].includes($statsScene),
		},
		{
			category: VisibilityCategory.Session,
			visible: [
				LiveStatsScene.InGame,
				LiveStatsScene.PostGame,
				LiveStatsScene.PostSet,
				LiveStatsScene.Menu,
				LiveStatsScene.RankChange,
			].includes($statsScene),
		},
		{
			category: VisibilityCategory.InGameState,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: VisibilityCategory.InGameNumber,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: VisibilityCategory.Player1State,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: VisibilityCategory.Player2State,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: VisibilityCategory.Doubles,
			visible: true,
		},
		{
			category: VisibilityCategory.MatchStats,
			visible: [
				LiveStatsScene.Menu,
				LiveStatsScene.InGame,
				LiveStatsScene.PostGame,
				LiveStatsScene.PostSet,
			].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame,
			visible: [LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame1Summary,
			visible: [LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame2Summary,
			visible: [LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame3Summary,
			visible: [LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame4Summary,
			visible: [LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame5Summary,
			visible: [LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RankStats,
			visible: [LiveStatsScene.RankChange].includes($statsScene),
		},
		{
			category: VisibilityCategory.RankPrediction,
			visible: [
				LiveStatsScene.InGame,
				LiveStatsScene.PostGame,
				LiveStatsScene.RankChange,
			].includes($statsScene),
		},
		{
			category: VisibilityCategory.StageStriking,
			visible: true,
		},
		{
			category: VisibilityCategory.Startgg,
			visible: true,
		},
		{
			category: VisibilityCategory.IronMan,
			visible: true,
		},
		{
			category: VisibilityCategory.Controller,
			visible: true,
		},
	];

	const groups = buttons.filter((button) => button.visible).map((button) => button.category);
	let selectedCategory: string = groups[0];
</script>

<Picker {groups} bind:group={selectedCategory} let:shown>
	{#if shown === VisibilityCategory.Session}
		<SessionStateVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.InGameState}
		<InGameStateVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.InGameNumber}
		<InGameNumberVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.Player1State}
		<InGamePlayer1StateVisibilitySelect
			on:select={select}
			{selectedVisibilityOption}
		/>
	{/if}
	{#if shown === VisibilityCategory.Player2State}
		<InGamePlayer2StateVisibilitySelect
			on:select={select}
			{selectedVisibilityOption}
		/>
	{/if}
	{#if shown === VisibilityCategory.Doubles}
		<DoublesVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.MatchStats}
		<MatchStatsVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.RecentGame}
		<RecentGameVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.RecentGame1Summary}
		<Game1SummaryVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.RecentGame2Summary}
		<Game2SummaryVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.RecentGame3Summary}
		<Game3SummaryVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.RecentGame4Summary}
		<Game4SummaryVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.RecentGame5Summary}
		<Game5SummaryVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.RankStats}
		<RankStatsVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.RankPrediction}
		<RankPredictionVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.StageStriking}
		<StrikeVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.Startgg}
		<StartggVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.Controller}
		<ControllerVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
	{#if shown === VisibilityCategory.IronMan}
		<IronManVisibilitySelect on:select={select} {selectedVisibilityOption} />
	{/if}
</Picker>
