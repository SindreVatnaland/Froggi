<script lang="ts">
	import type { GridContentItem } from '$lib/models/types/overlay';
	import {
		localEmitter,
		previewTestAnimation,
		previewFrozen,
		gameFrame,
		gameState,
		gameSettings,
		currentPlayers,
		currentPlayer,
		gameScore,
		postGame,
		recentGames,
		sessionStats,
		strikeState,
		ironManSession,
		memoryReadController,
	} from '$lib/utils/store.svelte';
	import { onMount } from 'svelte';
	import { inGameVisibilityOption } from './visibilityConditions/InGameVisibilityOptions.svelte';
	import { inGamePlayer1VisibilityOption } from './visibilityConditions/InGamePlayer1VisibilityOptions.svelte';
	import { inGamePlayer2VisibilityOption } from './visibilityConditions/InGamePlayer2VisibilityOptions.svelte';
	import { doublesVisibilityOption } from '$lib/utils/doublesConditions';
	import { postGameVisibilityOption } from './visibilityConditions/PostGameVisibilityOptions.svelte';
	import { postGame1SummaryVisibilityOption } from './visibilityConditions/PostGame1SummaryVisibilityOptions.svelte';
	import { postGame2SummaryVisibilityOption } from './visibilityConditions/PostGame2SummaryVisibilityOptions.svelte';
	import { postGame3SummaryVisibilityOption } from './visibilityConditions/PostGame3SummaryVisibilityOptions.svelte';
	import { postGame4SummaryVisibilityOption } from './visibilityConditions/PostGame4SummaryVisibilityOptions.svelte';
	import { postGame5SummaryVisibilityOption } from './visibilityConditions/PostGame5SummaryVisibilityOptions.svelte';
	import { sessionVisibilityOption } from './visibilityConditions/SessionVisibilityOptions.svelte';
	import { matchStatsVisibilityOption } from './visibilityConditions/MatchStatsVisibilityOptions.svelte';
	import { rankVisibilityOption } from './visibilityConditions/RankVisibilityOptions.svelte';
	import { InGameState } from '$lib/models/enum';
	import type { FrameEntryType } from '../../../../../models/types/slippiTypes';
	import {
		CurrentPlayer,
		GameStartTypeExtended,
		GameStats,
		Player,
		SessionStats,
	} from '$lib/models/types/slippiData';
	import { rankPredictionVisibilityOption } from './visibilityConditions/RankPredictionVisibilityOptions.svelte';
	import { strikeVisibilityOption } from './visibilityConditions/StrikeVisibilityOptions.svelte';
	import { ironManVisibilityOption } from './visibilityConditions/IronManVisibilityOptions.svelte';
	import { controllerVisibilityOption } from './visibilityConditions/ControllerVisibilityOptions.svelte';
	import type { PlayerController } from '$lib/models/types/controller';
	import type { IronManSession } from '$lib/models/types/ironman';
	import type { StrikeState } from '$lib/models/types/stageStriking';
	export let animationIn: Function;
	export let animationOut: Function;
	export let dataItem: GridContentItem;
	export let preview: boolean;
	export let edit: boolean = false;
	export let isDemo: boolean = false;
	export let overlayId: string | undefined = undefined;

	let visible = true;
	const updateVisibilityValue = (
		dataItem: GridContentItem,
		gameSettings: GameStartTypeExtended,
		gameState: InGameState,
		gameScore: number[],
		gameFrame: FrameEntryType | null | undefined,
		postGame: GameStats,
		recentGames: GameStats[],
		currentPlayer: CurrentPlayer | undefined,
		currentPlayers: Player[],
		sessionStats: SessionStats | undefined,
		strikeStateVal: StrikeState | undefined,
		ironMan: IronManSession | null,
		memory: PlayerController | undefined,
	) => {
		// Previews show everything — except a screenshot of a frozen replay moment, which applies the conditions.
		if (edit || (preview && !$previewFrozen)) return true;

		const options = dataItem.data.visibility.selectedOptions;

		if (!options || options.length === 0) {
			return false;
		}

		visible = options.every((option) => {
			if (
				inGameVisibilityOption(
					option,
					currentPlayers,
					gameSettings,
					gameFrame,
					gameState,
					gameScore,
				) ||
				inGamePlayer1VisibilityOption(option, gameFrame, currentPlayers) ||
				inGamePlayer2VisibilityOption(option, gameFrame, currentPlayers) ||
				doublesVisibilityOption(option, gameFrame, currentPlayers, !!gameSettings?.isTeams, gameSettings?.stageId) ||
				matchStatsVisibilityOption(option, gameScore) ||
				postGameVisibilityOption(option, currentPlayers, currentPlayer, postGame) ||
				postGame1SummaryVisibilityOption(
					option,
					currentPlayers,
					currentPlayer,
					recentGames,
				) ||
				postGame2SummaryVisibilityOption(
					option,
					currentPlayers,
					currentPlayer,
					recentGames,
				) ||
				postGame3SummaryVisibilityOption(
					option,
					currentPlayers,
					currentPlayer,
					recentGames,
				) ||
				postGame4SummaryVisibilityOption(
					option,
					currentPlayers,
					currentPlayer,
					recentGames,
				) ||
				postGame5SummaryVisibilityOption(
					option,
					currentPlayers,
					currentPlayer,
					recentGames,
				) ||
				rankVisibilityOption(option, currentPlayer) ||
				rankPredictionVisibilityOption(option, currentPlayer, gameSettings) ||
				sessionVisibilityOption(option, sessionStats) ||
				strikeVisibilityOption(option, strikeStateVal) ||
				ironManVisibilityOption(option, ironMan) ||
				controllerVisibilityOption(option, gameFrame, currentPlayers, currentPlayer, memory)
			) {
				return true;
			}
			return false;
		});
	};

	// The memory read updates often: only elements with a controller condition re-check on it.
	$: usesController = (dataItem?.data?.visibility?.selectedOptions ?? []).some((o) => Object.keys(o ?? {}).some((k) => k.includes(' Controller ')));
	$: controllerMemory = usesController ? $memoryReadController : undefined;

	$: {
		updateVisibilityValue(
			dataItem,
			$gameSettings,
			$gameState,
			$gameScore,
			$gameFrame,
			$postGame,
			$recentGames,
			$currentPlayer,
			$currentPlayers,
			$sessionStats,
			$strikeState,
			$ironManSession,
			controllerMemory,
		);
	}

	const toggleVisibility = () => {
		visible = !visible;
	};

	onMount(() => {
		if (isDemo) {
			$localEmitter.on('TestVisibilityTrigger', toggleVisibility);
			return () => $localEmitter.off('TestVisibilityTrigger', toggleVisibility);
		}
	});

	// Preview test (see previewTestAnimation in store.svelte): hide then show so out + in both play.
	let lastTest = $previewTestAnimation?.n ?? 0;
	$: if (preview && $previewTestAnimation && $previewTestAnimation.n !== lastTest) {
		const req = $previewTestAnimation;
		lastTest = req.n;
		const matches = (!req.overlayId || !overlayId || req.overlayId === overlayId) && (!req.itemId || req.itemId === dataItem?.id) && (!req.itemIds || req.itemIds.includes(dataItem?.id));
		const { in: appear, out } = dataItem?.data?.visibility ?? {};
		if (matches && visible && [appear, out].some((a) => a && a.type !== 'none')) {
			visible = false;
			setTimeout(() => (visible = true), (Number(out?.options?.delay) || 0) + (Number(out?.options?.duration) || 0) + 300);
		}
	}
</script>

{#if edit}
	<div class="w-full h-full absolute top-0 left-0">
		<slot />
	</div>
{:else if Boolean(visible)}
	<div class="w-full h-full" in:animationIn|local out:animationOut|local>
		<slot />
	</div>
{/if}
