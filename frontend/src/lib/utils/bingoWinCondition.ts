import type { BingoBoard, BingoControlledLine, BingoTile, BingoWinCondition, BingoWinState } from '../models/types/bingo';

type Owns = (tile: BingoTile) => boolean;
export const isMine: Owns = (tile) => tile.completedBy === 'local' || tile.completedBy === 'both';
export const isTheirs: Owns = (tile) => tile.completedBy === 'opponent' || tile.completedBy === 'both';

/** Lockout and Row Control: whoever has a tile first keeps it. */
export const isExclusive = (wc: BingoWinCondition) => wc === 'lockout' || wc === 'rowcontrol';

const owned = (tiles: BingoTile[], owns: Owns) => new Set(tiles.flatMap((tile, i) => (owns(tile) ? [i] : [])));
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rows = (size: number) => range(size).map((r) => range(size).map((c) => r * size + c));
const columns = (size: number) => range(size).map((c) => range(size).map((r) => r * size + c));
const diagonals = (size: number) => [range(size).map((i) => i * size + i), range(size).map((i) => i * size + size - 1 - i)];
const allLines = (size: number) => [...rows(size), ...columns(size), ...diagonals(size)];

/** Complete rows, columns and diagonals, as tile positions. */
export function completeLines(tiles: BingoTile[], size: number, owns: Owns): number[][] {
	const done = owned(tiles, owns);
	return allLines(size).filter((line) => line.every((i) => done.has(i)));
}

/** How many tiles somebody has in their fullest row, column or diagonal: how close one line is. */
export function fullestLine(tiles: BingoTile[], size: number, owns: Owns): number {
	const done = owned(tiles, owns);
	return Math.max(...allLines(size).map((line) => line.filter((i) => done.has(i)).length));
}

/** Rows and columns held with more than half of their tiles. */
export function controlledLines(tiles: BingoTile[], size: number, owns: Owns): (BingoControlledLine & { tiles: number[] })[] {
	const done = owned(tiles, owns);
	return [
		...rows(size).map((line, index) => ({ type: 'row' as const, index, tiles: line })),
		...columns(size).map((line, index) => ({ type: 'col' as const, index, tiles: line })),
	].filter((line) => line.tiles.filter((i) => done.has(i)).length > size / 2);
}

/** The score that wins: lines, or tiles for Lockout (more than half) and Full Board (every one). */
export function scoreTarget(tileCount: number, wc: BingoWinCondition): number {
	if (wc === 'rowcontrol') return 3;
	if (wc === 'lockout') return Math.floor(tileCount / 2) + 1;
	if (wc === 'full') return tileCount;
	return wc;
}

/** The score of both, and who has won. The only place that knows the rules: the service, the page and the overlays read this. */
export function getWinState({ tiles, size }: Pick<BingoBoard, 'tiles' | 'size'>, wc: BingoWinCondition, solo = false): BingoWinState {
	const target = scoreTarget(tiles.length, wc);
	const side = (owns: Owns) => {
		if (wc === 'rowcontrol') {
			const lines = controlledLines(tiles, size, owns);
			return { score: lines.length, won: lines.length >= target, tiles: [], lines: lines.map(({ type, index }) => ({ type, index })) };
		}
		if (wc === 'lockout' || wc === 'full') {
			const done = [...owned(tiles, owns)], won = done.length >= target;
			return { score: done.length, won, tiles: won ? done : [] };
		}
		const lines = completeLines(tiles, size, owns);
		return { score: lines.length, won: lines.length >= target, tiles: [...new Set(lines.flat())] };
	};
	const mine = side(isMine), theirs = side(isTheirs);
	return {
		localWinTileIndices: mine.tiles,
		oppWinTileIndices: theirs.tiles,
		...(wc === 'rowcontrol' ? { localControlledLines: mine.lines, oppControlledLines: theirs.lines } : {}),
		localScore: mine.score,
		oppScore: solo ? null : theirs.score,
		scoreTarget: target,
		scoreUnit: wc === 'lockout' || wc === 'full' ? 'tiles' : 'lines',
		hasWon: mine.won || theirs.won,
		localWinner: mine.won,
		oppWinner: theirs.won,
	};
}
