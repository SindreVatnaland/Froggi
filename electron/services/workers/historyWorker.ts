import { wholeGame } from '../history/wholeGame';
import { parentPort, workerData } from 'worker_threads';
import fs from 'fs';
import path from 'path';
import type { HistoryStatus } from '../../../frontend/src/lib/models/types/history';
import { type Db, getMeta, markFile, openHistoryDb, pathInHistory, setMeta, storeReplay } from '../history/historyDb';
import { readReplay } from '../history/historyRows';

/**
 * Game history import, off the main thread. `count` only lists the replay folder (how many
 * replays aren't imported yet); `import` imports them one at a time (newest first), yielding between files so
 * pause / cancel messages get through. Cancelling keeps what was imported — the next import picks up
 * the rest (the files table remembers every file).
 */
export type HistoryWorkerIn =
	/** A whole replay for the drawn viewer. */
	| { type: 'watch'; file: string; abs: string }
	| { type: 'count'; root: string }
	| { type: 'import'; root: string }
	| { type: 'cancel' }
	| { type: 'importFile'; root: string; file: string }
	| { type: 'pause'; paused: boolean }
	| { type: 'setMe'; code: string | null };
export type HistoryWorkerOut =
		| { type: 'watch'; file: string; text: string }
| { type: 'status'; status: Partial<HistoryStatus> }
	/** The game that just ended is in the history (or its replay can't be read). */
	| { type: 'gameIsIn' };

const { dbPath } = workerData as { dbPath: string };
const db: Db = openHistoryDb(dbPath);
const post = (msg: HistoryWorkerOut) => parentPort?.postMessage(msg);

// Files written in the last minute may still be a game in progress — the game-end import or the next scan gets them.
const SETTLE_MS = 60_000;

let queue: { abs: string; rel: string; mtime: number; justEnded?: true }[] = [];
let total = 0;
let done = 0;
let failed = 0;
let paused = false;
let pumping = false;
let lastSent = 0;
/** Replays not imported yet (null = not counted yet). */
let pending: number | null = null;
/** A user-started import of the whole folder is running (vs only a finished game being added). */
let backfilling = false;

const gameCount = () => Number(db.prepare('SELECT count(*) AS n FROM games').get()?.n ?? 0);

function sendStatus(force = false) {
	const now = Date.now();
	if (!force && now - lastSent < 250) return;
	lastSent = now;
	const state = paused && queue.length ? 'paused' : queue.length ? 'importing' : 'idle';
	post({ type: 'status', status: { state, total, done, failed, pending: backfilling ? queue.length : pending, games: gameCount(), me: getMeta(db, 'me_code') ?? null } });
}

function listReplays(dir: string, out: string[] = []): string[] {
	let entries: fs.Dirent[] = [];
	try {
		entries = fs.readdirSync(dir, { withFileTypes: true });
	} catch {
		return out;
	}
	for (const e of entries) {
		const full = path.join(dir, e.name);
		if (e.isDirectory()) listReplays(full, out);
		else if (e.isFile() && e.name.toLowerCase().endsWith('.slp')) out.push(full);
	}
	return out;
}

/** Replays in the folder that aren't imported (or changed since), newest first. */
function findNew(root: string) {
	const known = new Map(db.prepare('SELECT path, mtime FROM files').all().map((r) => [r.path as string, Number(r.mtime)]));
	const queued = new Set(queue.map((q) => q.rel));
	const now = Date.now();
	const found: typeof queue = [];
	for (const abs of listReplays(root)) {
		let mtime = 0;
		try {
			mtime = Math.trunc(fs.statSync(abs).mtimeMs);
		} catch {
			continue;
		}
		const rel = pathInHistory(root, abs);
		if (known.get(rel) === mtime || queued.has(rel) || now - mtime < SETTLE_MS) continue;
		found.push({ abs, rel, mtime });
	}
	found.sort((a, b) => b.mtime - a.mtime);
	return found;
}

function count(root: string) {
	if (queue.length) return; // importing: the queue is the count
	post({ type: 'status', status: { state: 'scanning' } });
	pending = findNew(root).length;
	sendStatus(true);
}

function startImport(root: string) {
	post({ type: 'status', status: { state: 'scanning' } });
	const found = findNew(root);
	backfilling = true;
	if (!queue.length) {
		total = 0;
		done = 0;
		failed = 0;
	}
	queue.push(...found);
	total += found.length;
	if (!queue.length) {
		backfilling = false;
		pending = 0;
	}
	sendStatus(true);
	pump();
}

function importOne(item: { abs: string; rel: string; mtime: number }) {
	try {
		storeReplay(db, readReplay(item.abs, item.rel, item.mtime));
	} catch (e) {
		failed++;
		markFile(db, item.rel, item.mtime, 'error', String((e as Error)?.message ?? e).slice(0, 300));
	}
}

function pump() {
	if (pumping) return;
	pumping = true;
	const step = () => {
		if (paused || !queue.length) {
			pumping = false;
			sendStatus(true);
			return;
		}
		const item = queue.shift()!;
		importOne(item);
		if (item.justEnded) post({ type: 'gameIsIn' });
		done++;
		if (!queue.length && backfilling) {
			backfilling = false;
			pending = 0;
		}
		sendStatus();
		setImmediate(step); // let pause / cancel messages in between files
	};
	setImmediate(step);
}

parentPort?.on('message', (msg: HistoryWorkerIn) => {
	switch (msg.type) {
		case 'watch': {
			let text = '';
			try {
				text = wholeGame(msg.abs);
			} catch {
				// The page says that it can't be read.
			}
			post({ type: 'watch', file: msg.file, text });
			break;
		}
		case 'count':
			count(msg.root);
			break;
		case 'import':
			startImport(msg.root);
			break;
		case 'cancel':
			pending = queue.length;
			queue = [];
			backfilling = false;
			sendStatus(true);
			break;
		case 'importFile': {
			let mtime = 0;
			try {
				mtime = Math.trunc(fs.statSync(msg.file).mtimeMs);
			} catch {
				post({ type: 'gameIsIn' });
				break;
			}
			const rel = pathInHistory(msg.root, msg.file);
			queue = queue.filter((q) => q.rel !== rel);
			if (!queue.length) {
				total = 0;
				done = 0;
				failed = 0;
			}
			queue.unshift({ abs: msg.file, rel, mtime, justEnded: true });
			total++;
			pump();
			break;
		}
		case 'pause':
			paused = msg.paused;
			if (!paused) pump();
			sendStatus(true);
			break;
		case 'setMe':
			setMeta(db, 'me_code', msg.code);
			sendStatus(true);
			break;
	}
});

sendStatus(true);
