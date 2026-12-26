<script lang="ts">
	import { ElementCategory, LiveStatsScene } from '$lib/models/enum';
	import type { CustomElement } from '$lib/models/constants/customElement';
	import { CustomElement as CustomElementId } from '$lib/models/constants/customElement';
	import SelectOption from '../visibilityCategories/SelectVisibilityOption.svelte';
	import { statsScene } from '$lib/utils/store.svelte';
	import Picker from '../Picker.svelte';
	import Player1HudSelect from '$lib/components/obs/overlays/selector/elementCategories/CustomHud/Player1HudSelect.svelte';
	import CustomElementSelect from '$lib/components/obs/overlays/selector/elementCategories/Custom/CustomElementSelect.svelte';
	import Session from '$lib/components/obs/overlays/selector/elementCategories/Session/Session.svelte';
	import CustomHudSelect from '$lib/components/obs/overlays/selector/elementCategories/CustomHud/CustomHudSelect.svelte';
	import RecentGamePlayer1SlippiData from '$lib/components/obs/overlays/selector/elementCategories/SlippiData/Player1SlippiData.svelte';
	import RecentGameCurrentPlayerSlippiData from '$lib/components/obs/overlays/selector/elementCategories/SlippiData/CurrentPlayerSlippiData.svelte';
	import RecentGameCurrentSetElementSelect from '$lib/components/obs/overlays/selector/elementCategories/CurrentSet/CurrentSetElementSelect.svelte';
	import RecentGamePlayer1AttackCount from '$lib/components/obs/overlays/selector/elementCategories/PostGame/RecentGamePlayer1AttackCount.svelte';
	import RecentGamePlayer1ActionCount from '$lib/components/obs/overlays/selector/elementCategories/PostGame/RecentGamePlayer1ActionCount.svelte';
	import EdgeStatsSelect from '$lib/components/obs/overlays/selector/elementCategories/PostGame/EdgeStatsSelect.svelte';
	import WinChanceSelect from '$lib/components/obs/overlays/selector/elementCategories/WinChanceSelect.svelte';
	import HighlightsSelect from '$lib/components/obs/overlays/selector/elementCategories/HighlightsSelect.svelte';
	import RecentGamePlayer1Overall from '$lib/components/obs/overlays/selector/elementCategories/PostGame/RecentGamePlayer1Overall.svelte';

	import CurrentMatchPlayer1AttackCount from '$lib/components/obs/overlays/selector/elementCategories/PostGameMatch/CurrentMatchPlayer1AttackCount.svelte';
	import CurrentMatchPlayer1ActionCount from '$lib/components/obs/overlays/selector/elementCategories/PostGameMatch/CurrentMatchPlayer1ActionCount.svelte';
	import CurrentMatchPlayer1Overall from '$lib/components/obs/overlays/selector/elementCategories/PostGameMatch/CurrentMatchPlayer1Overall.svelte';
	import RecentGame from './RecentMatchSummary/RecentGame.svelte';
	import Game1Summary from './RecentMatchSummary/Game1.svelte';
	import Game2Summary from './RecentMatchSummary/Game2.svelte';
	import Game3Summary from './RecentMatchSummary/Game3.svelte';
	import Game4Summary from './RecentMatchSummary/Game4.svelte';
	import Game5Summary from './RecentMatchSummary/Game5.svelte';
	import Player1ControllerInput from './CustomHud/Player1ControllerInput.svelte';
	import RankChangeData from './SlippiData/RankChangeData.svelte';
	import Player1PredictedSlippiData from './PredictedSlippiData/Player1PredictedSlippiData.svelte';
	import StrikingElementSelect from './Striking/StrikingElementSelect.svelte';
	import StartggElementSelect from './Startgg/StartggElementSelect.svelte';
	import BingoElementSelect from './Bingo/BingoElementSelect.svelte';
	import MinigameElementSelect from './Minigame/MinigameElementSelect.svelte';
	import IronManElementSelect from './IronMan/IronManElementSelect.svelte';
	import LiveGameElementSelect from './LiveGame/LiveGameElementSelect.svelte';
	import DoublesElementSelect from './Doubles/DoublesElementSelect.svelte';
	import Player1ActionStateSelect from './CustomHud/Player1ActionStateSelect.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		selectedElementId: CustomElement | undefined;
		open: boolean;
	}

	let { selectedElementId = $bindable(), open = $bindable() }: Props = $props();

	function select(element: CustomElement) {
		selectedElementId = element;
		open = false;
	}

	let selectedCategory: string = $state('');

	const ALL = Object.values(LiveStatsScene);
	const IN_GAME = [LiveStatsScene.InGame];
	const POST = [LiveStatsScene.PostGame, LiveStatsScene.PostSet];
	/** The set's games that are over and what they add up to: there while the next one runs, too. */
	const PLAYED = [...IN_GAME, ...POST];
	const PLAYER_DATA = [LiveStatsScene.Menu, LiveStatsScene.InGame, LiveStatsScene.PostGame, LiveStatsScene.PostSet];
	// Every category and the scenes it is offered in. A player's elements are listed once: Content, Player chooses whose.
	const CATEGORIES: { category: ElementCategory; scenes: LiveStatsScene[] }[] = [
		{ category: ElementCategory.LiveGame, scenes: ALL },
		{ category: ElementCategory.GameCustomHud, scenes: IN_GAME },
		{ category: ElementCategory.PlayerHud, scenes: IN_GAME },
		{ category: ElementCategory.PlayerControllerInput, scenes: IN_GAME },
		{ category: ElementCategory.PlayerActionState, scenes: IN_GAME },
		{ category: ElementCategory.Doubles, scenes: ALL },
		{ category: ElementCategory.WinChance, scenes: [...IN_GAME, ...POST] },
		{ category: ElementCategory.CurrentMatchStats, scenes: [LiveStatsScene.Menu, ...IN_GAME, ...POST, LiveStatsScene.RankChange] },
		{ category: ElementCategory.Session, scenes: [LiveStatsScene.Menu, ...IN_GAME, LiveStatsScene.RankChange, ...POST] },
		{ category: ElementCategory.PlayerSlippiRank, scenes: PLAYER_DATA },
		{ category: ElementCategory.PlayerPredictedRank, scenes: [...IN_GAME, LiveStatsScene.PostGame] },
		{ category: ElementCategory.RankChangeData, scenes: [LiveStatsScene.RankChange] },
		{ category: ElementCategory.PlayerOverallStats, scenes: POST },
		{ category: ElementCategory.PlayerAttackCount, scenes: POST },
		{ category: ElementCategory.PlayerActionCount, scenes: POST },
		{ category: ElementCategory.PlayerMatchOverallStats, scenes: PLAYED },
		{ category: ElementCategory.PlayerMatchAttackCount, scenes: PLAYED },
		{ category: ElementCategory.PlayerMatchActionCount, scenes: PLAYED },
		{ category: ElementCategory.EdgeStats, scenes: [...IN_GAME, ...POST] },
		{ category: ElementCategory.Highlights, scenes: ALL },
		{ category: ElementCategory.RecentGameSummary, scenes: PLAYED },
		{ category: ElementCategory.Game1Summary, scenes: PLAYED },
		{ category: ElementCategory.Game2Summary, scenes: PLAYED },
		{ category: ElementCategory.Game3Summary, scenes: PLAYED },
		{ category: ElementCategory.Game4Summary, scenes: PLAYED },
		{ category: ElementCategory.Game5Summary, scenes: PLAYED },
		{ category: ElementCategory.StageStriking, scenes: ALL },
		{ category: ElementCategory.Startgg, scenes: ALL },
		{ category: ElementCategory.Minigames, scenes: ALL },
		{ category: ElementCategory.Custom, scenes: ALL },
	];
	let buttons = $derived(CATEGORIES.map((c) => ({ ...c, visible: c.scenes.includes($statsScene) })));
	// Open on the first category this scene offers (not an empty panel).
	watch(() => buttons, () => {
		if (!buttons.some((b) => b.visible && b.category === selectedCategory)) selectedCategory = buttons.find((b) => b.visible)?.category ?? selectedCategory;
	});
