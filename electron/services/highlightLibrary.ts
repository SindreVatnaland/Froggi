import { Database, type Db } from './history/historyDb';
import type { Column } from './history/historyRows';
import type { LibraryHighlight, LibraryPage, LibraryQuery } from '../../frontend/src/lib/models/types/highlight';

/** The table `highlights` for the AI too (get_game_history_schema). Ids of files, never a path: that has the name of the person in it. */
export const LIBRARY_COLUMNS: (Column & { name: keyof LibraryHighlight })[] = [
	{ name: 'id', type: 'INTEGER', description: '' },
	{ name: 'at', type: 'TEXT', description: 'When it happened (ISO 8601, UTC).' },
	{ name: 'score', type: 'REAL', description: 'The points the flow gave it.' },
	{ name: 'starred', type: 'INTEGER', description: '1 = the person starred it.' },
	{ name: 'playerName', type: 'TEXT', description: 'Who did it.' },
	{ name: 'playerCode', type: 'TEXT', description: 'Their Slippi connect code.' },
	{ name: 'character', type: 'TEXT', description: '' },
	{ name: 'isMe', type: 'INTEGER', description: '1 = the player signed in to Slippi did it.' },
	{ name: 'victimName', type: 'TEXT', description: 'Who it was done to.' },
	{ name: 'victimCode', type: 'TEXT', description: '' },
	{ name: 'victimCharacter', type: 'TEXT', description: '' },
	{ name: 'stage', type: 'TEXT', description: '' },
	{ name: 'damage', type: 'REAL', description: '' },
	{ name: 'hits', type: 'INTEGER', description: '' },
	{ name: 'didKill', type: 'INTEGER', description: '1 = it took a stock.' },
	{ name: 'winChanceSwing', type: 'REAL', description: 'Points the chance to win the game went up.' },
	{ name: 'moves', type: 'TEXT', description: 'Its moves in order, separated by commas.' },
	{ name: 'replay', type: 'TEXT', description: 'The game\'s replay by id: with startFrame and endFrame what a Highlight Replay element draws.' },
	{ name: 'game', type: 'TEXT', description: 'The same replay as games.path, to join the game.' },
	{ name: 'startFrame', type: 'INTEGER', description: '' },
	{ name: 'endFrame', type: 'INTEGER', description: '' },
	{ name: 'file', type: 'TEXT', description: 'Its clip by id: with start and end (seconds) what "Set media" plays. NULL = no clip, or it was cleaned up.' },
	{ name: 'start', type: 'REAL', description: '' },
	{ name: 'end', type: 'REAL', description: '' },
];

/** One moment is one row: the same punish saved again (its clip comes seconds later, a copy of the flow) adds what it has. */
const MOMENT = ['at', 'playerName', 'victimName'];
/** They belong together: another clip brings its own. */
const CLIP = ['file', 'start', 'end'];
/** As it was when it was first saved: its clip can come after the next game began, and then others play somewhere else. */
const FIRST = ['playerCode', 'character', 'isMe', 'victimCode', 'victimCharacter', 'stage', 'replay', 'game'];
const DAY = "date(at, 'localtime')";
/** A save nobody asked for this close to one a flow asked for: which of the two files is whose, nobody can tell. */
const TOO_CLOSE_MS = 20_000;

export interface SavedClip { id: string; savedAt: number; depth: number }

/**
 * Every highlight, for good: highlights.sqlite, a file of its own. history.sqlite is made from the replays, and made again when its
 * columns change, so nothing may be there only. Lookups of flows and the AI read both as one (openHistoryReader).
 * Beside it `clips`: the files OBS wrote from its replay buffer, and which flow asked for each. Only those are ever cleaned up.
 */
export class HighlightLibrary {
	private db: Db;

	constructor(file: string) {
		this.db = new Database(file);
		this.db.pragma('journal_mode = WAL');
		this.db.exec(`
			CREATE TABLE IF NOT EXISTS highlights (${LIBRARY_COLUMNS.map(({ name, type }) => `${name} ${type}${name === 'id' ? ' PRIMARY KEY' : name === 'starred' ? ' NOT NULL DEFAULT 0' : ''}`).join(', ')}, UNIQUE (${MOMENT}));
			CREATE TABLE IF NOT EXISTS clips (id TEXT PRIMARY KEY, savedAt INTEGER, flow TEXT, depth INTEGER NOT NULL DEFAULT 0);
		`);
	}

