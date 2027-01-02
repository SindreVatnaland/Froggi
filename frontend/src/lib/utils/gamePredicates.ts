import { STAGE_DATA, Stage } from "../../lib/models/constants/stageData";
import type { GameStartMode, GameStats, Player, PlayerFrameType, ResultOverride } from "../../lib/models/types/slippiData";
import type { GameEndType, GameStartType, PostFrameUpdateType } from '../models/types/slippiTypes';
import { isNil } from "lodash";
import { getTeamWinnerIndex, isTeamsTie } from "./teams";
import { sidesOf, withSides } from "./sides";

/** The settings entry for a port index. `settings.players` skips empty ports (ports 1 + 3 →
 *  [port1, port3]), so array position ≠ playerIndex — always look players up by playerIndex. */
export const findSettingsPlayer = <T extends { playerIndex: number }>(
    players: (T | null | undefined)[] | null | undefined,
    playerIndex: number | null | undefined,
): T | undefined => {
    if (isNil(playerIndex)) return undefined;
    return players?.find((player) => player?.playerIndex === playerIndex) ?? undefined;
}

/** The port somebody who plays now had in the game that `players` are from: by connect code, else the same one. */
export const portIn = (
    players: ({ playerIndex: number; connectCode?: string | null } | null | undefined)[] | null | undefined,
    who: { playerIndex: number; connectCode?: string | null } | null | undefined,
): number | undefined => (who?.connectCode ? players?.find((player) => player?.connectCode === who.connectCode)?.playerIndex : undefined) ?? who?.playerIndex;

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
export const isTimeout = (game: GameStats) => game.gameEnd?.gameEndMethod === TIME;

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

