import { STAGE_DATA, Stage } from "../../lib/models/constants/stageData";
import type { GameStartMode, GameStats, Player } from "../../lib/models/types/slippiData";
import type { GameEndType, GameStartType, PostFrameUpdateType } from '../models/types/slippiTypes';
import { isNil } from "lodash";
import { getTeamWinnerIndex, isTeamsTie, setReference } from "./teams";

/** The settings entry for a port index. `settings.players` skips empty ports (ports 1 + 3 →
 *  [port1, port3]), so array position ≠ playerIndex — always look players up by playerIndex. */
export const findSettingsPlayer = <T extends { playerIndex: number }>(
    players: (T | null | undefined)[] | null | undefined,
    playerIndex: number | null | undefined,
): T | undefined => {
    if (isNil(playerIndex)) return undefined;
    return players?.find((player) => player?.playerIndex === playerIndex) ?? undefined;
}

/** Which player is "me" in a game that starts: my connect code (online), the only person (against a CPU), the port
 *  of my last game, else the first. The `CurrentPlayer` event comes after `GameSettings`, so its port is the last game's. */
export const findLocalPlayer = <T extends { playerIndex: number; connectCode?: string | null; type?: number | null }>(
    players: (T | null | undefined)[] | null | undefined,
    connectCode: string | null | undefined,
    lastIndex: number | null | undefined,
): T | undefined => {
    const all = (players ?? []).filter((player): player is T => !!player);
    const mine = connectCode ? all.find((player) => player.connectCode === connectCode) : undefined;
    const people = all.filter((player) => player.type !== 1);
    return mine ?? (people.length === 1 ? people[0] : findSettingsPlayer(all, lastIndex)) ?? all[0];
}

/** Winning player's port index (playerIndex), or undefined for ties / handwarmers / no result. */
export const getWinnerIndex = (game: GameStats | undefined): number | undefined => {
    if (!game) return;
    if (isHandwarmers(game)) return;
    if (isTiedGame(game)) return
    const lrasIndex = game.gameEnd.lrasInitiatorIndex ?? -1
    if (lrasIndex >= 0) {
        // The player who did NOT quit wins (singles). Without settings, assume ports 1 + 2.
        const players = game.settings?.players?.filter((player) => player) ?? [];
        if (!players.length) return lrasIndex === 0 ? 1 : 0
        const others = players.filter((player) => player.playerIndex !== lrasIndex);
        return others.length === 1 ? others[0].playerIndex : undefined
    }

    if (game.gameEnd.gameEndMethod === TIME) return timeoutWinnerIndex(game)
    const placements = game.gameEnd.placements ?? [];
    if (placements.filter(placement => placement.position === 0).length >= 2) return
    return placements.find(placement => placement.position === 0)?.playerIndex
}

/** Who won a one on one (minigames). undefined = no result: a tie, a warm-up, a dropped connection. The last stock
 *  decides: leaving right after it is not quitting. */
export const getDuelWinner = (game: GameStats, a: number, b: number): number | undefined => {
    const hasStocks = (index: number) => (game.lastFrame?.players?.[index]?.post?.stocksRemaining ?? 0) > 0;
    if (hasStocks(a) !== hasStocks(b)) return hasStocks(a) ? a : b;
    return game.gameEnd ? getWinnerIndex(game) : undefined;
}

const TIME = 1 // GameEndMethod.TIME

/** Timeout: more stocks wins, then the lower percent as the game SHOWS it (decimals cut off). Equal = tie.
 *  Melee's own placements are ignored here: offline it calls equal stocks a tie whatever the percent
 *  (→ sudden death, which Froggi never stores); the next game counts. Teams: getTeamWinnerIndex, same rule. */
export const timeoutWinnerIndex = (game: GameStats): number | undefined => {
    const players = Object.values(game.lastFrame?.players ?? {})
        .filter((player) => player?.post)
        .map((player) => ({ index: player!.post.playerIndex ?? -1, stocks: player!.post.stocksRemaining ?? 0, percent: Math.trunc(player!.post.percent ?? 0) }))
        .sort((a, b) => b.stocks - a.stocks || a.percent - b.percent)
    const [top, next] = players
    if (!top || top.index < 0) return
    if (next && next.stocks === top.stocks && next.percent === top.percent) return
    return top.index
}

export const isTiedGame = (game: GameStats | undefined | null) => {
    if (!game) return false
    if (game.settings?.isTeams) return isTeamsTie(game)
    if (hasGameBombRain(game)) return true
    if (game.gameEnd?.gameEndMethod === TIME) return timeoutWinnerIndex(game) === undefined
    const placements = game.gameEnd.placements ?? [];
    if (placements.length >= 2 && placements.filter(p => p.position === 0).length >= 2) return true;
    const players = Object.values(game.lastFrame?.players ?? {})
    if (players.every((player) => isNil(player) || player.post.stocksRemaining === 0)) return true
    if (players.every(player => {
        const reference = players[0];
        if (!reference) return false;
        return reference.post.stocksRemaining === player?.post.stocksRemaining && Math.floor(reference.post.percent ?? 0) === Math.floor(player?.post.percent ?? -1)
    })) return true
    return false
}

