#!/usr/bin/env node
/**
 * Writes a part of a .slp replay as a recording (frontend/src/lib/utils/viewer/recording.ts), which ReplayDemo plays without
 * a parser: only what is drawn, no names. Needs `npm run compile:electron`.
 *
 *   node scripts/extract-demo-replay.js <input.slp> <firstFrame> <count> <outPath>
 *
 * The one in the app: "test/sample-games/ranked-set-1/Replay 1 [W].slp" 5100 1200 frontend/static/demo/sample-game.txt
 */
const fs = require('fs');
const path = require('path');
const { SlippiGame } = require('@slippi/slippi-js/node');
const { Recording } = require('../build_electron/frontend/src/lib/utils/viewer/recording');
const { slimSettings } = require('../build_electron/frontend/src/lib/utils/viewer/slimFrames');

const [input, first, count, outPath] = process.argv.slice(2);
const game = new SlippiGame(input), frames = game.getFrames(), recording = new Recording();
for (let f = +first; f < +first + +count; f++) if (frames[f]) recording.add(frames[f]);
fs.writeFileSync(outPath, recording.text({ source: path.basename(input), ...slimSettings(game.getSettings()) }));
console.log(`Wrote frames ${recording.first} to ${recording.last} → ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(0)} KB)`);