</script>

<Picker groups={buttons.filter((b) => b.visible).map((b) => b.category)} bind:group={selectedCategory}>
	{#snippet children({ shown })}
		{#if shown === ElementCategory.Doubles}
			<DoublesElementSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.LiveGame}
			<LiveGameElementSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.Minigames}
			<div class="flex flex-col gap-2">
				<MinigameElementSelect onselect={select} />
				<BingoElementSelect onselect={select} />
				<IronManElementSelect onselect={select} />
			</div>
		{/if}
		{#if shown === ElementCategory.StageStriking}
			<StrikingElementSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.Startgg}
			<StartggElementSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.Custom}
			<CustomElementSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.GameCustomHud}
			<CustomHudSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.PlayerHud}
			<Player1HudSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.PlayerControllerInput}
			<Player1ControllerInput onselect={select} />
		{/if}
		{#if shown === ElementCategory.PlayerActionState}
			<Player1ActionStateSelect onselect={select} />
			<SelectOption value={CustomElementId.InGameFrame} onselect={select}>Frame number</SelectOption>
		{/if}

		{#if shown === ElementCategory.CurrentMatchStats}
			<RecentGameCurrentSetElementSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.Session}
			<Session onselect={select} />
		{/if}
		{#if shown === ElementCategory.RankChangeData}
			<div class="flex flex-col gap-2">
				<RecentGameCurrentPlayerSlippiData onselect={select} />
				<RankChangeData onselect={select} />
			</div>
		{/if}
		{#if shown === ElementCategory.PlayerSlippiRank}
			<RecentGamePlayer1SlippiData onselect={select} />
			<SelectOption value={CustomElementId.SlippiRankCurrentPlayerTag} onselect={select}>Your tag</SelectOption>
			<SelectOption value={CustomElementId.SlippiRankCurrentPlayerRatingGraph} onselect={select}>Your rating over time</SelectOption>
		{/if}
		{#if shown === ElementCategory.PlayerPredictedRank}
			<Player1PredictedSlippiData onselect={select} />
		{/if}

		{#if shown === ElementCategory.PlayerAttackCount}
			<RecentGamePlayer1AttackCount onselect={select} />
		{/if}
		{#if shown === ElementCategory.PlayerActionCount}
			<RecentGamePlayer1ActionCount onselect={select} />
		{/if}
		{#if shown === ElementCategory.PlayerOverallStats}
			<RecentGamePlayer1Overall onselect={select} />
		{/if}
		{#if shown === ElementCategory.Highlights}
			<HighlightsSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.WinChance}
			<WinChanceSelect onselect={select} />
		{/if}
		{#if shown === ElementCategory.EdgeStats}
			<EdgeStatsSelect onselect={select} />
		{/if}

		{#if shown === ElementCategory.PlayerMatchAttackCount}
			<CurrentMatchPlayer1AttackCount onselect={select} />
		{/if}
		{#if shown === ElementCategory.PlayerMatchActionCount}
			<CurrentMatchPlayer1ActionCount onselect={select} />
		{/if}
		{#if shown === ElementCategory.PlayerMatchOverallStats}
			<CurrentMatchPlayer1Overall onselect={select} />
		{/if}
		{#if shown === ElementCategory.RecentGameSummary}
			<RecentGame onselect={select} />
		{/if}
		{#if shown === ElementCategory.Game1Summary}
			<Game1Summary onselect={select} />
		{/if}
		{#if shown === ElementCategory.Game2Summary}
			<Game2Summary onselect={select} />
		{/if}
		{#if shown === ElementCategory.Game3Summary}
			<Game3Summary onselect={select} />
		{/if}
		{#if shown === ElementCategory.Game4Summary}
			<Game4Summary onselect={select} />
		{/if}
		{#if shown === ElementCategory.Game5Summary}
			<Game5Summary onselect={select} />
		{/if}
	{/snippet}
</Picker>
