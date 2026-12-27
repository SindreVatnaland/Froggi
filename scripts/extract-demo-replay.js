#!/usr/bin/env node
/**
 * Writes parts of a .slp replay as a recording (frontend/src/lib/utils/viewer/recording.ts), which ReplayDemo plays without
 * a parser: only what is drawn, no names. Needs `npm run compile:electron`.
 *
 *   node scripts/extract-demo-replay.js <input.slp> <outPath> <from-to> …     frames; "5550-" = to the end
 *
 * The one in the app: "test/sample-games/ranked-set-1/Replay 1 [W].slp" frontend/static/demo/sample-game.txt 5100-6299
 */
const fs = require('fs');
const path = require('path');
const { SlippiGame } = require('@slippi/slippi-js/node');
const { Recording } = require('../build_electron/frontend/src/lib/utils/viewer/recording');
const { slimSettings } = require('../build_electron/frontend/src/lib/utils/viewer/slimFrames');

const [input, outPath, ...parts] = process.argv.slice(2);
const game = new SlippiGame(input), frames = game.getFrames(), recording = new Recording();
for (const [from, to] of parts.map((part) => part.split('-'))) for (let f = +from; frames[f] && f <= (+to || Infinity); f++) recording.add(frames[f]);
fs.writeFileSync(outPath, recording.text({ source: path.basename(input), ...slimSettings(game.getSettings()) }));
console.log(`Wrote frames ${recording.first} to ${recording.last} → ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(0)} KB)`);
