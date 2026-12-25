<script lang="ts">
	import type { GridContentItem } from '$lib/models/types/overlay';
	import {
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
		tournament,
	} from '$lib/utils/store.svelte';
	import { startggVisibilityOption } from '$lib/utils/tournament';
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
	import { rankPredictionVisibilityOption } from './visibilityConditions/RankPredictionVisibilityOptions.svelte';
	import { strikeVisibilityOption } from './visibilityConditions/StrikeVisibilityOptions.svelte';
	import { ironManVisibilityOption } from './visibilityConditions/IronManVisibilityOptions.svelte';
	import { controllerVisibilityOption } from './visibilityConditions/ControllerVisibilityOptions.svelte';
	import { watch } from '$lib/utils/watch.svelte';
	interface Props {
		animationIn: Function;
		animationOut: Function;
		dataItem: GridContentItem;
		preview: boolean;
		overlayId?: string | undefined;
		children?: import('svelte').Snippet;
	}

	let {
		animationIn,
		animationOut,
		dataItem,
		preview,
		overlayId = undefined,
		children
	}: Props = $props();

	/** Every condition holds. One without conditions always shows, and so does everything while it is built. */
	const holds = () => {
		const options = dataItem.data.visibility.selectedOptions;
		if (!options?.length || (preview && !$previewFrozen)) return true;
		return options.every((option) => {
			if (
				inGameVisibilityOption(
					option,
					$currentPlayers,
					$gameSettings,
					$gameFrame,
					$gameState,
					$gameScore,
				) ||
				inGamePlayer1VisibilityOption(option, $gameFrame, $currentPlayers) ||
				inGamePlayer2VisibilityOption(option, $gameFrame, $currentPlayers) ||
				doublesVisibilityOption(option, $gameFrame, $currentPlayers, !!$gameSettings?.isTeams, $gameSettings?.stageId) ||
				matchStatsVisibilityOption(option, $gameScore) ||
				postGameVisibilityOption(option, $currentPlayers, $currentPlayer, $postGame, $strikeState) ||
				postGame1SummaryVisibilityOption(
					option,
					$currentPlayers,
					$currentPlayer,
					$recentGames,
				) ||
				postGame2SummaryVisibilityOption(
					option,
					$currentPlayers,
					$currentPlayer,
					$recentGames,
				) ||
				postGame3SummaryVisibilityOption(
					option,
					$currentPlayers,
					$currentPlayer,
					$recentGames,
				) ||
				postGame4SummaryVisibilityOption(
					option,
					$currentPlayers,
					$currentPlayer,
					$recentGames,
				) ||
				postGame5SummaryVisibilityOption(
					option,
					$currentPlayers,
					$currentPlayer,
					$recentGames,
				) ||
				rankVisibilityOption(option, $currentPlayer) ||
				rankPredictionVisibilityOption(option, $currentPlayer, $gameSettings) ||
				sessionVisibilityOption(option, $sessionStats) ||
				strikeVisibilityOption(option, $strikeState) ||
				ironManVisibilityOption(option, $ironManSession) ||
				startggVisibilityOption(option, $tournament, dataItem) ||
				controllerVisibilityOption(option, $gameFrame, $currentPlayers, $currentPlayer, controllerMemory)
			) {
				return true;
			}
			return false;
		});
	};

	// The memory read updates often: only elements with a controller condition re-check on it.
	let usesController = $derived((dataItem?.data?.visibility?.selectedOptions ?? []).some((o) => Object.keys(o ?? {}).some((k) => k.includes(' Controller '))));
	let controllerMemory = $derived(usesController ? $memoryReadController : undefined);

	// Preview test (see previewTestAnimation in store.svelte): hide then show so out + in both play.
	let visible = $derived(holds());
	let lastTest = $previewTestAnimation?.n ?? 0;

	watch(() => $previewTestAnimation, (req) => {
		if (!preview || !req || req.n === lastTest) return;
		lastTest = req.n;
		const matches = (!req.overlayId || !overlayId || req.overlayId === overlayId) && (!req.itemId || req.itemId === dataItem?.id) && (!req.itemIds || req.itemIds.includes(dataItem?.id));
		const { in: appear, out } = dataItem?.data?.visibility ?? {};
		if (!matches || req.only === 'trigger' || !visible || ![appear, out].some((a) => a && a.type !== 'none')) return;
		visible = false;
		setTimeout(() => (visible = true), (Number(out?.options?.delay) || 0) + (Number(out?.options?.duration) || 0) + 300);
	});
</script>

{#if Boolean(visible)}
	<div class="w-full h-full" in:animationIn out:animationOut>
		{@render children?.()}
	</div>
{/if}