	save(moment: Partial<LibraryHighlight> & Pick<LibraryHighlight, 'at' | 'playerName' | 'victimName'>) {
		const names = Object.keys(moment);
		const more = names.filter((name) => !MOMENT.includes(name)).map((name) => (CLIP.includes(name) ? `${name} = iif(excluded.file IS NULL, ${name}, excluded.${name})` : `${name} = coalesce(${FIRST.includes(name) ? `${name}, excluded.${name}` : `excluded.${name}, ${name}`})`));
		this.db.prepare(`INSERT INTO highlights (${names}) VALUES (${names.map(() => '?')}) ON CONFLICT (${MOMENT}) DO UPDATE SET ${more}`).run(...Object.values(moment));
	}

	/** ponytail: counts and choices read the whole table, some ms for thousands of rows. An index when somebody has a hundred thousand. */
	page(query: LibraryQuery): LibraryPage {
		const where = [query.starred && 'starred', query.kos && 'didKill', query.mine && 'isMe'].filter(Boolean), values: string[] = [];
		for (const [column, value] of [['character', query.character], ['victimCharacter', query.against], ['stage', query.stage], [DAY, query.day]]) {
			if (!value) continue;
			where.push(`${column} = ?`);
			values.push(String(value));
		}
		const matching = `FROM highlights ${where.length ? `WHERE ${where.join(' AND ')}` : ''}`;
		const count = (from: string, ...of: string[]) => Number(this.db.prepare(`SELECT count(*) AS n ${from}`).get(...of)?.n);
		const choices = (column: string, order = '') => this.db.prepare(`SELECT DISTINCT ${column} AS choice FROM highlights WHERE ${column} <> '' ORDER BY 1 ${order}`).all().map(({ choice }) => String(choice));
		return {
			rows: this.db.prepare(`SELECT * ${matching} ORDER BY ${query.best ? 'score DESC, ' : ''}at DESC LIMIT ?`).all(...values, Math.min(1000, Math.max(1, Math.round(Number(query.limit)) || 50))) as unknown as LibraryHighlight[],
			total: count(matching, ...values),
			all: count('FROM highlights'),
			choices: { character: choices('character'), against: choices('victimCharacter'), stage: choices('stage'), day: choices(DAY, 'DESC') },
		};
	}

	star(id: number, starred: boolean) {
		this.db.prepare('UPDATE highlights SET starred = ? WHERE id = ?').run(Number(starred), id);
	}

	remove(id: number) {
		this.db.prepare('DELETE FROM highlights WHERE id = ?').run(id);
	}

	// ── Clips ────────────────────────────────────────────────────────────────────────────────────
	/** OBS wrote this file from its replay buffer, whoever asked. A name it used before is a new file. */
	wrote(id: string) {
		this.db.prepare('INSERT OR REPLACE INTO clips (id, savedAt) VALUES (?, ?)').run(id, Date.now());
	}

	/** So many folders below the one OBS records into. */
	inside(id: string, depth: number) {
		this.db.prepare('UPDATE clips SET depth = ? WHERE id = ?').run(depth, id);
	}

	/** A card of this flow asked for it. Two flows did: it is nobody's to clean up. */
	askedBy(id: string, flow: string) {
		this.db.prepare("UPDATE clips SET flow = iif(coalesce(flow, @flow) = @flow, @flow, '') WHERE id = @id").run({ id, flow });
	}

	/** Also after a restart: OBS made it, not somebody else. */
	hasClip(id: string): boolean {
		return !!this.db.prepare('SELECT 1 FROM clips WHERE id = ?').get(id);
	}

	/** The clips a flow asked for before `before` (ms) that have no star. */
	olderClips(flow: string, before: number): SavedClip[] {
		return this.db.prepare(`
			SELECT id, savedAt, depth FROM clips c WHERE flow = ? AND savedAt < ?
				AND NOT EXISTS (SELECT 1 FROM highlights WHERE file = c.id AND starred)
				AND NOT EXISTS (SELECT 1 FROM clips other WHERE other.flow IS NULL AND abs(other.savedAt - c.savedAt) < ${TOO_CLOSE_MS})
		`).all(flow, before) as unknown as SavedClip[];
	}

	/** The replays of the highlights it shows. NULL = that highlight has none. */
	replaysOf(id: string): (string | null)[] {
		return this.db.prepare('SELECT replay FROM highlights WHERE file = ?').all(id).map(({ replay }) => replay as string | null);
	}

	/** Its file is in the trash: the moment stays and is drawn from now on. */
	clipIsGone(id: string) {
		this.db.prepare('UPDATE highlights SET file = NULL, start = NULL, end = NULL WHERE file = ?').run(id);
		this.db.prepare('DELETE FROM clips WHERE id = ?').run(id);
	}
}