/** Player slot (0 = Player 1, 1 = Player 2) of a port in a set. Slots follow the set's first game
 *  (players ordered by port); later games match by connect code, so swapping ports mid-set keeps the
 *  score with the player. Offline (no codes) the port decides. */
export const getPlayerSlot = (
    game: GameStats | undefined,
    playerIndex: number | undefined,
    referencePlayers?: ({ playerIndex: number; connectCode?: string } | null | undefined)[],
): number | undefined => {
    const players = game?.settings?.players?.filter((player) => player) ?? [];
    const player = findSettingsPlayer(players, playerIndex);
    if (!player) return undefined;
    const reference = (referencePlayers ?? players).filter((p) => p);
    if (player.connectCode) {
        const byCode = reference.findIndex((p) => p?.connectCode === player.connectCode);
        if (byCode >= 0) return byCode;
    }
    const byPort = reference.findIndex((p) => p?.playerIndex === playerIndex);
    return byPort >= 0 ? byPort : players.indexOf(player);
}

/** Slippi replays a tie as a tiebreaker game: same session, same game number, higher tiebreaker number
 *  (Slippi replay spec). One existing proves the game before it was a tie — whatever its last frame says
 *  (e.g. a timeout that Froggi's percent rule gave to a player). */
export const isSettledByTiebreaker = (game: GameStats | undefined, setGames: (GameStats | undefined)[]): boolean => {
    const info = game?.settings?.matchInfo;
    if (!info?.sessionId || isNil(info.gameNumber)) return false;
    return setGames.some((other) => {
        const o = other?.settings?.matchInfo;
        return !!o && o.sessionId === info.sessionId && o.gameNumber === info.gameNumber && (o.tiebreakerNumber ?? 0) > (info.tiebreakerNumber ?? 0);
    });
}

/** Running set score [Player 1 wins, Player 2 wins] — indexed by player slot, not by port.
 *  `setGames` = the whole set when scoring only its first games (a later tiebreaker can unscore one). */
export const getGameScore = (recentGames: GameStats[], setGames: GameStats[] = recentGames) => {
    // Sides from the set's first game, with the host's swaps (setReference).
    const reference = setReference(recentGames.find((game) => game?.settings?.players?.length)).players;
    // Doubles: score per TEAM slot; teams keep their slot from the set's first game (see teams.ts).
    const firstTeamsGame = recentGames.find((game) => game?.settings?.isTeams && game.settings.players?.length);
    const teamRef = firstTeamsGame ? setReference(firstTeamsGame).teamRef : undefined;
    return recentGames.reduce((score: number[], game: GameStats | undefined) => {
        if (!game) return score
        if (game.resultOverride) {
            const forced = game.resultOverride.winnerSlot
            if (forced === 0 || forced === 1) score[forced] += 1
            return score
        }
        if (isSettledByTiebreaker(game, setGames)) return score
        if (game.settings?.isTeams) {
            const team = getTeamWinnerIndex(game, teamRef)
            if (team === 0 || team === 1) score[team] += 1
            return score
        }
        if (isTiedGame(game)) return score
        const slot = getPlayerSlot(game, getWinnerIndex(game), reference)
        if (isNil(slot) || slot > 1) return score
        score[slot] += 1
        return score
    }, [0, 0])
}

/** Is `player` ahead in the set score after `game`? */
export const didPlayerWin = (game: GameStats, player: Player): boolean => {
    const slot = getPlayerSlot(game, player.playerIndex) ?? player.playerIndex;
    return (game.score[slot] ?? 0) > (game.score[slot === 0 ? 1 : 0] ?? 0);
}

export const getGameMode = (settings: GameStartType | null): GameStartMode => {
    return settings?.matchInfo?.matchId?.match(/mode\.(\w+)/)?.at(1) as GameStartMode ?? "local";
}


export const getComboCount = (postFrame: PostFrameUpdateType | undefined) => {
    if (isNil(postFrame)) return false;
    return postFrame.currentComboCount ?? 0;
};

export const hasStocksRemaining = (
    postFrame: PostFrameUpdateType | undefined,
    stocks: number,
) => {
    if (isNil(postFrame)) return false;
    return (postFrame.stocksRemaining ?? 0) >= stocks;
};

export const isPlayerAlive = (
    postFrame: PostFrameUpdateType | undefined,
) => {
    if (isNil(postFrame)) return false;
    const actionStateId = postFrame?.actionStateId
    const actionStateCounter = postFrame?.actionStateCounter
    const hasStocks = hasStocksRemaining(postFrame, 1)
    if (isNil(actionStateId) || isNil(actionStateCounter)) return;
    return ((actionStateId ?? 0) > 10 || ((actionStateId ?? 0) <= 10 && actionStateCounter != -1)) && hasStocks;
};