/** Player slot (0 = Player/Team 1, 1 = Player/Team 2) of a port in a game of a set (utils/sides.ts). */
export const getPlayerSlot = (game: GameStats | undefined, playerIndex: number | undefined): number | undefined => {
    const slot = game ? sidesOf(game).findIndex((side) => side.some((player) => player.playerIndex === playerIndex)) : -1;
    return slot < 0 ? undefined : slot;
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

/** Who left loses, however the game stood (singles). */
export const quitResult = (game: GameStats): ResultOverride => {
    const left = getPlayerSlot(game, game.gameEnd.lrasInitiatorIndex ?? undefined);
    return { winnerSlot: left === undefined ? null : left === 0 ? 1 : 0, note: '', quit: true };
}

/** Somebody quit, this side has the point, and the host was asked to verify it. Agreeing is no change: then it is as Froggi found it (null). */
export const hasItForNow = (game: GameStats | undefined, side: 0 | 1 | null): boolean =>
    side !== null && !!game?.resultOverride?.ask && game.resultOverride.winnerSlot === side;

/** The side that won a game of a set: what the host said, else what the game shows. undefined = it doesn't count.
 *  `setGames` = the whole set (a later tiebreaker can unscore one). */
export const getWinnerSide = (game: GameStats | undefined, setGames: (GameStats | undefined)[] = []): 0 | 1 | undefined => {
    if (!game) return undefined;
    if (game.resultOverride) return game.resultOverride.winnerSlot ?? undefined;
    if (isSettledByTiebreaker(game, setGames)) return undefined;
    const team = isHandwarmers(game) ? undefined : getTeamWinnerIndex(game); // by port
    const slot = !game.settings?.isTeams ? getPlayerSlot(game, getWinnerIndex(game)) : game.sides?.swapped && team !== undefined ? 1 - team : team;
    return slot === 0 || slot === 1 ? slot : undefined;
}

/** The game that just ended, with the result the host has given it in the set since ("Edit set"). */
export const withHostResult = (game: GameStats, setGames: GameStats[]): GameStats =>
    setGames.find((g) => g.resultOverride && g.replayPath && g.replayPath === game?.replayPath) ?? game;

/** Which game overlays show as "game n" (1 to 5): of a longer list the last five. */
export const shownGame = (games: unknown[], n: number) => Math.max(0, games.length - 5) + n - 1;

/** Running set score [Player 1 wins, Player 2 wins] — indexed by player slot, not by port. */
export const getGameScore = (recentGames: GameStats[], setGames: GameStats[] = recentGames) => {
    const score = [0, 0];
    for (const game of withSides(recentGames)) {
        const side = getWinnerSide(game, setGames);
        if (side !== undefined) score[side] += 1;
    }
    return score;
}

/** Is `player` ahead in the set score after `game`? */
export const didPlayerWin = (game: GameStats, player: Player): boolean => {
    const slot = getPlayerSlot(game, player.playerIndex) ?? player.playerIndex;
    return (game.score[slot] ?? 0) > (game.score[slot === 0 ? 1 : 0] ?? 0);
}

export const getGameMode = (settings: GameStartType | null): GameStartMode => {
    return settings?.matchInfo?.matchId?.match(/mode\.(\w+)/)?.at(1) as GameStartMode ?? "local";
}

/** What the live game says about each player in a ranked game, by port. Nothing in any other game. */
export const ranksByPort = (settings: GameStartType | null, players: Player[] | null | undefined): Record<number, { rank: string; rating: number }> =>
    Object.fromEntries(getGameMode(settings) !== 'ranked' ? [] : (players ?? []).flatMap(({ playerIndex, rank }) => rank?.current ? [[playerIndex, rank.current]] : []));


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

/** Melee's own sudden death after a tie: nobody counts it, the next game does. */
export const hasGameBombRain = (game: { settings?: Pick<GameStartType, 'gameInfoBlock'> | null }): boolean => !!game.settings?.gameInfoBlock?.bombRainEnabled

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

/** Far out at a side, above or below: where a radar helps. Nobody who is KO'd (0 to 10), out of the game (11) or back on the platform (12, 13). */
export const isOffStage = (player: Partial<PlayerFrameType> | null | undefined, stageId: number | null | undefined): boolean => {
    const zone = isNil(stageId) ? undefined : getOffStageZone(stageId);
    if (!zone || !player?.pre || (player.post?.actionStateId ?? 14) < 14) return false;
    const x = player.pre.positionX ?? 0;
    const y = player.pre.positionY ?? 0;
    return x < zone[0][0] || x > zone[1][0] || y < zone[0][1] || y > zone[1][1];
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

/** A warm-up for sure: under 45 seconds, and hardly a hit. Somebody angry can quit a game that only looks like one (isHandwarmers). */
export const isShortWarmup = (game: GameStats): boolean =>
    isHandwarmers(game) && (game.lastFrame!.frame + 123) / 60 < 45 && game.postGameStats!.overall.every((player) => player.totalDamage < 50);

// Inspired from this https://github.com/Sheepolution/Melee-Ghost-Streamer/blob/7c9dd6662e6c3d2850ccfc29afc805f7a9a4ecf3/app/src/compute.js#L20
export const isHandwarmers = (gameStats: GameStats): boolean => {
    if (isNil(gameStats)) return false;
    if (isNil(gameStats.settings)) return false
    if (isNil(gameStats.postGameStats)) return false
    if (isNil(gameStats.lastFrame)) return false
    if (getGameMode(gameStats.settings) === "ranked") return false;
    // From before Froggi counted anything in doubles: every number is 0, and it was played.
    if (gameStats.settings.isTeams && !gameStats.postGameStats.stocks.length) return false;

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
/** What games[i] of a set was, if it wasn't an ordinary one. A tie scores for nobody, and the next game that somebody wins settles it. */
export function gameKind(games: GameStats[], i: number): 'tie' | 'tiebreaker' | undefined {
	const tied = (game: GameStats) => !game.resultOverride && (isSettledByTiebreaker(game, games) || (isTiedGame(game) && !isLrasEnding(game.gameEnd) && !isHandwarmers(game)));
	const won = (game: GameStats) => getWinnerSide(game, games) !== undefined;
	if (tied(games[i])) return 'tie';
	const before = games.slice(0, i).reverse().find((game) => won(game) || tied(game));
	return won(games[i]) && ((games[i].settings?.matchInfo?.tiebreakerNumber ?? 0) > 0 || (before && tied(before))) ? 'tiebreaker' : undefined;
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
