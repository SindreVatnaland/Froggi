import path from 'path';
import { SlippiGame } from '@slippi/slippi-js/node';
import type { FrameEntryType } from '../../frontend/src/lib/models/types/slippiTypes';
import { SequenceTracker, type ComboHit, type SequenceEvent } from '../../electron/utils/sequenceTracker';
import { nulled } from '../../frontend/src/lib/models/types/slippiTypes';

/** Play a replay frame by frame through the tracker, as Froggi does live: every frame, or only those that arrive. */
const play = (file: string, arrives: (frame: number) => boolean = () => true) => {
	const game = new SlippiGame(path.join(__dirname, '../sample-games', file));
	const frames = nulled(game.getFrames());
	let clock = 0;
	const events: SequenceEvent[] = [], hits: ComboHit[] = [];
	const tracker = new SequenceTracker((e) => events.push(e), () => clock, (e) => hits.push(e));
	tracker.start(nulled(game.getSettings())!);
	const numbers = Object.keys(frames).map(Number).sort((a, b) => a - b);
	for (const n of numbers.filter(arrives)) {
		clock = 1_000_000 + (n * 1000) / 60;
		tracker.frame(frames[n] as FrameEntryType);
	}
	return { game, events, hits, frames, numbers };
};

describe('live sequences', () => {
	it('reports every finished punish like Slippi\'s own stats, with wall-clock times', () => {
		const { game, events } = play('direct-set-1/Replay 1 [W].slp');
		const punishes = events.filter((e) => e.kind === 'punish');
		const conversions = game.getStats()!.conversions.filter((c) => c.endFrame != null && c.moves.length);
		expect(punishes.length).toBe(conversions.length);
		expect(punishes.filter((e) => e.didKill).length).toBe(conversions.filter((c) => c.didKill).length);
		for (const e of punishes) {
			expect(e.endFrame).toBeGreaterThanOrEqual(e.startFrame);
			expect(e.endTime - e.startTime).toBeCloseTo(((e.endFrame - e.startFrame) * 1000) / 60, 0);
			expect(e.hits).toBe(e.moves.length);
			expect(['neutral-win', 'counter-attack', 'trade']).toContain(e.openingType);
		}
		expect(punishes.filter((e) => e.didKill && !e.offstage).length).toBeGreaterThan(0); // not every kill is an edgeguard
		const kill = punishes.find((e) => e.didKill)!;
		expect(kill.after[kill.victimIndex].stocks).toBe(kill.before[kill.victimIndex].stocks - 1);
		expect(events.some((e) => e.kind === 'combo')).toBe(true);
	});

	it('says every hit of a combo while it goes on, once', () => {
		for (const file of ['direct-set-1/Replay 1 [W].slp', 'direct-doubles-set-1/Replay 1 [W].slp']) {
			const { events, hits } = play(file), combos = events.filter((e) => e.kind === 'combo');
			for (const n of [2, 3, 4]) expect([file, n, hits.filter((h) => h.hits === n).length]).toEqual([file, n, combos.filter((e) => e.hits >= n).length]);
			expect(hits.filter((h) => h.hits === 3).length).toBeGreaterThan(0);
			for (const h of hits) expect([h.moves.length, h.attackerIndex === h.victimIndex]).toEqual([h.hits, false]);
		}
	});

	it('goes on after a frame that never came, and in a game Froggi came into', () => {
		const file = 'direct-set-1/Replay 2 [W].slp', found = (arrives?: (frame: number) => boolean) => play(file, arrives).events.filter((e) => e.kind === 'punish').map((e) => `${e.startFrame} ${e.endFrame} ${e.didKill}`);
		const all = found(), kills = all.filter((e) => e.endsWith('true'));
		expect([all.length, kills.length]).toEqual([31, 4]);
		expect(found((n) => ![512, 943, 1179, 1374, 1617].includes(n))).toEqual(all);
		// The very frame of a KO is lost: the next one says it. (The game's last frame always comes: statsDisplay.ts.)
		const lost = kills.slice(0, -1).map((e) => Number(e.split(' ')[1]));
		expect(found((n) => !lost.includes(n))).toEqual(all.map((e) => e.replace(/ (\d+) /, (_, end) => ` ${Number(end) + (lost.includes(Number(end)) && e.endsWith('true') ? 1 : 0)} `)));
		expect(found((n) => n >= 5900)).toEqual(all.filter((e) => Number(e.split(' ')[0]) >= 5900));
	});

	it('a frame that never came doesn\'t make the victim look idle', () => {
		const punishes = (arrives?: (frame: number) => boolean) => play('direct-set-1/Replay 2 [W].slp', arrives).events.filter((e) => e.kind === 'punish');
		const all = punishes(), lost = new Set(all.map((e) => e.startFrame - 60)), left = punishes((n) => !lost.has(n));
		expect(left.length).toBe(all.length);
		left.forEach((e, i) => expect([Math.abs(e.startFrame - all[i].startFrame) < 2, Math.abs(e.victimInputsPerSecond - all[i].victimInputsPerSecond) < 1]).toEqual([true, true])); // one of them is the first hit of another punish
	});

	it('doubles: goes on when somebody is out', () => {
		for (const file of ['direct-doubles-set-1/Replay 1 [W].slp', 'online-teams-1/Replay 1 [W].slp', 'online-teams-1/Replay 2 [W].slp', 'online-teams-1/Replay 3 [W].slp']) {
			const { game, events, frames, numbers } = play(file), players = game.getSettings()!.players.map((p) => p.playerIndex);
			const out = numbers.find((n) => players.some((i) => !frames[n].players[i]?.post))!;
			expect([file, events.some((e) => e.kind === 'punish' && e.didKill && e.startFrame > out)]).toEqual([file, true]);
		}
	});

	it('doubles: KOs by the same team within 5 s count as a multi-kill', () => {
		const { events } = play('direct-doubles-set-1/Replay 1 [W].slp');
		const kills = events.filter((e) => e.kind === 'punish' && e.didKill);
		expect(kills.length).toBeGreaterThan(0);
		for (const k of kills) expect(k.teamKills).toBeGreaterThanOrEqual(1);
	});

	it('victim activity: people playing have inputs, an idle controller has none; CPUs are flagged', () => {
		const { events } = play('ranked-set-1/Replay 1 [W].slp');
		const punishes = events.filter((e) => e.kind === 'punish');
		expect(punishes.length).toBeGreaterThan(0);
		for (const e of punishes) {
			expect(e.victimIsCpu).toBe(false);
			expect(e.victimInputsPerSecond).toBeGreaterThan(1); // humans in the samples: median ~7/s
		}

		// The same game with the victims' controllers frozen (nobody touching them) and marked as CPUs.
		const game = new SlippiGame(path.join(__dirname, '../sample-games/ranked-set-1/Replay 1 [W].slp'));
		const settings = nulled(game.getSettings())!;
		const frames = nulled(game.getFrames());
		const idle: SequenceEvent[] = [];
		const tracker = new SequenceTracker((e) => idle.push(e), () => 0);
		tracker.start({ ...settings, players: settings.players.map((p) => ({ ...p, type: 1 })) });
		for (const n of Object.keys(frames).map(Number).sort((a, b) => a - b)) {
			const f = frames[n] as FrameEntryType;
			const players = Object.fromEntries(Object.entries(f.players ?? {}).map(([i, d]) => [i, d && { ...d, pre: { ...d.pre, physicalButtons: 0, joystickX: 0, joystickY: 0, cStickX: 0, cStickY: 0, physicalLTrigger: 0, physicalRTrigger: 0 } }]));
			tracker.frame({ ...f, players } as FrameEntryType);
		}
		expect(idle.length).toBeGreaterThan(0);
		for (const e of idle) {
			expect(e.victimInputsPerSecond).toBe(0);
			expect(e.victimIsCpu).toBe(true);
		}
	});
});
