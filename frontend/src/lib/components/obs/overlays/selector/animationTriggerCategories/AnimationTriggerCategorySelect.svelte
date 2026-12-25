<script lang="ts">
	import { LiveStatsScene } from '$lib/models/enum';
	import { statsScene } from '$lib/utils/store.svelte';
	import Picker from '../Picker.svelte';
	import GameStateAnimationTriggerSelect from './GameStateAnimationTriggerSelect.svelte';
	import MatchStateAnimationTriggerSelect from './MatchStateAnimationTriggerSelect.svelte';
	import CurrentPlayerStateAnimationTriggerSelect from './CurrentPlayerStateAnimationTriggerSelect.svelte';
	import Player1StateAnimationTriggerSelect from './Player1StateAnimationTriggerSelect.svelte';
	import Player2StateAnimationTriggerSelect from './Player2StateAnimationTriggerSelect.svelte';
	import RankStatsAnimationTriggerSelect from './RankStatsAnimationTriggerSelect.svelte';
	import SessionStatsAnimationTriggerSelect from './SessionStatsAnimationTriggerSelect.svelte';
	import {
		AnimationTrigger,
		AnimationTriggerCategory,
		type SelectedAnimationTriggerCondition,
	} from '$lib/models/types/animationOption';
	import Player1DataAnimationTriggerSelect from './Player1DataAnimationTriggerSelect.svelte';
	import Player2DataAnimationTriggerSelect from './Player2DataAnimationTriggerSelect.svelte';
	import StrikeAnimationTriggerSelect from './StrikeAnimationTriggerSelect.svelte';
	import { LEGACY_TRIGGERS } from '$lib/utils/elementTriggers';

	interface Props {
		selectedOption: SelectedAnimationTriggerCondition;
	}

	let { selectedOption = $bindable() }: Props = $props();

	// Categories whose triggers are all legacy (an element trigger does the same) are hidden unless one is in use.
	const T = AnimationTrigger;
	const CATEGORY_TRIGGERS: Partial<Record<AnimationTriggerCategory, AnimationTrigger[]>> = {
		[AnimationTriggerCategory.MatchState]: [T.MatchBestOfChange, T.MatchGameModeChange, T.MatchPlayer1TagChange, T.MatchPlayer2TagChange, T.SlippiRankPlayer1ConnectCodeChange, T.SlippiRankPlayer2ConnectCodeChange, T.MatchPlayer1ScoreChange, T.MatchPlayer2ScoreChange],
		[AnimationTriggerCategory.Player1Data]: [T.SlippiRankPlayer1ConnectCodeChange, T.SlippiRankPlayer1RatingChange, T.SlippiRankPlayer1RankChange],
		[AnimationTriggerCategory.Player2Data]: [T.SlippiRankPlayer2ConnectCodeChange, T.SlippiRankPlayer2RatingChange, T.SlippiRankPlayer2RankChange],
		[AnimationTriggerCategory.RankStats]: [T.SlippiRankStatsWinsChange, T.SlippiRankStatsLossesChange, T.SlippiRankStatsRankChange, T.SlippiRankStatsRatingChange, T.SlippiRankStatsRatingDifferenceChange],
		[AnimationTriggerCategory.SessionStats]: [T.SessionWins, T.SessionLosses, T.SessionGames, T.SessionRating],
	};
	const hasOptions = (category: AnimationTriggerCategory) => {
		const list = CATEGORY_TRIGGERS[category];
		return !list || list.some((t) => !LEGACY_TRIGGERS.has(t) || selectedOption[t]);
	};

	function select(trigger: AnimationTrigger) {
		selectedOption[trigger] = !selectedOption[trigger];
	}

	const buttons = [
		{
			category: AnimationTriggerCategory.DolphinState,
			visible: [LiveStatsScene.WaitingForDolphin].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.GameState,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.MatchState,
			visible: [
				LiveStatsScene.Menu,
				LiveStatsScene.InGame,
				LiveStatsScene.PostGame,
				LiveStatsScene.PostSet,
				LiveStatsScene.RankChange,
			].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.CurrentPlayerState,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.Player1State,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.Player2State,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.Player1Data,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.Player2Data,
			visible: [LiveStatsScene.InGame].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.RankStats,
			visible: [
				LiveStatsScene.Menu,
				LiveStatsScene.InGame,
				LiveStatsScene.RankChange,
			].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.SessionStats,
			visible: [
				LiveStatsScene.Menu,
				LiveStatsScene.InGame,
				LiveStatsScene.PostGame,
				LiveStatsScene.PostGame,
				LiveStatsScene.RankChange,
			].includes($statsScene),
		},
		{
			category: AnimationTriggerCategory.StageStriking,
			visible: [LiveStatsScene.StrikePhase].includes($statsScene),
		},
	];
	const groups = buttons.filter((b) => b.visible && hasOptions(b.category)).map((b) => b.category);
	let selectedCategory: string = $state(groups[0]);
</script>

{#if groups.length}
<Picker {groups} bind:group={selectedCategory}>
	{#snippet children({ shown })}
				{#if shown === AnimationTriggerCategory.GameState}
			<GameStateAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.MatchState}
			<MatchStateAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.CurrentPlayerState}
			<CurrentPlayerStateAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.Player1State}
			<Player1StateAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.Player2State}
			<Player2StateAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.Player1Data}
			<Player1DataAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.Player2Data}
			<Player2DataAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.RankStats}
			<RankStatsAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.SessionStats}
			<SessionStatsAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
		{#if shown === AnimationTriggerCategory.StageStriking}
			<StrikeAnimationTriggerSelect onselect={select} {selectedOption} />
		{/if}
			{/snippet}
		</Picker>
{/if}
