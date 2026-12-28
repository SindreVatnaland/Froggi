import fs from 'fs';
import os from 'os';
import path from 'path';
import { type Db, openHistoryDb, openHistoryReader, gamesSql, runQuery, searchWords, setMeta, storeReplay, toRecentGame } from '../../electron/services/history/historyDb';
import { readReplay } from '../../electron/services/history/historyRows';
import { wholeGame } from '../../electron/services/history/wholeGame';
import { Recording } from '../../frontend/src/lib/utils/viewer/recording';
import { HighlightLibrary } from '../../electron/services/highlightLibrary';
import { MAINS } from '../../electron/services/chat/memory';
import { fillSql } from '../../frontend/src/lib/utils/flowEngine';
import { CHARACTERS, columnsOf, LOOK_UPS, versus } from '../../frontend/src/lib/utils/lookUp';

// Game history for the AI (history.sqlite): sample replays → rows, the my_games view, and the SQL guard.
const SAMPLES = path.join(__dirname, '../sample-games');
const ME = 'FLCD#507'; // the recording player of the direct / unranked sample sets ([W] / [L] in the file names)

let dir: string;
let db: Db;
let reader: Db;
const files: string[] = [];

beforeAll(() => {
	dir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-history-'));
	db = openHistoryDb(path.join(dir, 'history.sqlite'));
	for (const set of fs.readdirSync(SAMPLES)) {
		for (const file of fs.readdirSync(path.join(SAMPLES, set)).filter((f) => f.endsWith('.slp'))) {
			const rel = `${set}/${file}`;
			storeReplay(db, readReplay(path.join(SAMPLES, rel), rel, 1));
			files.push(rel);
		}
	}
	setMeta(db, 'me_code', ME.toLowerCase()); // codes match case-insensitively
	const library = path.join(dir, 'highlights.sqlite');
	new HighlightLibrary(library).save({ at: new Date().toISOString(), playerName: 'Nova', victimName: 'Kite', score: 40 });
	reader = openHistoryReader(path.join(dir, 'history.sqlite'), library);
}, 120_000);

afterAll(() => {
	reader?.close();
	db?.close();
	fs.rmSync(dir, { recursive: true, force: true });
});

