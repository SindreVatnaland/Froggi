<script lang="ts">
	import type { GridContentItem } from '$lib/models/types/overlay';
	import {
		previewTestAnimation,
		previewFrozen,
		gameFrame,
		gameState,
		gameSettings,
		currentPlayer,
		gameScore,
		postGame,
		sessionStats,
		strikeShown,
		bingoSession,
		ironManSession,
		minigame,
		friendGame,
		memoryReadController,
		tournament,
		sharedValues,
	} from '$lib/utils/store.svelte';
	import { startggVisibilityOption } from '$lib/utils/tournament';
	import { withHostResult } from '$lib/utils/gamePredicates';
	import { getSceneSides } from '$lib/utils/sceneSides.svelte';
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
	import { ratingVisibilityOption } from '$lib/utils/ratingAtStake';
	import { strikeVisibilityOption } from './visibilityConditions/StrikeVisibilityOptions.svelte';
	import { minigameVisibilityOption } from './visibilityConditions/MinigameVisibilityOptions.svelte';
	import { controllerVisibilityOption } from './visibilityConditions/ControllerVisibilityOptions.svelte';
	import { sharedTokens } from '$lib/utils/sharedValues';
	import { usesValues, valueVisibilityOption } from '$lib/utils/valueConditions';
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

	const sides = getSceneSides();
	const lastGame = $derived(withHostResult($postGame, sides.games));
	/** Every condition holds. One without conditions always shows, and so does everything while it is built. */
	const holds = () => {
		const options = dataItem.data.visibility.selectedOptions;
		if (!options?.length || (preview && !$previewFrozen)) return true;
		return options.every((option) => {
			if (
				inGameVisibilityOption(
					option,
					sides.players,
					$gameSettings,
					$gameFrame,
					$gameState,
					$gameScore,
				) ||
				inGamePlayer1VisibilityOption(option, $gameFrame, sides.players) ||
				inGamePlayer2VisibilityOption(option, $gameFrame, sides.players) ||
				doublesVisibilityOption(option, $gameFrame, sides.players, !!$gameSettings?.isTeams, $gameSettings?.stageId) ||
				matchStatsVisibilityOption(option, $gameScore) ||
				postGameVisibilityOption(option, sides.players, $currentPlayer, lastGame, $strikeShown, sides.match) ||
				postGame1SummaryVisibilityOption(
					option,
					sides.players,
					$currentPlayer,
					sides.games,
				) ||
				postGame2SummaryVisibilityOption(
					option,
					sides.players,
					$currentPlayer,
					sides.games,
				) ||
				postGame3SummaryVisibilityOption(
					option,
					sides.players,
					$currentPlayer,
					sides.games,
				) ||
				postGame4SummaryVisibilityOption(
					option,
					sides.players,
					$currentPlayer,
					sides.games,
				) ||
				postGame5SummaryVisibilityOption(
					option,
					sides.players,
					$currentPlayer,
					sides.games,
				) ||
				rankVisibilityOption(option, $currentPlayer) ||
				ratingVisibilityOption(option, $currentPlayer, sides.players, $gameSettings?.matchInfo?.mode) ||
				sessionVisibilityOption(option, $sessionStats) ||
				strikeVisibilityOption(option, $strikeShown) ||
				minigameVisibilityOption(option, $bingoSession, $ironManSession, $minigame, friendPlays) ||
				startggVisibilityOption(option, $tournament, dataItem) ||
				controllerVisibilityOption(option, $gameFrame, sides.players, $currentPlayer, controllerMemory) ||
				(!!values && valueVisibilityOption(option, values))
			) {
				return true;
			}
			return false;
		});
	};

	// Their game comes 30 times a second: only that it runs is news here.
	let friendPlays = $derived(!!$friendGame);
	// The memory read updates often: only elements with a controller condition re-check on it.
	let usesController = $derived((dataItem?.data?.visibility?.selectedOptions ?? []).some((o) => Object.keys(o ?? {}).some((k) => k.includes(' Controller '))));
	let controllerMemory = $derived(usesController ? $memoryReadController : undefined);

	/** The person's values as {{keys}}, for an element that asks for one. */
	let values = $derived(usesValues(dataItem?.data?.visibility?.selectedOptions) ? sharedTokens($sharedValues) : undefined);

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
