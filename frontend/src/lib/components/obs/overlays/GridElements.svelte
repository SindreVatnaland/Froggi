<script lang="ts">
	import { playersForSlot, scoreForSlot } from '$lib/utils/teams';
	import type { Font, GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { blurPixels, getRelativePixelSize } from '$lib/utils/helper';
	import SlippiRank from './elementRender/SlippiRank.svelte';
	import Custom from './elementRender/Custom.svelte';
	import InGame from './elementRender/InGame.svelte';
	import RecentGame from './elementRender/RecentGame.svelte';
	import RecentMatch from './elementRender/RecentMatch.svelte';
	import Session from './elementRender/Session.svelte';
	import RecentMatchSummary from './elementRender/RecentMatchSummary.svelte';
	import Match from './elementRender/Match.svelte';
	import {
		bingoSession,
		ironManSession,
		ironManCurrentChar,
		currentMatch,
		currentPlayer,
		minigame,
		previewFrozen,
		gameFrame,
		gameScore,
		gameSettings,
		overlays,
		postGame,
		statsScene,
	} from '$lib/utils/store.svelte';
	import { isNil } from 'lodash';
	import { getContext } from 'svelte';
	import { page } from '$lib/utils/pageStore';
	import { isDisallowedInjectedElement } from '$lib/utils/disallowedElements';
	import { drawnFont, shownScene } from '$lib/utils/overlayAssets';
	import { ownFonts } from './CustomFontHandler.svelte';
	import { isTournamentElement } from '$lib/utils/tournament';
	import { getSceneSides } from '$lib/utils/sceneSides.svelte';
	import { hasNoStats, matchChances } from '$lib/utils/minigame';
	import TextElement from './element/TextElement.svelte';
	import {
		BINGO_ELEMENTS,
		PACK_CHARACTER_ELEMENTS,
		PICTURE_ELEMENTS,
		IRONMAN_ELEMENTS,
		MINIGAME_ELEMENTS,
		CUSTOM_ELEMENTS,
		INGAME_ELEMENTS,
		MATCH_ELEMENTS,
		RECENTGAME_ELEMENTS,
		RECENTMATCH_ELEMENTS,
		RECENTMATCHSUMMARY_ELEMENTS,
		SESSION_ELEMENTS,
		SLIPPIRANK_ELEMENTS,
		STRIKING_ELEMENTS,
		TEAM_ELEMENTS,
		FIGHT_STAT_ELEMENTS,
		EDGE_STAT_ELEMENTS,
		WIN_CHANCE_ELEMENTS,
	} from './elementCategories';
	import BingoBoard from './elementRender/BingoBoard.svelte';
	import IronManRoster from './elementRender/IronManRoster.svelte';
	import IronMan from './elementRender/IronMan.svelte';
	import Minigame from './elementRender/Minigame.svelte';
	import PackCharacter from './elementRender/PackCharacter.svelte';
	import Striking from './elementRender/Striking.svelte';
	import Tournament from './elementRender/Tournament.svelte';
	import Teams from './elementRender/Teams.svelte';
	import FightStats from './elementRender/FightStats.svelte';
	import EdgeStats from './elementRender/EdgeStats.svelte';
	import WinChance from './elementRender/WinChance.svelte';
	import HighlightVideo from './elementRender/HighlightVideo.svelte';
	import HighlightReplay from './elementRender/HighlightReplay.svelte';
	import { CustomElement } from '$lib/models/constants/customElement';
	import { STAGE_BEHIND } from '$lib/utils/overlayElementDefaults';
	import { strikeShown } from '$lib/utils/store.svelte';

	interface Props {
		dataItem: GridContentItem;
		preview?: boolean;
		designWidth?: number | undefined;
		designHeight?: number | undefined;
		overlayId?: string | undefined;
		/** Font of the scene this element is drawn in (a pinned preview scene can differ from the live one). */
		sceneFont?: string | undefined;
	}

	let {
		dataItem,
		preview = false,
		designWidth = undefined,
		designHeight = undefined,
		overlayId = undefined,
		sceneFont = undefined
	}: Props = $props();

	let div: HTMLElement = $state()!;
	let innerWidth = $state(0);
	let innerHeight = $state(0);

	const relativeBoarderSize = ([key, value]: [string, string]) => {
		if (!['borderLeft', 'borderRight', 'borderTop', 'borderBottom'].includes(key))
			return [key, value];
		return [
			key,
			`${getRelativePixelSize(
				Number(value.slice(0, -9)),
				scaleH,
				scaleW,
			)}${value.slice(-9)}`,
		];
	};

	const getFont = (id: string | undefined, font: Font | undefined, sceneFont: string | undefined) => {
		if (!id || (!sceneFont && isNil($overlays[id]))) return; // what was copied is in no overlay, and has its scene's font
		const scene = sceneFont || $overlays[id][shownScene($overlays[id], $statsScene) ?? $statsScene]?.font?.family;
		return drawnFont(id, dataItem.id, font?.family, scene, $ownFonts);
	};

	function toKebabCase(str: string) {
		return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
	}
	let scaleW = $derived(designWidth ?? innerWidth);
	let scaleH = $derived(designHeight ?? innerHeight);
	let _overlayId = $derived(overlayId ?? $page.params.overlay);
	let isInjected = $derived(Boolean(getContext('isInjected')));
	let isUsingDisallowedInjectedElement = $derived(isDisallowedInjectedElement(dataItem.elementId));
	let shouldPreview = $derived(!isInjected || (isInjected && !isUsingDisallowedInjectedElement));
	// Previews use placeholder data — except a screenshot of a frozen replay moment (previewFrozen).
	let defaultPreview = $derived(preview && !$previewFrozen);
	let shadowSizeX = $derived(getRelativePixelSize(dataItem?.data.shadow?.x, scaleH, scaleW));
	let shadowSizeY = $derived(getRelativePixelSize(dataItem?.data.shadow?.y, scaleH, scaleW));
	let shadowBlur = $derived(Math.max(0, getRelativePixelSize((dataItem?.data.shadow?.spread ?? 0) - 1, scaleH, scaleW)));
	let shadow = $derived(`drop-shadow(${shadowSizeX}px ${shadowSizeY}px ${shadowBlur}px ${dataItem?.data.shadow?.color ?? '#000000'})`);
	let blur = $derived(blurPixels(dataItem?.data.blur, scaleH, scaleW));
	let stageBehind = $derived(STAGE_BEHIND.has(dataItem.elementId) && !!dataItem.data.stageBehind);
	/** A picture, or a game with its stage behind it, is blurred inside its box: its edge stays sharp. */
	let isPicture = $derived(PICTURE_ELEMENTS.has(dataItem.elementId) || stageBehind);
	/** A game that fills its box hides a shadow without a size, and the filter would draw all of it again with every frame. */
	let hidesShadow = $derived(stageBehind && !shadowSizeX && !shadowSizeY && !shadowBlur);
	let filter = $derived([blur && !isPicture && `blur(${blur}px)`, !hidesShadow && shadow].filter(Boolean).join(' ') || 'none');
	let strokeSize = $derived(getRelativePixelSize(dataItem.data.textStroke.size, scaleH, scaleW));
	let style: GridContentItemStyle = $derived({
		classValue: Object.values(dataItem?.data.class ?? {}).join(' '),
		cssValue: Object.entries(dataItem?.data.css ?? {}).map(relativeBoarderSize).map(([key, value]) => `${toKebabCase(key)}: ${value}`)
			.concat(dataItem?.data.letterSpacing ? `--letter-spacing: ${dataItem.data.letterSpacing / 100}em` : [], dataItem?.data.capitals ? 'text-transform: uppercase' : []).join('; '),
		shadow: `filter: ${shadow};`,
		blur: isPicture ? blur : 0,
		textStroke: `-webkit-text-stroke-width: ${strokeSize}px; -webkit-text-stroke-color: ${dataItem.data.textStroke.color};`,
		transform: `transform: translate(${dataItem.data.transform.translate.x ?? 0}%, ${dataItem.data.transform.translate.y ?? 0}%) scale(${dataItem.data.transform.scale}) rotate(${dataItem.data.transform.rotate ?? 0}deg);`,
	});
	let fontFamily = $derived(getFont(_overlayId, dataItem.data?.font, sceneFont));
	const sides = getSceneSides();
	// Element's own player choice (Styling → Player): Team 1/2 · Player 1/2 in doubles.
	let elementPlayers = $derived(playersForSlot(sides.players, dataItem?.data?.playerSlot));
	// A doubles slot that isn't in this game (Team 1 · Player 2 in singles): show nothing.
	let slotMissing = $derived(!defaultPreview && !!dataItem?.data?.playerSlot && elementPlayers.length === 0);
</script>

<svelte:window bind:innerWidth bind:innerHeight />

<div
	class="w-full h-full"
	style={`${`font-family: ${fontFamily};
	`}; ${style.textStroke};
		${style.transform};
		filter: ${filter};`}
	bind:this={div}
>
	{#if div && shouldPreview && !slotMissing}
		<div class="w-full h-full">
			{#if sides.match && !defaultPreview && hasNoStats(dataItem.elementId, sides.players)}
				<TextElement {style} {dataItem}>–</TextElement>
			{:else if PACK_CHARACTER_ELEMENTS.has(dataItem.elementId)}
				<PackCharacter {dataItem} {defaultPreview} {style} />
			{:else if CUSTOM_ELEMENTS.has(dataItem.elementId)}
				<Custom {dataItem} {style} {defaultPreview} overlayId={_overlayId} />
			{:else if INGAME_ELEMENTS.has(dataItem.elementId)}
				<InGame
					{dataItem}
					{defaultPreview}
					{style}
					gameFrame={$gameFrame}
					gameSettings={$gameSettings}
					currentPlayer={$currentPlayer}
					currentPlayers={elementPlayers}
				/>
			{:else if MATCH_ELEMENTS.has(dataItem.elementId)}
				<Match
					{dataItem}
					{defaultPreview}
					{style}
					gameScore={scoreForSlot($gameScore, dataItem?.data?.playerSlot)}
					gameSettings={$gameSettings}
					currentPlayers={elementPlayers}
				/>
			{:else if RECENTGAME_ELEMENTS.has(dataItem.elementId)}
				<RecentGame
					{dataItem}
					{defaultPreview}
					{style}
					currentPlayer={$currentPlayer}
					postGame={$postGame}
					currentPlayers={elementPlayers}
				/>
			{:else if RECENTMATCH_ELEMENTS.has(dataItem.elementId)}
				<RecentMatch
					{dataItem}
					{defaultPreview}
					{style}
					matchStats={$currentMatch}
					currentPlayer={$currentPlayer}
					currentPlayers={elementPlayers}
				/>
			{:else if RECENTMATCHSUMMARY_ELEMENTS.has(dataItem.elementId)}
				<RecentMatchSummary
					{dataItem}
					{defaultPreview}
					{style}
					recentGames={sides.games}
				/>
			{:else if SLIPPIRANK_ELEMENTS.has(dataItem.elementId)}
				<SlippiRank
					{dataItem}
					{defaultPreview}
					{style}
					currentPlayer={$currentPlayer}
					currentPlayers={elementPlayers}
				/>
			{:else if SESSION_ELEMENTS.has(dataItem.elementId)}
				<Session {dataItem} {defaultPreview} {style} />
			{:else if dataItem.elementId === CustomElement.PostGameHighlightVideo}
				<HighlightVideo {dataItem} {style} {preview} overlayId={_overlayId} />
			{:else if dataItem.elementId === CustomElement.HighlightReplay}
				<HighlightReplay {dataItem} {style} {preview} />
			{:else if WIN_CHANCE_ELEMENTS.has(dataItem.elementId)}
				<WinChance {dataItem} {defaultPreview} {style} allPlayers={sides.players} frame={$gameFrame} score={$gameScore} bestOf={$gameSettings?.matchInfo?.bestOf ?? 3} gameSettings={$gameSettings} matchChances={sides.match && $minigame ? matchChances({ ...$minigame, match: sides.match }) : null} />
			{:else if EDGE_STAT_ELEMENTS.has(dataItem.elementId)}
				<EdgeStats {dataItem} {defaultPreview} {style} currentPlayers={elementPlayers} postGame={$postGame} matchStats={$currentMatch} />
			{:else if FIGHT_STAT_ELEMENTS.has(dataItem.elementId)}
				<FightStats {dataItem} {defaultPreview} {style} currentPlayers={elementPlayers} allPlayers={sides.players} />
			{:else if TEAM_ELEMENTS.has(dataItem.elementId)}
				<Teams {dataItem} {defaultPreview} {style} currentPlayers={elementPlayers} allPlayers={sides.players} />
			{:else if STRIKING_ELEMENTS.has(dataItem.elementId)}
				<Striking {dataItem} {defaultPreview} {style} strikeState={$strikeShown} />
			{:else if isTournamentElement(dataItem.elementId)}
				<Tournament {dataItem} {defaultPreview} {style} />
			{:else if BINGO_ELEMENTS.has(dataItem.elementId)}
				<BingoBoard {preview} {style} session={$bingoSession} />
			{:else if MINIGAME_ELEMENTS.has(dataItem.elementId)}
				<Minigame {dataItem} {preview} {style} />
			{:else if IRONMAN_ELEMENTS.has(dataItem.elementId)}
				{#if dataItem.elementId === CustomElement.IronManRoster}
					<IronManRoster {preview} {style} session={$ironManSession} currentChar={$ironManCurrentChar} />
				{:else}
					<IronMan {dataItem} {preview} {style} session={$ironManSession} currentChar={$ironManCurrentChar} maxIcon={getRelativePixelSize(96, scaleH, scaleW)} />
				{/if}
			{/if}
		</div>
	{/if}
</div>

