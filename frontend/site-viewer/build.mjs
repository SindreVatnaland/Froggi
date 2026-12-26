// `npm run site:viewer`: builds the site viewer (vite.config.ts) and puts what it plays into docs/viewer/: a whole game
// (one of the test games, without names), the animation data and stock icons of the characters in it, its stage's
// picture, and where hands are.
import { execFileSync, execSync } from 'child_process';
import fs from 'fs';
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
const root = path.join(here, '../..'), GAME = 'test/sample-games/direct-set-2/Replay 2 [W].slp'; // Captain Falcon against Peach on Battlefield, 4:05
execFileSync('node', ['scripts/extract-demo-replay.js', GAME, '-123', '99999', path.join(OUT, 'sample-game.txt')], { cwd: root, stdio: ['ignore', 'inherit', 'ignore'] });
copy('animations/hands.zip');
const settings = JSON.parse(fs.readFileSync(path.join(OUT, 'sample-game.txt'), 'utf8').split('\n')[0]);
copy(`image/stages/${settings.stageId}.png`);
for (const rank of ['DIAMOND 2', 'MASTER 1']) copy(`image/rank-icons/${rank}.svg`); // ReplayDemo's RANKED
// Same order as animationCache.ts (external character id → zip).
const src = fs.readFileSync(path.join(here, '../src/lib/utils/viewer/animationCache.ts'), 'utf8');
const zips = [...src.matchAll(/'\/animations\/([a-zA-Z]+\.zip)'/g)].map((m) => m[1]);
for (const id of new Set(settings.players.map((p) => p.characterId))) {
	copy(`animations/${zips[id]}`);
	copy(`image/characters/${id}/0/stock.png`);
}
const size = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
console.log(`site viewer → docs/viewer (${(size(OUT) / 1024 / 1024).toFixed(1)} MB)`);