describe('game history', () => {
	it('gives the front page the newest games as the person sees them', () => {
		const recent = runQuery(reader, gamesSql(), 10).rows.map(toRecentGame), all = runQuery(reader, gamesSql(), 500).rows.map(toRecentGame);
		expect(recent).toHaveLength(10);
		expect(recent.map((g) => g.at)).toEqual([...all.map((g) => g.at)].sort().reverse().slice(0, 10));
		const set = all.filter((g) => g.path.startsWith('direct-set-1/'));
		expect(set.length).toBeGreaterThan(3);
		for (const g of set) expect([g.path, g.result]).toEqual([g.path, g.path.includes('[W]') ? 'Won' : 'Lost']);
		expect(set[0]).toMatchObject({ mode: 'direct', opponent: expect.any(String), mine: expect.any(Number), theirs: expect.any(Number) });
		expect(all.find((g) => g.mode === 'teams')!.opponent).toContain(' & ');
		// A game that was cut off has no date: it can't be sorted, and the page would break on it.
		const newest = db.prepare('SELECT id, started_at FROM games ORDER BY started_at DESC').get() as { id: number; started_at: string };
		const date = db.prepare('UPDATE games SET started_at = ? WHERE id = ?');
		date.run(null, newest.id);
		expect(runQuery(reader, gamesSql(), 500).rows.map(toRecentGame).filter((g) => !g.at)).toEqual([]);
		date.run(newest.started_at, newest.id);
	});

	it('finds games by who, character, stage, kind and result: every word counts', () => {
		const find = (search: string) => runQuery(reader, gamesSql(searchWords(search).length), 500, searchWords(search)).rows.map(toRecentGame);
		const all = find(' '), lost = find('LOST direct');
		expect([find('nobody at all'), find('100%')]).toEqual([[], []]);
		expect(find('pokemon')).toEqual(all.filter((g) => g.stage === 3));
		expect(find('doubles')).toEqual(all.filter((g) => g.mode === 'teams'));
		expect(lost.length).toBeGreaterThan(0);
		expect(lost).toEqual(all.filter((g) => g.result === 'Lost' && g.mode === 'direct'));
	});

	it('hands a whole replay to the drawn viewer', () => {
		const game = new Recording(), { settings } = game.fill(wholeGame(path.join(SAMPLES, files[0]))) as unknown as { settings: { players: unknown[] } };
		expect(settings.players.length).toBeGreaterThan(1);
		expect([game.first, game.last > 1000, !!game.frame(0)?.players]).toEqual([-123, true, true]);
	});

	it('stores every sample replay once, with a player row per player', () => {
		expect(runQuery(reader, 'SELECT count(*) AS n FROM games', 10).rows[0].n).toBe(files.length);
		const doubles = runQuery(reader, "SELECT player_count, is_teams, mode FROM games WHERE path LIKE 'online-teams-1/%' LIMIT 1", 10).rows[0];
		expect(doubles).toEqual({ player_count: 4, is_teams: 1, mode: 'teams' });
		// Teams games get a winning team (two winners, two losers) — not flagged as warm-ups.
		const teams = runQuery(reader, "SELECT SUM(won = 1) AS w, SUM(won = 0) AS l, SUM(g.is_handwarmer) AS hw FROM players p JOIN games g ON g.id = p.game_id WHERE g.mode = 'teams'", 10).rows[0];
		expect(teams).toEqual({ w: 8, l: 8, hw: 0 });
		// slippi-js has no doubles stats — the history fills the per-player ones (stocks, actions, inputs, damage / KOs)
		// and leaves conversion stats NULL.
		const doublesStats = runQuery(reader, `SELECT SUM(deaths) AS deaths, SUM(kills) AS kills, SUM(damage_dealt) > 0 AS damage,
			SUM(l_cancel_success + l_cancel_fail) > 0 AS lcancels, SUM(inputs_per_minute) > 0 AS inputs, COUNT(openings_per_kill) AS opk
			FROM game_players WHERE is_teams = 1`, 10).rows[0];
		expect(doublesStats).toMatchObject({ damage: 1, lcancels: 1, inputs: 1, opk: 0 });
		expect(Number(doublesStats.deaths)).toBeGreaterThan(0);
		// every KO is credited to someone or was a self-destruct: kills never exceed deaths
		expect(Number(doublesStats.kills)).toBeGreaterThan(0);
		expect(Number(doublesStats.kills)).toBeLessThanOrEqual(Number(doublesStats.deaths));
		expect(runQuery(reader, 'SELECT count(*) AS n FROM players WHERE character IS NULL OR port IS NULL', 10).rows[0].n).toBe(0);
	});

	it('kind: the tie, the sudden death that nobody counts and the tiebreaker, whatever came in first', () => {
		const kinds = () => runQuery(reader, "SELECT DISTINCT path, kind FROM game_players WHERE path LIKE 'offline-set-1/%' ORDER BY path", 10).rows.map((row) => row.kind);
		expect(kinds()).toEqual(['game', 'tie', 'sudden_death', 'tiebreaker']);
		expect(runQuery(reader, "SELECT DISTINCT kind FROM game_players WHERE path NOT LIKE 'offline-set-1/%'", 10).rows).toEqual([{ kind: 'game' }]);
		const tie = 'offline-set-1/Replay 2 [T].slp';
		db.prepare('DELETE FROM games WHERE path = ?').run(tie);
		expect(kinds()).toEqual(['game', 'sudden_death', 'game']);
		storeReplay(db, readReplay(path.join(SAMPLES, tie), tie, 1));
		expect(kinds()).toEqual(['game', 'tie', 'sudden_death', 'tiebreaker']);
	});

	it('re-importing a file replaces it', () => {
		const rel = files[0];
		storeReplay(db, readReplay(path.join(SAMPLES, rel), rel, 2));
		expect(runQuery(reader, 'SELECT count(*) AS n FROM games', 10).rows[0].n).toBe(files.length);
		expect(runQuery(reader, 'SELECT count(*) AS n FROM players WHERE game_id NOT IN (SELECT id FROM games)', 10).rows[0].n).toBe(0);
	});

	it('my_games: the signed-in code\'s singles games, won matches the [W] / [L] file names', () => {
		const rows = runQuery(reader, 'SELECT path, won, my_connect_code, opp_connect_code FROM my_games', 1000).rows;
		expect(rows.length).toBeGreaterThan(0);
		for (const row of rows) {
			expect(row.my_connect_code).toBe(ME);
			expect(row.opp_connect_code).not.toBe(ME);
			const tag = /\[(W|L)\]/.exec(String(row.path))?.[1];
			if (tag && row.won !== null) expect([row.path, row.won]).toEqual([row.path, tag === 'W' ? 1 : 0]);
		}
		// Teams games never show up in my_games.
		expect(rows.some((r) => String(r.path).includes('teams'))).toBe(false);
	});

	it('the characters played most, for what the chat knows about the person', () => {
		const rows = runQuery(reader, MAINS, 3).rows;
		expect(rows.length).toBeGreaterThan(0);
		expect(rows[0]).toEqual({ name: expect.any(String), n: expect.any(Number), every: expect.any(Number) });
		expect(rows.reduce((sum, { n }) => sum + Number(n), 0)).toBeLessThanOrEqual(Number(rows[0].every));
	});

	it('every ready lookup of a flow runs on it, and a name is never read as SQL', () => {
		const opponent = runQuery(reader, 'SELECT opp_connect_code AS code, opp_character AS fighter, count(won) AS games, total(won) AS won FROM my_games GROUP BY 1, 2 ORDER BY 3 DESC', 1).rows[0];
		const look = (sql: string, code: unknown = opponent.code) => {
			const filled = fillSql(sql, { 'state.players.1.connectCode': ME, 'state.players.2.connectCode': code as string });
			return runQuery(reader, filled.sql, 50, filled.values);
		};
		for (const { label, sql } of LOOK_UPS) {
			const { columns, rows } = look(sql);
			expect([label, columns, rows.length]).toEqual([label, columnsOf(sql), 1]);
		}
		expect(look(versus(String(opponent.fighter)).sql).rows[0]).toMatchObject({ games: expect.any(Number), percent: expect.any(Number) });
		const mine = LOOK_UPS[1].sql, all = look(mine).rows[0];
		expect(Number(all.won) + Number(all.lost)).toBeGreaterThan(0);
		expect(look(mine, `${String(opponent.code)}' OR '1'='1`).rows[0]).toEqual({ won: 0, lost: 0 });
		// The best stage is no stage with one lucky game.
		expect(look(LOOK_UPS.find((l) => l.about === 'Best stage')!.sql).rows[0].games).toBeGreaterThan(1);
		// Every character a card can be about is spelled as in the history.
		expect(runQuery(reader, 'SELECT DISTINCT character AS name FROM players', 100).rows.filter(({ name }) => !CHARACTERS.includes(String(name)))).toEqual([]);
	});

	it('the AI can only read: writes, ATTACH and multiple statements are refused', () => {
		expect(() => runQuery(reader, 'DELETE FROM games', 10)).toThrow();
		expect(() => runQuery(reader, "UPDATE meta SET value = 'x'", 10)).toThrow();
		expect(() => runQuery(reader, "ATTACH DATABASE 'other.sqlite' AS o", 10)).toThrow(/ATTACH/);
		expect(() => runQuery(reader, 'SELECT 1; DELETE FROM games', 10)).toThrow();
		expect(() => runQuery(reader, 'CREATE TABLE x (a)', 10)).toThrow();
		const capped = runQuery(reader, 'SELECT * FROM players', 3);
		expect(capped.rows.length).toBe(3);
		expect(capped.truncated).toBe(true);
	});
});
