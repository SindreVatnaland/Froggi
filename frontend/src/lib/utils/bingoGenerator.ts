import {
	CHALLENGE_DEFINITIONS,
	CHALLENGE_MAP,
	KILL_METHOD_CHALLENGES,
	CHARACTER_CHALLENGES,
	resolveTarget,
	PLAYABLE_CHARACTER_IDS,
	CHARACTER_NAMES,
	type ChallengeDefinition,
} from '../models/constants/bingoChallenges';
import type { BingoBoard, BingoTile, BingoChallengeId, BingoDifficulty, BingoSettings } from '../models/types/bingo';

const CHALLENGE_CATEGORY: Partial<Record<BingoChallengeId, string>> = {
	win_with_character:      'character',
	win_in_a_row:            'win',
	win_games_total:         'win',
	win_low_damage:          'win',
	combo_damage:            'damage',
	same_move_kills:         'kill_method',
	no_smash_win:            'execution',
	win_no_shield:           'execution',
	win_no_grab:             'execution',
	win_aerials_only:        'execution',
	win_no_jump:             'execution',
	finish_spike:            'kill_method',
	finish_falcon_punch:     'kill_method',
	finish_warlock_punch:    'kill_method',
	rest_kill:               'kill_method',
	falcon_punch_kill:       'kill_method',
	warlock_punch_kill:      'kill_method',
	gwm_judge_kill:          'kill_method',
	peach_turnip_hold:       'execution',
	yoshi_egg_lay:           'execution',
	four_stock_opponent:     'win',
	win_under_90s:           'win',
	zero_death:              'execution',
	lcancel_rate:            'execution',
	wall_tech:               'execution',
	deal_damage_game:        'damage',
	stocks_under_percent:    'damage',
	blast_zone_direction:    'blast_zone',
	star_ko:                 'blast_zone',
	screen_ko:               'blast_zone',
	same_blast_zone_game:    'blast_zone',
	all_blast_zones_game:    'blast_zone',
	spike_meteor_total:      'kill_method',
	spike_meteor_single_game:'kill_method',
	spike_diverse_moves:     'kill_method',
	kill_per_stock_diverse:  'kill_method',
	kill_fsmash:             'kill_method',
	kill_usmash:             'kill_method',
	kill_nair:               'kill_method',
	kill_fair:               'kill_method',
	kill_bair:               'kill_method',
	kill_uair:               'kill_method',
	kill_dair:               'kill_method',
	kill_neutral_b:          'kill_method',
	kill_side_b:             'kill_method',
	kill_up_b:               'kill_method',
	kill_throw:              'kill_method',
};

export function generateBoard(settings: BingoSettings): BingoBoard {
	const { boardSize, difficulty } = settings;
	const totalTiles = boardSize * boardSize;

	const tiles = pickChallenges(totalTiles, difficulty);

	return {
		id: uid(),
		size: boardSize,
		tiles,
		difficulty,
		createdAt: Date.now(),
	};
}

function buildPool(difficulty: BingoDifficulty): ChallengeDefinition[] {
	const pool: ChallengeDefinition[] = [];
	for (const def of CHALLENGE_DEFINITIONS) {
		if (def.availableDifficulties && !def.availableDifficulties.includes(difficulty)) continue;
		const copies = def.maxPerBoard ?? 1;
		for (let i = 0; i < copies; i++) {
			pool.push(def);
		}
	}
	shuffle(pool);
	return pool;
}

function pickChallenges(count: number, difficulty: BingoDifficulty): BingoTile[] {
	const pool = buildPool(difficulty);
	// The characters first, so that every board has them.
	const isCharacter = (def: ChallengeDefinition) => CHARACTER_CHALLENGES.has(def.id);
	const selected: BingoTile[] = [];
	for (const def of [...pool.filter(isCharacter), ...pool.filter((def) => !isCharacter(def))]) {
		if (selected.length >= count) break;
		if (fits(def, selected, count)) selected.push(createTile(def, difficulty, selected));
	}
	return spreadByCategory(selected);
}

