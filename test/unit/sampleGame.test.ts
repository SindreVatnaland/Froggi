import fs from 'fs';
import { InGameState, LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { getWinnerSide } from '../../frontend/src/lib/utils/gamePredicates';
import { CLOCK_END, pauseRun, phaseOf, readSample, ROUND, runFrom, runScene, SAMPLE_MOMENTS, type SampleFormat, type SampleMoment } from '../../frontend/src/lib/utils/sampleGame';

const text = (format: SampleFormat) => fs.readFileSync(`frontend/static/demo/sample-${format}.txt`, 'utf8');
const NOW = 1_000_000;

describe.each(['singles', 'doubles'] as const)('the sample game, %s', (format) => {
	const game = readSample(text(format), format);
	/** What is shown some seconds into a moment. */
	const at = (moment: SampleMoment, seconds: number) => game.at(runFrom(format, moment, NOW), NOW + seconds * 1000);
	const stocks = (moment: SampleMoment, seconds: number) => Object.values(at(moment, seconds).gameFrame.players).map((p) => p!.post.stocksRemaining!);
	const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

	it('says nothing about who really played it', () => {
		const first = text(format).split('\n')[0];
		expect(first).not.toMatch(/[A-Z]{2,}#\d|connectCode|displayName|nametag|userId|matchId|sessionId/);
		expect([...first.matchAll(/:"([^"]*)"/g)].map((m) => m[1])).toEqual([]); // not one word in it
	});

	it('has made-up names, different characters, and teams in their colors', () => {
		const { gameSettings, currentPlayers } = at('start', 0);
		expect(currentPlayers.map((p) => p.displayName)).toEqual(format === 'singles' ? ['Nova', 'Kite'] : ['Nova', 'Kite', 'Echo', 'Moss']);
		expect(new Set(gameSettings.players.map((p) => p.characterId)).size).toBe(gameSettings.players.length);
		if (format === 'doubles') expect(gameSettings.players.map((p) => p.teamId)).toEqual([0, 0, 1, 1]);
	});

	it('every moment is what its button says', () => {
		expect(SAMPLE_MOMENTS.map(([moment]) => phaseOf(runFrom(format, moment, NOW), NOW).phase.moment)).toEqual(SAMPLE_MOMENTS.map(([moment]) => moment));
		expect(at('start', 0).gameFrame.frame).toBe(-123);
		expect(new Set(stocks('start', 1))).toEqual(new Set([4]));
		expect(sum(stocks('stock', 0)) - sum(stocks('stock', 6))).toBe(1);
		expect(stocks('last', 0)).not.toContain(1);
		expect(stocks('last', 5)).toContain(1);
		const clock = (seconds: number) => (CLOCK_END - at('end', seconds).gameFrame.frame!) / 60;
		expect(clock(0)).toBeGreaterThan(5); // the countdown comes while it is watched
		expect(clock(7.9)).toBeLessThan(3);
		expect([at('end', 1).gameState, at('end', 9).gameState]).toEqual([InGameState.Running, InGameState.End]);
		const left = Object.entries(at('end', 9).gameFrame.players).filter(([port]) => Number(port) >= (format === 'singles' ? 1 : 2)).map(([, p]) => p!.post.stocksRemaining); // a player who is out is not in every frame
		expect(new Set(left)).toEqual(new Set([0]));
	});

	it('the set is decided when the game is over', () => {
		expect([at('end', 1).gameScore, at('end', 12).gameScore]).toEqual([[1, 1], [2, 1]]);
		expect(at('end', 12).scene).toBe(LiveStatsScene.PostGame);
		expect(at('end', 18).scene).toBe(LiveStatsScene.PostSet);
		for (const moment of ['end', 'up', 'down'] as const) {
			const { recentGames, gameScore } = at(moment, 12 - (moment === 'end' ? 0 : 6));
			expect([0, 1].map((side) => recentGames.filter((g) => getWinnerSide(g, recentGames) === side).length)).toEqual(gameScore);
		}
	});

	it('the rank goes up, then down', () => {
		const rank = (moment: SampleMoment, seconds: number) => { const { current, new: now } = at(moment, seconds).currentPlayer.rank!; return [current!.rank, now!.rank, now!.wins - current!.wins]; };
		expect([rank('up', 0), rank('up', 2), rank('up', 6)]).toEqual([['DIAMOND 2', 'DIAMOND 2', 0], ['DIAMOND 2', 'DIAMOND 3', 1], ['DIAMOND 3', 'DIAMOND 3', 0]]);
		expect([rank('down', 2), rank('down', 6)]).toEqual([['DIAMOND 3', 'DIAMOND 2', 0], ['DIAMOND 2', 'DIAMOND 2', 0]]);
	});

	it('has what the controllers and the fight stats need', () => {
		const pads = Array.from({ length: 80 }, (_, i) => at('stock', i / 10).gameFrame.players[0]!.pre);
		expect(pads.some((pre) => pre.physicalButtons)).toBe(true);
		expect(pads.some((pre) => pre.cStickX || pre.cStickY)).toBe(true);
		const dealt = (moment: SampleMoment) => at(moment, 7).fightStats.game['NOVA#101'].damage;
		expect(dealt('stock')).toBeGreaterThan(dealt('start'));
		expect(dealt('end')).toBeGreaterThan(dealt('stock'));
		expect(at('end', 7).fightStats.match['NOVA#101'].damage).toBeGreaterThan(dealt('end'));
	});

	it('only the frame is new all the time: nothing else is drawn again', () => {
		const { gameFrame: a, ...one } = at('stock', 1), { gameFrame: b, ...two } = at('stock', 1.1);
		expect(a).not.toBe(b);
		for (const key of Object.keys(one) as (keyof typeof one)[]) if (key !== 'fightStats') expect(two[key]).toBe(one[key]);
	});
});

// What keeps it out of Froggi, OBS and the phones: its page isn't connected, and the page around it tells nobody.
it('the page that plays it is not connected to Froggi', () => {
	const read = (file: string) => fs.readFileSync(`frontend/src/${file}`, 'utf8');
	expect(read('routes/+layout.svelte')).toMatch(/onMount\(async \(\) => \{\s+if \(isSample\) return[^\n]*\n\s+await initClient\(\);/);
	for (const file of ['sample/SampleGame', 'sample/SamplePlayer', 'sample/SampleMoments', 'edit/LiveWindow']) expect(read(`lib/components/obs/overlays/${file}.svelte`)).not.toMatch(/electronEmitter|localEmitter|window\.electron/);
});

describe('where the sample game is', () => {
	it('begins again after the last moment, and stands still when it is paused', () => {
		const run = runFrom('singles', 'down', NOW);
		expect(phaseOf(run, NOW + 8_000).phase.moment).toBe('start');
		expect(phaseOf(run, NOW + 8_000 + ROUND * 1000).phase.moment).toBe('start');
		const paused = pauseRun(run, NOW + 2_000);
		expect(phaseOf(paused, NOW + 60_000)).toEqual(phaseOf(run, NOW + 2_000));
	});

	it('goes to the scene that is edited, and stays on one that no game has', () => {
		const game = readSample(text('singles'), 'singles');
		for (const scene of Object.values(LiveStatsScene)) expect(game.at(runScene('singles', scene, NOW), NOW + 500).scene).toBe(scene);
		expect(game.at(runScene('singles', LiveStatsScene.Menu, NOW), NOW + 500_000).scene).toBe(LiveStatsScene.Menu);
	});
});