export const isPlayerEnteringOnHalo = (
    postFrame: PostFrameUpdateType | undefined,
) => {
    if (isNil(postFrame)) return false;
    return (postFrame.actionStateId ?? 0) === 12;
};

export const hasGameBombRain = (game: GameStats): boolean => {
    if (game.settings?.gameInfoBlock?.bombRainEnabled) return true
    return false
}

export const getBlastZone = (stage: Stage) => {
    const stageData = STAGE_DATA[stage];
    if (!stageData) return;
    const lines = [
        [stageData.leftXBoundary, stageData.lowerYBoundary],
        [stageData.rightXBoundary, stageData.upperYBoundary],
    ]
    return [
        [lines[0][0], lines[0][1]],
        [lines[1][0], lines[1][1]],
    ];
};

export const getOffStageZone = (stage: Stage) => {
    const lines = getBlastZone(stage);
    if (!lines) return;
    const multiplier = 5;
    const width = (lines[1][0] - lines[0][0]);
    const height = (lines[1][1] - lines[0][1]);
    return [
        [lines[0][0] + width / multiplier, lines[0][1] + height / multiplier],
        [lines[1][0] - width / multiplier, lines[1][1] - height / multiplier],
    ];
};

export const isPauseEnabled = (settings: GameStartType) => {
    return (settings.gameInfoBlock?.gameBitfield3 ?? 0) < 142
}

export const isLrasEnding = (gameEnd: GameEndType) => {
    return gameEnd.gameEndMethod == 7
}

/** The set is decided: someone reached the winning score for this best-of (Bo3 → 2, Bo5 → 3). */
export const isSetComplete = (score: number[] | undefined, bestOf: number | undefined) =>
    (score ?? []).some((n) => n >= Math.ceil((bestOf ?? 3) / 2));

/** The game did not finish normally and nobody quit on purpose: a disconnect / dropped connection.
 *  Slippi writes these as No Contest (7) without an LRAS player, or leaves the end unresolved (0). */
export const isDisconnectEnding = (gameEnd: GameEndType | null | undefined) =>
    !!gameEnd && (gameEnd.gameEndMethod === 0 || (gameEnd.gameEndMethod === 7 && (gameEnd.lrasInitiatorIndex ?? -1) < 0))

// Inspired from this https://github.com/Sheepolution/Melee-Ghost-Streamer/blob/7c9dd6662e6c3d2850ccfc29afc805f7a9a4ecf3/app/src/compute.js#L20
export const isHandwarmers = (gameStats: GameStats): boolean => {
    if (isNil(gameStats)) return false;
    if (isNil(gameStats.settings)) return false
    if (isNil(gameStats.postGameStats)) return false
    if (isNil(gameStats.lastFrame)) return false
    if (getGameMode(gameStats.settings) === "ranked") return false;

    let weight = 0;

    const startStocks = gameStats.settings.players[0]?.startStocks ?? 4;

    if (gameStats.postGameStats.overall.every(t => t.totalDamage < 50)) {
        weight += 1;
    } else {
        weight -= 1;
    }

    if (isPauseEnabled(gameStats.settings)) {

        if (isLrasEnding(gameStats.gameEnd)) {
            weight += 1;
        } else {
            // If this was handwarmers it's weird that they didn't use lras
            weight -= 1;
        }


        // Checking if the lras was not for the last stock: every player (singles or doubles) has used fewer
        // than startStocks - 1 stocks (stock entries count the one they are on).
        const used = (playerIndex: number) => gameStats.postGameStats!.stocks.filter((stock) => stock.playerIndex === playerIndex).length;
        const players = gameStats.settings.players.filter((player) => player);
        if (players.every((player) => used(player.playerIndex) < startStocks - 1)) {
            weight += 2;
        }
    } else {
        if (startStocks > 2) {
            if (gameStats.postGameStats.overall.every(t => t.killCount <= 1)) {
                weight += 1;
            }
        }
    }

    if (startStocks > 2) {
        // Check if the game's duration was less than 45 seconds
        if ((gameStats.lastFrame.frame + 123) / 60 < 45) {
            weight += 1;
        }
    }

    return weight >= 2;
}
/** Which set side (0 = Player/Team 1) won games[i], from the stored set scores (works for doubles too). */
export function gameWinnerSlot(games: { score?: number[] | null }[], i: number): 0 | 1 | undefined {
	const now = games[i]?.score;
	if (!now || i < 0) return undefined;
	const before = (i > 0 ? games[i - 1]?.score : undefined) ?? [0, 0];
	if ((now[0] ?? 0) > (before[0] ?? 0)) return 0;
	if ((now[1] ?? 0) > (before[1] ?? 0)) return 1;
	return undefined;
}
