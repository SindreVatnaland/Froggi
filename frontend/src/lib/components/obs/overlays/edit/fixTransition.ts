import { CustomElement } from "$lib/models/constants/customElement";
import { AnimationTrigger } from "$lib/models/types/animationOption";
import type { GridContentItem } from "$lib/models/types/overlay";
import { Animation } from "$lib/models/enum";
import { triggerAnimations } from "$lib/utils/elementTriggers";
import { cloneDeep } from "lodash";

export function fixTransition(item: GridContentItem) {
    let newItem: GridContentItem = { ...item }
    newItem = forceApplyTransitions(newItem)
    return newItem
}

const forceApplyTransitions = (item: GridContentItem): GridContentItem => {
    let newItem = cloneDeep(item);

    newItem = fixInGameSlippiSessionTransition(newItem)
    newItem = fixMatchTransition(newItem)
    newItem = fixSlippiSessionTransition(newItem)
    newItem = fixSlippiStatsTransition(newItem)
    // No animation = no waiting either (a new element has a wait ready for when one is chosen).
    for (const { in: appear, out } of triggerAnimations(newItem.data))
        for (const animation of [appear, out])
            if (animation?.type === Animation.None) animation.options.delay = animation.options.duration = 0;
    return newItem;
}

const fixMatchTransition = (item: GridContentItem) => {
    if (
        [
            CustomElement.MatchBestOf,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.MatchBestOfChange] = true;
    }
    if (
        [
            CustomElement.MatchGameMode,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.MatchGameModeChange] = true;
    }
    if (
        [
            CustomElement.MatchPlayer1Score,
            CustomElement.CurrentSetGameRecentPlayer1Score,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.MatchPlayer1ScoreChange] = true;
    }
    if (
        [
            CustomElement.MatchPlayer2Score,
            CustomElement.CurrentSetGameRecentPlayer2Score,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.MatchPlayer2ScoreChange] = true;
    }

    return item
}

const fixInGameSlippiSessionTransition = (item: GridContentItem) => {
    if (
        [
            CustomElement.InGameCurrentPlayerCharacterIcon,
            CustomElement.InGameCurrentPlayerCharacterRenderLeft,
            CustomElement.InGameCurrentPlayerCharacterRenderRight,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.InGameCurrentPlayerCharacterChange] = true;
    }
    if (
        [
            CustomElement.InGamePlayer1CharacterIcon,
            CustomElement.InGamePlayer1CharacterRenderLeft,
            CustomElement.InGamePlayer1CharacterRenderRight,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.InGamePlayer1CharacterChange] = true;
    }
    if (
        [
            CustomElement.InGamePlayer2CharacterIcon,
            CustomElement.InGamePlayer2CharacterRenderLeft,
            CustomElement.InGamePlayer2CharacterRenderRight,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.InGamePlayer2CharacterChange] = true;
    }

    return item
}

const fixSlippiSessionTransition = (item: GridContentItem) => {
    if (
        [
            CustomElement.SessionGameNumber,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SessionGames] = true;
    }
    if (
        [
            CustomElement.SessionWins,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SessionWins] = true;
    }
    if (
        [
            CustomElement.SessionLosses,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SessionLosses] = true;
    }
    if (
        [
            CustomElement.SessionRating,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SessionRating] = true;
    }

    return item
}

const fixSlippiStatsTransition = (item: GridContentItem) => {
    if (
        [
            CustomElement.MatchPlayer1Tag,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.MatchPlayer1TagChange] = true;
    }
    if (
        [
            CustomElement.MatchPlayer2Tag,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.MatchPlayer2TagChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankPlayer1ConnectCode,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankPlayer1ConnectCodeChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankPlayer2ConnectCode,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankPlayer2ConnectCodeChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankPlayer1Rating,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankPlayer1RatingChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankPlayer2Rating,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankPlayer2RatingChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankPlayer1RankIcon,
            CustomElement.SlippiRankPlayer1RankText,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankPlayer1RankChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankPlayer2RankIcon,
            CustomElement.SlippiRankPlayer2RankText,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankPlayer2RankChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankCurrentPlayerRankIcon,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankStatsRankChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankCurrentPlayerRankText,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankStatsRankChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankCurrentPlayerRating,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankStatsRatingChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankCurrentPlayerWins,
            CustomElement.SlippiRankCurrentPlayerWinsPercent,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankStatsWinsChange] = true;
    }
    if (
        [
            CustomElement.SlippiRankCurrentPlayerLosses,
            CustomElement.SlippiRankCurrentPlayerLossesPercent,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankStatsLossesChange] = true;
    }

    if (
        [
            CustomElement.SlippiRankChangeRatingDifference,
        ].includes(item.elementId)
    ) {
        item.data.animationTrigger.selectedOptions[AnimationTrigger.SlippiRankStatsRatingDifferenceChange] = true;
    }


    return item
}