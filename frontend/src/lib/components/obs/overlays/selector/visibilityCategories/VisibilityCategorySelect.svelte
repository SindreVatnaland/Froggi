<script lang="ts">
	import { LiveStatsScene } from '$lib/models/enum';
	import { statsScene } from '$lib/utils/store.svelte';
	import Picker from '../Picker.svelte';
	import SelectVisibilityOption from './SelectVisibilityOption.svelte';
	import SessionStateVisibilitySelect from './SessionStateVisibilitySelect.svelte';
	import InGameStateVisibilitySelect from './InGameStateVisibilitySelect.svelte';
	import InGamePlayer1StateVisibilitySelect from './InGamePlayer1StateVisibilitySelect.svelte';
	import InGamePlayer2StateVisibilitySelect from './InGamePlayer2StateVisibilitySelect.svelte';
	import DoublesVisibilitySelect from './DoublesVisibilitySelect.svelte';
	import GameModeVisibilitySelect from './GameModeVisibilitySelect.svelte';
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
	import MinigameVisibilitySelect from './MinigameVisibilitySelect.svelte';
	import StartggVisibilitySelect from './StartggVisibilitySelect.svelte';
	import ValueVisibilitySelect from './ValueVisibilitySelect.svelte';
	import { valueCondition } from '$lib/utils/valueConditions';
	import ControllerVisibilitySelect from './ControllerVisibilitySelect.svelte';

	interface Props {
		selectedVisibilityOption: SelectedVisibilityCondition;
	}

	let { selectedVisibilityOption = $bindable() }: Props = $props();

	function select(option: VisibilityOption) {
		const { Disabled, True, False } = VisibilityToggle;
		const now = selectedVisibilityOption[option];
		selectedVisibilityOption[option] = now === True ? False : now === False ? Disabled : True;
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
			category: VisibilityCategory.GameMode,
			visible: [LiveStatsScene.InGame, LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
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
			visible: [LiveStatsScene.InGame, LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame2Summary,
			visible: [LiveStatsScene.InGame, LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame3Summary,
			visible: [LiveStatsScene.InGame, LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame4Summary,
			visible: [LiveStatsScene.InGame, LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
		},
		{
			category: VisibilityCategory.RecentGame5Summary,
			visible: [LiveStatsScene.InGame, LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes($statsScene),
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
			category: VisibilityCategory.Minigames,
			visible: true,
		},
		{
			category: VisibilityCategory.Controller,
			visible: true,
		},
		{
			category: VisibilityCategory.Values,
			visible: true,
		},
	];

	/** What this condition asks for already, as it was when it was opened: a click to change it leaves it in its place. */
	const CHOSEN = 'Chosen';
	const chosen = Object.entries(selectedVisibilityOption).filter(([, state]) => state).map(([name]) => name as VisibilityOption);
	const groups = [...(chosen.length ? [CHOSEN] : []), ...buttons.filter((button) => button.visible).map((button) => button.category)];
	let selectedCategory: string = $state(groups[0]);
</script>

<Picker {groups} bind:group={selectedCategory}>
	{#snippet children({ shown })}
		{#if shown === CHOSEN}
			{#each chosen.filter((name) => !valueCondition(name)) as option (option)}<SelectVisibilityOption value={option} selected={selectedVisibilityOption[option]} onselect={select} />{/each}
			<ValueVisibilitySelect {selectedVisibilityOption} onlyChosen />
		{/if}
		{#if shown === VisibilityCategory.Session}
			<SessionStateVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.InGameState}
			<InGameStateVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.InGameNumber}
			<InGameNumberVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.Player1State}
			<InGamePlayer1StateVisibilitySelect
				onselect={select}
				{selectedVisibilityOption}
			/>
		{/if}
		{#if shown === VisibilityCategory.Player2State}
			<InGamePlayer2StateVisibilitySelect
				onselect={select}
				{selectedVisibilityOption}
			/>
		{/if}
		{#if shown === VisibilityCategory.Doubles}
			<DoublesVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.GameMode}
			<GameModeVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.MatchStats}
			<MatchStatsVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.RecentGame}
			<RecentGameVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.RecentGame1Summary}
			<Game1SummaryVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.RecentGame2Summary}
			<Game2SummaryVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.RecentGame3Summary}
			<Game3SummaryVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.RecentGame4Summary}
			<Game4SummaryVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.RecentGame5Summary}
			<Game5SummaryVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.RankStats}
			<RankStatsVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.RankPrediction}
			<RankPredictionVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.StageStriking}
			<StrikeVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.Startgg}
			<StartggVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.Controller}
			<ControllerVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.Values}
			<ValueVisibilitySelect {selectedVisibilityOption} />
		{/if}
		{#if shown === VisibilityCategory.Minigames}
			<MinigameVisibilitySelect onselect={select} {selectedVisibilityOption} />
		{/if}
	{/snippet}
</Picker>
