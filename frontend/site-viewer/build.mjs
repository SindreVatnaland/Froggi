// `npm run site:viewer`: builds the site viewer (vite.config.ts) and puts what it plays into docs/viewer/: a game and the
// highlight reel's moments (test games, without names), the animation data and stock icons of the characters in them, their
// stages' pictures, and where hands are.
import { execFileSync, execSync } from 'child_process';
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const STATIC = path.join(here, '../static');
const OUT = path.join(here, '../../docs/viewer');
execSync('npx vite build --config site-viewer/vite.config.ts --logLevel warn', { cwd: path.join(here, '..'), stdio: 'inherit' });

const copy = (rel, to = rel) => {
	const dest = path.join(OUT, to);
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	fs.copyFileSync(path.join(STATIC, rel), dest);
};
const root = path.join(here, '../..'), { SITE_FEATURES } = createRequire(import.meta.url)('../../build_electron/frontend/src/lib/content/site.js');
const reel = SITE_FEATURES.find((f) => f.id === 'highlights').plays.reel;
const GAMES = {
	// Captain Falcon against Peach on Battlefield. They greet each other for a minute and a half first: it begins 3 s before the first hit.
	'sample-game.txt': ['direct-set-2/Replay 2 [W].slp', '5550-'],
	// Two Captain Falcons on Final Destination. 2 s before each moment too: what somebody does at its start began there.
	'highlights.txt': ['unranked-set-1/Replay 4 [W].slp', ...reel.map((m) => `${m.from - 120}-${m.to}`)],
};
const games = Object.entries(GAMES).map(([name, [game, ...parts]]) => {
	execFileSync('node', ['scripts/extract-demo-replay.js', `test/sample-games/${game}`, path.join(OUT, name), ...parts], { cwd: root, stdio: ['ignore', 'inherit', 'ignore'] });
	return JSON.parse(fs.readFileSync(path.join(OUT, name), 'utf8').split('\n')[0]);
});
copy('animations/hands.zip');
for (const { stageId } of games) copy(`image/stages/${stageId}.png`);
for (const rank of ['DIAMOND 2', 'MASTER 1']) copy(`image/rank-icons/${rank}.svg`); // ReplayDemo's RANKED
// Same order as animationCache.ts (external character id → zip).
const src = fs.readFileSync(path.join(here, '../src/lib/utils/viewer/animationCache.ts'), 'utf8');
const zips = [...src.matchAll(/'\/animations\/([a-zA-Z]+\.zip)'/g)].map((m) => m[1]);
for (const id of new Set(games.flatMap((g) => g.players.map((p) => p.characterId)))) {
	copy(`animations/${zips[id]}`);
	copy(`image/characters/${id}/0/stock.png`);
}
const size = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
console.log(`site viewer → docs/viewer (${(size(OUT) / 1024 / 1024).toFixed(1)} MB)`);
