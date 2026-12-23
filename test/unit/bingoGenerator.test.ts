import { generateBoard, generateReplacementTile } from '../../frontend/src/lib/utils/bingoGenerator';
import { CHALLENGE_DEFINITIONS, CHALLENGE_MAP, KILL_METHOD_CHALLENGES } from '../../frontend/src/lib/models/constants/bingoChallenges';
import type { BingoBoard, BingoDifficulty, BingoSettings } from '../../frontend/src/lib/models/types/bingo';

const DIFFICULTIES: BingoDifficulty[] = ['easy', 'medium', 'hard'];
const boards = ([3, 4, 5] as const).flatMap((boardSize) => DIFFICULTIES.map((difficulty) => [boardSize, difficulty] as const));

function checkRules({ tiles, difficulty }: BingoBoard) {
	const ids = tiles.map((tile) => tile.challengeId);
	for (const id of ids) {
		const def = CHALLENGE_MAP.get(id)!;
		expect(ids.filter((other) => other === id).length).toBeLessThanOrEqual(def.maxPerBoard ?? 1);
		expect(ids.filter((other) => def.excludeWith?.includes(other))).toEqual([]);
		expect(def.availableDifficulties ?? DIFFICULTIES).toContain(difficulty);
	}
	expect(ids.filter((id) => KILL_METHOD_CHALLENGES.has(id)).length).toBeLessThanOrEqual(Math.ceil(tiles.length * 0.4));
	expect(new Set(tiles.map((tile) => tile.label)).size).toBe(tiles.length);
	expect(tiles.map((tile) => tile.label + tile.description).join()).not.toMatch(/undefined|NaN|[–—]/);
}

describe('Bingo boards', () => {
	it.each(boards)('%i, %s: always full and by the rules, also after chat rerolls every tile', (boardSize, difficulty) => {
		for (let run = 0; run < 100; run++) {
			const board = generateBoard({ boardSize, difficulty } as BingoSettings);
			expect(board.tiles.filter(Boolean)).toHaveLength(boardSize ** 2);
			checkRules(board);
			for (const [i, tile] of board.tiles.entries()) {
				board.tiles[i] = generateReplacementTile(board, tile)!;
				expect(board.tiles[i].challengeId).not.toBe(tile.challengeId);
			}
			checkRules(board);
		}
	});

	it('has the new challenges on the difficulties they are for', () => {
		const on = (difficulty: BingoDifficulty) => CHALLENGE_DEFINITIONS.filter((def) => def.availableDifficulties?.includes(difficulty)).map((def) => def.id);
		const both = ['win_no_shield', 'win_no_grab', 'finish_spike', 'finish_falcon_punch', 'finish_warlock_punch'];
		expect(on('easy')).toEqual([]);
		expect(on('medium')).toEqual(expect.arrayContaining(both));
		expect(on('hard')).toEqual(expect.arrayContaining([...both, 'win_aerials_only', 'win_no_jump', 'four_stock_opponent']));
		expect(on('medium').filter((id) => ['win_aerials_only', 'win_no_jump', 'four_stock_opponent'].includes(id))).toEqual([]);
	});
});