/** A new challenge for the place of `replaced`, by the same rules as a whole board. */
export function generateReplacementTile({ tiles, difficulty }: BingoBoard, replaced: BingoTile): BingoTile | undefined {
	const others = tiles.filter((tile) => tile !== replaced);
	const def = buildPool(difficulty).find((def) => def.id !== replaced.challengeId && fits(def, others, tiles.length));
	return def && createTile(def, difficulty, others);
}

/** May this challenge join these tiles, on a board of `count`? */
function fits(def: ChallengeDefinition, tiles: BingoTile[], count: number): boolean {
	const ids = tiles.map((tile) => tile.challengeId);
	if (ids.filter((id) => id === def.id).length >= (def.maxPerBoard ?? 1)) return false;
	if (ids.some((id) => def.excludeWith?.includes(id) || CHALLENGE_MAP.get(id)?.excludeWith?.includes(def.id))) return false;
	// Max ~40% of the board as kill-method tiles to preserve variety
	return !KILL_METHOD_CHALLENGES.has(def.id) || ids.filter((id) => KILL_METHOD_CHALLENGES.has(id)).length < Math.ceil(count * 0.4);
}

function createTile(def: ChallengeDefinition, difficulty: BingoDifficulty, others: BingoTile[]): BingoTile {
	let { target, percent } = resolveTarget(def, difficulty);

	// 90%+ L-cancel rate is already hard — only require 1 game
	if (def.id === 'lcancel_rate' && (percent ?? 0) >= 90) target = 1;

	const params: BingoTile['params'] = {
		difficulty,
		target,
		...(percent !== undefined ? { percent } : {}),
	};
	const same = others.filter((tile) => tile.challengeId === def.id).map((tile) => tile.params);

	// Direction for blast_zone_direction — alternate left/right
	if (def.id === 'blast_zone_direction') params.direction = same.some(({ direction }) => direction === 'left') ? 'right' : 'left';

	// Character for win_with_character — pick a random unused character
	if (def.id === 'win_with_character') {
		const available = PLAYABLE_CHARACTER_IDS.filter((id) => !same.some(({ characterId }) => characterId === id));
		params.characterId = available[Math.floor(Math.random() * available.length)];
		params.characterName = CHARACTER_NAMES[params.characterId];
	}

	const labelParams = { target, percent, direction: params.direction, characterName: params.characterName };
	return {
		instanceId: uid(),
		challengeId: def.id,
		label: def.label(labelParams),
		description: def.description(labelParams),
		params,
		progress: 0,
		target,
		completed: false,
		completedBy: null,
		hasProgress: def.hasProgress,
	};
}

function spreadByCategory(tiles: BingoTile[]): BingoTile[] {
	const n = tiles.length;
	const groups = new Map<string, BingoTile[]>();
	for (const tile of tiles) {
		const cat = CHALLENGE_CATEGORY[tile.challengeId] ?? 'other';
		if (!groups.has(cat)) groups.set(cat, []);
		groups.get(cat)!.push(tile);
	}
	for (const group of groups.values()) shuffle(group);

	// Shuffle category order so the same category doesn't always get column 0
	const lists = [...groups.values()];
	shuffle(lists);

	// Build a flat round-robin sequence (same-category items spaced ~numCategories apart)
	const sequence: BingoTile[] = [];
	let i = 0;
	while (sequence.length < n) {
		for (const list of lists) {
			if (i < list.length) {
				sequence.push(list[i]);
				if (sequence.length >= n) break;
			}
		}
		i++;
	}

	// Scatter using a stride coprime to n (7 is coprime to 9, 16, and 25).
	// Pure round-robin maps sequence[k] → grid position k, which on a 5-wide
	// board places every Nth item in the same column. The stride breaks that.
	const result = new Array<BingoTile>(n);
	let pos = 0;
	for (let j = 0; j < n; j++) {
		result[pos] = sequence[j];
		pos = (pos + 7) % n;
	}
	return result;
}

function uid(): string {
	return `b${Math.random().toString(36).slice(-8)}`;
}

function shuffle<T>(arr: T[]): void {
	for (let i = arr.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[arr[i], arr[j]] = [arr[j], arr[i]];
	}
}
