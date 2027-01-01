#!/usr/bin/env node
/**
 * Writes the sample games that the overlay editor and the overlays page play (frontend/src/lib/utils/sampleGame.ts reads them): four parts of
 * a real game, every second frame, without anything that says who played. Needs `npm run compile:electron`.
 *
 *   node scripts/extract-sample-game.js        both files again
 *
 * A file: the first line is what stays the same (settings, parts, stats, the fight stats at the frames where they change), each line after it a
 * frame as utils/viewer/recording.ts packs it, with what only overlay elements read behind it (`EXTRA` in sampleGame.ts).
 */
const fs = require('fs');
const path = require('path');
const { SlippiGame } = require('@slippi/slippi-js/node');
const lib = (file) => require(`../build_electron/frontend/src/lib/${file}`);
const { nulled } = lib('models/types/slippiTypes'), { pack } = lib('utils/viewer/recording'), { extra, CLOCK_END } = lib('utils/sampleGame'), { FightStatsTracker } = lib('utils/fightStats');
const { replayStats } = require('../build_electron/electron/utils/replayStats'), { analyzeMatch } = require('../build_electron/electron/utils/analyzeMatch');

/** `stock`, `last` and `end`: the frames where a stock, the one before somebody's last, and the game's last one are lost. `turn`: Nova is the one who won, in port 1. */
const GAMES = [
	{ from: 'direct-set-1/Replay 1 [W].slp', to: 'sample-singles.txt', stock: 4507, last: 5955, end: 7873, turn: true },
	{ from: 'online-teams-1/Replay 1 [W].slp', to: 'sample-doubles.txt', stock: 3406, last: 7741, end: 9567 },
];
const PORTS = ['playerIndex', 'opponentIndex', 'lastHitBy', 'owner'];

for (const { from, to, stock, last, end, turn } of GAMES) {
	const port = (index) => (turn && (index === 0 || index === 1) ? 1 - index : index);
	/** A copy in which everybody has their new port. */
	const turned = (value) => {
		if (Array.isArray(value)) return value.map(turned);
		if (!value || typeof value !== 'object') return value;
		const entries = Object.entries(value).map(([key, at]) => [key, PORTS.includes(key) ? port(at) : key === 'players' || key === 'followers' ? (Array.isArray(at) ? at.map(turned) : Object.fromEntries(Object.entries(at).map(([i, p]) => [port(+i), turned(p)]))) : turned(at)]);
		return Object.fromEntries(entries);
	};
	const slp = new SlippiGame(path.join('test/sample-games', from)), frames = slp.getFrames(), all = nulled(slp.getSettings());
	const only = (object, keys) => Object.fromEntries(keys.map((key) => [key, object[key] ?? null]));
	const players = all.players
		.map((p) => ({ ...only(p, ['characterId', 'characterColor', 'startStocks', 'type', 'teamId']), playerIndex: port(p.playerIndex), port: port(p.playerIndex) + 1 }))
		.sort((a, b) => a.playerIndex - b.playerIndex);
	const settings = { ...only(all, ['isTeams', 'stageId', 'startingTimerSeconds', 'timerType', 'inGameMode', 'friendlyFireEnabled', 'itemSpawnBehavior', 'gameMode', 'language', 'isPAL', 'isFrozenPS']), players };

	// Nobody knows who they are, so "port 1" is the key until sampleGame.ts gives them names.
	const tracker = new FightStatsTracker(), fights = [];
	tracker.startGame(players, settings.isTeams, true);
	const parts = [[-123, 477], [stock - 300, stock + 180], [last - 240, last + 240], [end - 480, end]], lines = [];
	// The last stock is lost as the clock gets to 0:00: the last seconds are counted down, and then it is over.
	const late = CLOCK_END - end, moved = (frame, part) => frame + (part === 3 ? late : 0);
	for (const key of Object.keys(frames).map(Number).sort((a, b) => a - b)) {
		const frame = turned(nulled(frames[key])), part = parts.findIndex(([a, b]) => key >= a && key <= b), changed = tracker.frame(frame);
		if (part < 0) continue;
		if (changed || !fights.length || fights.at(-1).part !== part) fights.push({ part, frame: moved(key, part), stats: structuredClone(tracker.game) });
		if ((key - parts[part][0]) % 2 && key !== end) continue;
		frame.frame = moved(key, part);
		lines.push(JSON.stringify([...JSON.parse(pack(frame)), extra(frame)]));
	}
	const { overall, actionCounts, stocks } = turned(replayStats(slp).stats);
	const byPort = (a, b) => a.playerIndex - b.playerIndex;
	const stats = { overall: overall.sort(byPort), actionCounts: actionCounts.sort(byPort), stocks }, set = analyzeMatch([1, 2, 3].map(() => ({ settings, postGameStats: stats })));
	const first = {
		settings, parts: parts.map(([a, b], part) => [moved(a, part), moved(b, part)]), fights: fights.map(({ frame, stats }) => [frame, JSON.parse(JSON.stringify(stats, (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)))]),
		...stats, match: { ...set, players },
		gameEnd: turned(only(nulled(slp.getGameEnd()), ['gameEndMethod', 'lrasInitiatorIndex', 'placements'])),
	};
	const file = `frontend/static/demo/${to}`;
	fs.writeFileSync(file, [JSON.stringify(first), ...lines].join('\n'));
	console.log(file, lines.length, 'frames', (fs.statSync(file).size / 1024).toFixed(0), 'KB, first line', JSON.stringify(first).length);
}
