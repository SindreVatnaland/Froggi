import 'reflect-metadata';
import { at, closeAll, FALCO, FOX, froggi, game, mango, MARTH, player, SHEIK, stranger, zain } from './helpers/setHarness';
import { gameData } from '../../frontend/src/lib/utils/startgg';
import { setWinnerOf } from '../../frontend/src/lib/utils/strikeStageStatus';
import { winnersKnown } from '../../frontend/src/lib/utils/strikeSides';

// Who is who: whatever the host does and wherever they sit, a win stays with the person who won, on stream and at start.gg.

const DIRECT = 'mode.direct-2026-a', NEXT = 'mode.direct-2026-b', UNRANKED = 'mode.unranked-2026-u';
type Froggi = Awaited<ReturnType<typeof froggi>>;
/** The winners as start.gg gets them. The first name the set started with is entrant 1, whatever Froggi does with its sides. */
const sent = ({ set }: Froggi, names = ['Mango', 'Zain']) => {
	const state = set.getState();
	const entrants = names.map((name) => ({ id: name, name, tags: [name] }));
	return winnersKnown(state) ? gameData(state.games, { id: '1', entrants } as never, !!state.sidesSwapped).map((g) => g.winnerId) : 'who won?';
};
/** The score on stream, by the names that stand next to it. */
const onStream = (f: Froggi) => Object.fromEntries(f.shown().slice(0, 2).map((name, i) => [name, f.stream()[i]]));
/** The names on stream and the characters they stand next to. */
const chars = (f: Froggi) => Object.fromEntries(f.live1().map((p) => [p.displayName, p.characterId]));
const phase = (f: Froggi) => f.set.getState().phase;
const winner = (f: Froggi) => (setWinnerOf(f.set.getState()) === 1 ? f.set.getState().p1Name : f.set.getState().p2Name);
/** start.gg calls them Red and Blue, on Slippi they are Zain and Mang0: Mang0 (Blue) sits on port 1. */
const nick = (win: number, n: number, stage: number) => game(win, { id: DIRECT, n, stage, players: [player('MANG#0', 'Mang0', 1, FOX), player('ZAIN#0', 'Zain', 2, MARTH)] });

const TEAMS = { names: ['Red Bulls', 'Blue Whales'], tags: { p1: ['Mango', 'Zain'], p2: ['Hbox', 'Plup'] } };
const BOTH = ['Red Bulls', 'Blue Whales'];
/** Red Bulls (Fox + Sheik) on ports 1 and 2, Blue Whales (Marth + Falco) on 3 and 4. */
const doubles = (win: number, stage = 31, colours = [0, 1]) =>
	game(win, { stage, players: [at(1, FOX, colours[0]), at(2, SHEIK, colours[0]), at(3, MARTH, colours[1]), at(4, FALCO, colours[1])] });
const startDoubles = async () => {
	const f = await froggi();
	await f.emit('StartSet', 'Red Bulls', 'Blue Whales', 5, true, 'doubles', TEAMS, '');
	await f.strike(FOX, MARTH, [SHEIK, FALCO]); // on the phones: Mango Fox, Zain Sheik; Hbox Marth, Plup Falco
	return f;
};

beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
afterAll(closeAll);
jest.setTimeout(60000);

describe('Every win stays with its person', () => {
	it('a game added by hand, then the answer to "Who won game 1?": the next game goes to the right person', async () => {
		const f = await froggi();
		await f.startSet(5, ['Red', 'Blue']);
		await f.play(nick(1, 1, 31)); // Blue wins
		await f.addByHand(1); // Red won game 2, Froggi missed it
		await f.emit('StrikePeople', true); // "Who won game 1?" Blue
		await f.play(nick(1, 3, 3)); // Blue wins
		expect([f.winners(), sent(f, ['Red', 'Blue'])]).toEqual([['Blue', 'Red', 'Blue'], ['Blue', 'Red', 'Blue']]);
	});

	it('the same in doubles', async () => {
		const f = await froggi();
		await f.emit('StartSet', 'Red Bulls', 'Blue Whales', 5, true, 'doubles', TEAMS, '');
		await f.play(doubles(1)); // won by the team on ports 1 and 2: the Blue Whales
		await f.addByHand(1);
		await f.emit('StrikePeople', true);
		await f.play(doubles(1, 8));
		const right = ['Blue Whales', 'Red Bulls', 'Blue Whales'];
		expect([f.winners(), sent(f, BOTH)]).toEqual([right, right]);
	});

	it('a game added by hand while another match was on stream', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1, { id: DIRECT })); // Mango
		await f.play(game(1, { id: UNRANKED, players: [stranger(1), mango(2)] }));
		await f.addByHand(1); // Mango
		await f.play(game(1, { id: DIRECT, n: 3, stage: 8 })); // Mango
		expect([sent(f), onStream(f)]).toEqual([['Mango', 'Mango', 'Mango'], { Mango: 3, Zain: 0 }]);
	});

	it('a game added by hand after a restart, the players had changed ports', async () => {
		const before = await froggi();
		await before.startSet(5);
		await before.play(game(1, { id: DIRECT }), game(2, { id: NEXT, stage: 8, players: [mango(2), zain(1)] }));
		const f = await froggi(before.dir);
		await f.addByHand(2); // Zain
		await f.play(game(1, { id: NEXT, n: 3, stage: 3, players: [mango(2), zain(1)] })); // Zain
		expect([sent(f), onStream(f)]).toEqual([['Mango', 'Mango', 'Zain', 'Zain'], { Mango: 2, Zain: 2 }]);
	});

	it('"Swap" in the names dialog before game 1, and Slippi shows that they sat right (online)', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.emit('StrikePeople', true);
		await f.play(game(1, { id: DIRECT })); // Mango on port 1 wins
		expect([onStream(f), f.winners(), sent(f)]).toEqual([{ Mango: 1, Zain: 0 }, ['Mango'], ['Mango']]);
	});

	it('the same offline: the picks on the phones show it', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.emit('StrikePeople', true);
		await f.strike(MARTH, FOX); // Zain is side 1 now and takes Marth, Mango Fox
		await f.play(game(1)); // the Fox on port 1 wins
		expect([chars(f), f.winners(), sent(f)]).toEqual([{ Mango: FOX, Zain: MARTH }, ['Mango'], ['Mango']]);
	});

	it('both picked and struck on their phones: that tells who sits where, nobody is asked', async () => {
		for (const [seats, right] of [[[at(1, FOX), at(2, MARTH)], 1], [[at(1, MARTH), at(2, FOX)], 2]] as const) {
			const f = await froggi();
			await f.startSet(5);
			await f.strike(FOX, MARTH);
			const one = game(right, { players: seats as never }); // Mango's Fox wins
			await f.start(one);
			expect(chars(f)).toEqual({ Mango: FOX, Zain: MARTH }); // from the first second
			await f.end(one);
			expect([f.winners(), sent(f), onStream(f), f.set.getState().sidesSure]).toEqual([['Mango'], ['Mango'], { Mango: 1, Zain: 0 }, 'picks']);
		}
	});

	it.each(['rps', 'rpsResult', 'striking'] as const)('both picked and went on without their phones (%s): it can be a friendly, or somebody else\'s character, so the host is asked', async (until) => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(MARTH, FOX, [], until);
		await f.play(game(1)); // Mango's Fox wins on port 1
		expect([f.winners(), sent(f)]).toEqual([['Mango'], 'who won?']);
		await f.emit('StrikePeople', false);
		expect(sent(f)).toEqual(['Mango']);
	});

	it('what the host said before game 1 stays when they went on without their phones', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(FOX, MARTH, [], 'rps');
		await f.emit('StrikePeople', true);
		await f.play(game(2)); // Mango on port 2 wins with Marth
		expect([f.winners(), sent(f)]).toEqual([['Mango'], ['Mango']]);
	});

	it.each([['the same character twice', [FOX, FOX], [FOX, FOX]], ['one of them took another character', [FOX, MARTH], [FOX, FALCO]]] as const)('… %s: the host is asked', async (_, [one, two], [first, second]) => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(one, two);
		await f.play(game(1, { players: [at(1, first), at(2, second)] }));
		expect(sent(f)).toBe('who won?');
	});

	it('… in doubles both of a team have to fit', async () => {
		for (const [picked, asked] of [[[FOX, MARTH, SHEIK, FALCO], ['Blue Whales']], [[FOX, MARTH, SHEIK, SHEIK], 'who won?']] as const) {
			const f = await froggi();
			await f.emit('StartSet', ...BOTH, 5, true, 'doubles', TEAMS, '');
			await f.strike(picked[0], picked[1], [picked[2], picked[3]]);
			await f.play(game(1, { players: [at(1, MARTH, 0), at(2, FALCO, 0), at(3, FOX, 1), at(4, SHEIK, 1)] })); // the Whales on ports 1 and 2
			expect(sent(f, BOTH)).toEqual(asked);
		}
	});

	it('… and a game that is added from its replay meanwhile is not the one they picked for', async () => {
		const f = await froggi(), missed = game(1, { players: [at(1, MARTH), at(2, FOX)] });
		await f.startSet(5);
		await f.strike(FOX, MARTH);
		f.found(missed);
		await f.emit('AddSetGameFromReplay', missed.file);
		expect(sent(f)).toBe('who won?');
	});

	describe('who are you? They tapped each other\'s name', () => {
		const names = ['Mango', 'Zain'];
		/** M is Mango's phone and Z is Zain's: which name one taps, and what is picked under a name there. */
		const phones = (f: Froggi, [a, b] = names) => {
			const side = (name: string) => (f.set.getState().p1Name === name ? 1 : 2);
			const link = (name: string) => (f.set as any).tokens()[(f.set as any).link(side(name))] as string;
			return {
				tap: (phone: 'M' | 'Z', name: string) => f.emit('StrikePlayerConnect', side(name), link(name), phone),
				leave: (phone: 'M' | 'Z') => f.emit('StrikePlayerLeave', 1, undefined, phone),
				pick: (name: string, char: number, partner?: number) => f.emit('SelectCharacter', side(name), char, link(name), partner),
				/** Both tap the other one's name and pick what they play: Mango Fox, Zain Marth. */
				wrong: async () => { const p = phones(f, [a, b]); await p.tap('M', b); await p.tap('Z', a); await p.pick(b, FOX, SHEIK); await p.pick(a, MARTH, FALCO); },
				right: async () => { const p = phones(f, [a, b]); await p.tap('M', a); await p.tap('Z', b); },
				picked: () => { const { characters, p1Name, p2Name } = f.set.getState(); return { [p1Name]: characters.p1, [p2Name]: characters.p2 }; },
			};
		};
		const REST = { rps: 0, rpsResult: 1, striking: 2, playing: 3 } as const;
		/** Goes on from what both picked. */
		const until = async (f: Froggi, step: keyof typeof REST) => {
			const now = () => f.set.getState();
			if (REST[step] > 0 && now().phase === 'rps') { await f.emit('RpsChoice', 1, 'rock'); await f.emit('RpsChoice', 2, 'scissors'); }
			if (REST[step] > 1 && now().phase === 'rpsResult') await f.emit('RpsWinnerOrder', 1);
			while (REST[step] > 2 && now().phase === 'striking') await f.emit('StrikeStage', now().stages.find((stage) => !now().strikes.includes(stage)));
			expect(phase(f)).toBe(step);
		};

		it.each(['rps', 'rpsResult', 'striking', 'playing'] as const)('and then their own (%s): their characters go along, nobody is asked', async (when) => {
			for (const seats of [[at(1, FOX), at(2, MARTH)], [at(1, MARTH), at(2, FOX)]]) {
				const f = await froggi(), p = phones(f);
				await f.startSet(5);
				await p.wrong();
				await until(f, when);
				expect(p.picked()).toEqual({ Mango: MARTH, Zain: FOX });
				await p.right();
				expect(p.picked()).toEqual({ Mango: FOX, Zain: MARTH });
				await until(f, 'playing');
				const one = game(seats[0].characterId === FOX ? 1 : 2, { players: seats as never }); // Mango's Fox wins
				await f.start(one);
				expect(chars(f)).toEqual({ Mango: FOX, Zain: MARTH });
				await f.end(one);
				expect([f.winners(), sent(f)]).toEqual([['Mango'], ['Mango']]);
			}
		});

		it('… while game 1 is played, also when a phone is locked at once', async () => {
			const f = await froggi(), p = phones(f), one = game(1);
			await f.startSet(5);
			await p.wrong();
			await until(f, 'playing');
			await f.start(one);
			await p.right();
			await p.leave('M');
			await f.end(one);
			expect([f.winners(), sent(f)]).toEqual([['Mango'], ['Mango']]);
		});

		it('… after game 1: the host is asked who won it, and the games after it are right', async () => {
			const f = await froggi(), p = phones(f);
			await f.startSet(5);
			await p.wrong();
			await until(f, 'playing');
			await f.play(game(1));
			expect(sent(f)).toEqual(['Zain']); // nobody could know
			await p.right();
			expect(sent(f)).toBe('who won?');
			await f.emit('StrikePeople', !f.set.getState().sidesSwapped); // "Mango"
			expect([f.winners(), sent(f), onStream(f)]).toEqual([['Mango'], ['Mango'], { Mango: 1, Zain: 0 }]);
			await f.play(game(2, { stage: 8 }));
			expect([f.winners(), sent(f)]).toEqual([['Mango', 'Zain'], ['Mango', 'Zain']]);
		});

		it('only one of them goes to the right name: the host is asked', async () => {
			for (const locked of [false, true]) {
				const f = await froggi(), p = phones(f);
				await f.startSet(5);
				await p.wrong();
				await p.tap('M', 'Mango');
				if (locked) await p.leave('M');
				await until(f, 'playing');
				await f.play(game(1));
				expect(sent(f)).toBe('who won?');
			}
		});

		it('back and forth ends where it began', async () => {
			const f = await froggi(), p = phones(f);
			await f.startSet(5);
			await p.right();
			await p.pick('Mango', FOX);
			await p.pick('Zain', MARTH);
			await p.tap('M', 'Zain');
			await p.tap('Z', 'Mango');
			await p.right();
			expect(p.picked()).toEqual({ Mango: FOX, Zain: MARTH });
			await until(f, 'playing');
			await f.play(game(1));
			expect([f.winners(), sent(f)]).toEqual([['Mango'], ['Mango']]);
		});

		it('one phone picks for both: that is as good as two', async () => {
			const f = await froggi(), p = phones(f);
			await f.startSet(5);
			for (const [name, char] of [['Mango', FOX], ['Zain', MARTH]] as const) { await p.tap('M', name); await p.pick(name, char); }
			await until(f, 'playing');
			await f.play(game(2, { players: [at(1, MARTH), at(2, FOX)] }));
			expect([f.winners(), sent(f)]).toEqual([['Mango'], ['Mango']]);
		});

		it('what the host picked for them stays, whatever their phones do', async () => {
			const f = await froggi(), p = phones(f);
			await f.startSet(5);
			await p.tap('M', 'Zain');
			await p.tap('Z', 'Mango');
			await f.strike(FOX, MARTH);
			await p.right();
			await f.play(game(1));
			expect([f.winners(), sent(f)]).toEqual([['Mango'], ['Mango']]);
		});

		it('doubles: both characters of a team go along', async () => {
			const f = await froggi();
			await f.emit('StartSet', ...BOTH, 5, true, 'doubles', TEAMS, '');
			const p = phones(f, BOTH);
			await p.wrong(); // the Bulls play Fox and Sheik, the Whales Marth and Falco
			await p.right();
			await until(f, 'playing');
			await f.play(doubles(3));
			expect([f.winners(), sent(f, BOTH)]).toEqual([['Blue Whales'], ['Blue Whales']]);
		});
	});

	it.each(['during the warm-up', 'after the warm-up', 'while game 1 is played', 'after game 1'])('they hold each other\'s phone, the host puts the names right %s: that stays', async (when) => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(MARTH, FOX); // Mango plays Fox on port 1
		const swap = async (now: string) => { if (when === now) await f.emit('StrikePeople', !f.set.getState().sidesSwapped); };
		const warmup = game(1, { end: 'warmup' }), one = game(1);
		if (when.endsWith('warm-up')) await f.start(warmup);
		await swap('during the warm-up');
		if (when.endsWith('warm-up')) await f.end(warmup);
		await swap('after the warm-up');
		await f.start(one);
		await swap('while game 1 is played');
		await f.end(one);
		await swap('after game 1');
		expect([f.winners(), sent(f), onStream(f)]).toEqual([['Mango'], ['Mango'], { Mango: 1, Zain: 0 }]);
		await f.strike(MARTH, FOX); // still the wrong phones
		await f.play(game(2, { stage: 8 }));
		await f.strike(FOX, MARTH); // … and now the right ones
		await f.play(game(1, { stage: 3 }));
		expect([f.winners(), sent(f), chars(f)]).toEqual([['Mango', 'Zain', 'Mango'], ['Mango', 'Zain', 'Mango'], { Mango: FOX, Zain: MARTH }]);
	});
	it('they hold each other\'s phone, the host puts the names right and then takes the result of game 1 away: that stays', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(MARTH, FOX);
		await f.play(game(1));
		await f.emit('StrikePeople', !f.set.getState().sidesSwapped);
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: null, note: '' });
		await f.strike(MARTH, FOX);
		await f.play(game(2, { stage: 8 }));
		expect([f.winners(), sent(f), chars(f)]).toEqual([['Zain'], ['Zain'], { Mango: FOX, Zain: MARTH }]);
	});
	it('they picked for the next game already, each the other one\'s character, when a missed one is added: the picks say nothing about it', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.strike(MARTH, FOX);
		const missed = game(2, { ago: 1 }); // Mango was Fox on port 1, and Zain won
		f.found(missed);
		await f.emit('AddSetGameFromReplay', missed.file);
		expect(sent(f)).toBe('who won?');
		await f.emit('StrikePeople', false);
		await f.strike(MARTH, FOX);
		await f.play(game(1, { stage: 8, players: [at(1, MARTH), at(2, FOX)] }));
		expect([f.winners(), sent(f)]).toEqual([['Zain', 'Mango'], ['Zain', 'Mango']]);
	});
	it('the picks for game 2 say nothing about game 1, also when the host adds another one meanwhile', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1)); // nobody picked: who won?
		await f.strike(MARTH, FOX); // for game 2, each the other one's character
		await f.addByHand(2, 0);
		expect([f.set.getState().p1Name, sent(f)]).toEqual(['Mango', 'who won?']);
		await f.strike(MARTH, FOX); // another score, so they pick again
		await f.play(game(1, { stage: 8, players: [at(1, MARTH), at(2, FOX)] }));
		expect([f.winners(), sent(f)]).toEqual([['Zain', 'Mango', 'Mango'], ['Zain', 'Mango', 'Mango']]);
	});
	it('online "Swap" after a cancelled game: Slippi\'s names tell who it is', async () => {
		const f = await froggi();
		await f.startSet(3);
		const cancelled = game(1, { id: DIRECT });
		await f.strike(FOX, MARTH);
		await f.start(cancelled);
		await f.emit('MarkWarmup');
		await f.end(cancelled);
		await f.emit('StrikePeople', true);
		expect(chars(f)).toEqual({ Mango: FOX, Zain: MARTH });
		await f.play(game(1, { id: DIRECT, n: 2, stage: 8 }));
		expect([f.winners(), sent(f), chars(f)]).toEqual([['Mango'], ['Mango'], { Mango: FOX, Zain: MARTH }]);
	});
	it('"Swap sides", then Undo: the next game still goes to the right person', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1, { id: DIRECT })); // Mango
		await f.emit('PickStage', 8);
		await f.emit('SwapSides', 'sides');
		await f.emit('StrikeUndoAction');
		await f.play(game(1, { id: DIRECT, n: 2, stage: 8 })); // Mango
		expect([onStream(f), f.winners(), sent(f)]).toEqual([{ Mango: 2, Zain: 0 }, ['Mango', 'Mango'], ['Mango', 'Mango']]);
	});

	it('the host names the winner, Undo, and names him again: the game added by hand stays with its person', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1));
		await f.addByHand(1); // Mango
		await f.emit('PickStage', 8);
		await f.emit('StrikePeople', true); // Zain won game 1
		await f.emit('StrikeUndoAction');
		await f.emit('StrikePeople', true);
		expect([f.winners(), sent(f)]).toEqual([['Zain', 'Mango'], ['Zain', 'Mango']]);
	});

	it('doubles: "Swap its players", then Undo', async () => {
		const f = await startDoubles();
		await f.play(doubles(1));
		const before = chars(f);
		await f.emit('PickStage', 8);
		await f.emit('SwapSides', 'team1');
		await f.emit('StrikeUndoAction');
		expect(chars(f)).toEqual(before);
	});

	it('the answer to "Who won game 2?" makes it 1-1: the set goes on', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.addByHand(1); // Mango
		await f.play(game(1, { stage: 8 })); // looks like 2-0
		await f.emit('StrikePeople', true); // no, Zain won game 2
		expect([f.winners(), phase(f)]).toEqual([['Mango', 'Zain'], 'stageBan']);
		await f.play(game(2, { stage: 3 })); // Mango
		expect([f.winners(), phase(f), sent(f)]).toEqual([['Mango', 'Zain', 'Mango'], 'setComplete', ['Mango', 'Zain', 'Mango']]);
	});

	it('the answer makes it 2-0 while the next game is played: the set is over', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.addByHand(1); // Mango
		await f.play(game(2, { stage: 8 })); // looks like 1-1
		await f.strike(FOX, MARTH);
		await f.emit('StrikePeople', true); // Mango won game 2 as well
		expect([f.winners(), phase(f)]).toEqual([['Mango', 'Mango'], 'setComplete']);
	});

	it.each([['the ones Slippi has', ['Mango', 'Zain'], ['Mango']], ['other ones', ['Joseph', 'Cody'], 'who won?']])('online "Swap" in the names dialog before the first game is a wish, the names are %s', async (_, names, right) => {
		const f = await froggi();
		await f.startSet(3, names as [string, string]);
		await f.emit('StrikePeople', true);
		await f.play(game(1, { id: DIRECT })); // Mango
		expect(sent(f, names as string[])).toEqual(right);
	});

	it.each([['', false], ['a game by hand first, ', true]])('offline, %sthe same two start again and the host swaps their names before they play', async (_, byHand) => {
		const f = await froggi();
		await f.startSet(5, ['Zain', 'Mango']); // Mango sits on port 1, Zain on port 2: nothing shows it
		if (byHand) await f.addByHand(1);
		await f.play(game(1));
		await f.startSet(5, ['Zain', 'Mango']);
		await f.emit('StrikePeople', true);
		await f.play(game(2, { stage: 3 })); // Zain
		expect([f.set.getState().p1Name, f.winners(), onStream(f)]).toEqual(['Mango', ['Zain'], { Mango: 0, Zain: 1 }]);
	});

	it('online "Swap" in the names dialog while the first game is played: the host sees who plays, so it counts', async () => {
		const f = await froggi();
		await f.startSet(3, ['Cody', 'Joseph']);
		await f.start(game(1, { id: DIRECT }));
		await f.emit('StrikePeople', true);
		expect(f.shown()).toEqual(['Joseph', 'Cody']);
	});

	it.each(['is being played', 'starts'])('a game by hand makes it look like 2-0 while the next game %s: that one counts when the host says who won game 1', async (when) => {
		const f = await froggi();
		await f.startSet(3, ['Red', 'Blue']);
		await f.play(nick(1, 1, 31)); // Blue wins, Froggi takes port 1 for Red
		const next = nick(1, 3, 8);
		if (when === 'is being played') await f.start(next);
		await f.addByHand(1); // Red won game 2, Froggi missed it: 1-1, but it looks like 2-0 for Red
		if (when === 'starts') await f.start(next);
		expect(phase(f)).toBe('setComplete');
		await f.emit('StrikePeople', true); // "Who won game 1?" Blue
		await f.end(next); // Blue wins: 1-2
		expect([f.winners(), onStream(f)]).toEqual([['Blue', 'Red', 'Blue'], { Blue: 2, Red: 1 }]);
	});

	it('the set starts while a game runs that is shown with swapped sides (online)', async () => {
		const f = await froggi();
		const first = game(1, { id: DIRECT });
		await f.start(first);
		await f.emit('SwapSides', 'sides');
		expect(f.shown()).toEqual(['Zain', 'Mango']);
		await f.emit('StartSet', 'Zain', 'Mango', 3, true, 'singles');
		await f.end(first); // Mango
		expect([onStream(f), f.winners()]).toEqual([{ Zain: 0, Mango: 1 }, ['Mango']]);
	});

	it('the same offline', async () => {
		const f = await froggi();
		const first = game(2);
		await f.start(first);
		await f.emit('SwapSides', 'sides');
		expect(f.live1().map((p) => p.characterId)).toEqual([MARTH, FOX]);
		await f.startSet(3); // Mango is Player 1, as the stream shows it: the Marth on port 2
		await f.end(first); // the Marth
		expect([onStream(f), f.winners()]).toEqual([{ Mango: 1, Zain: 0 }, ['Mango']]);
	});

	it('a rematch after "Swap sides": "Start set" with the names as they are shown', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(game(1));
		await f.emit('SwapSides', 'sides');
		await f.play(game(1, { stage: 8 }));
		expect([f.shown(), phase(f)]).toEqual([['Zain', 'Mango'], 'setComplete']);
		await f.emit('StartSet', 'Zain', 'Mango', 3, true, 'singles'); // the dialog comes filled in like this
		await f.play(game(1, { stage: 3 })); // Mango
		expect([chars(f), onStream(f), f.winners()]).toEqual([{ Mango: FOX, Zain: MARTH }, { Mango: 1, Zain: 0 }, ['Mango']]);
	});

	describe.each([['', false], ['the sides were swapped, ', true]])('%sone of the two plays the next set too', (_, swapped) => {
		const next = async (names: [string, string], players: ReturnType<typeof at>[], running = false) => {
			const f = await froggi();
			await f.startSet(3);
			if (swapped) await f.emit('SwapSides', 'sides');
			await f.play(game(1), game(1, { stage: 8 }));
			const one = game(1, { stage: 3, players });
			if (running) await f.start(one);
			await f.startSet(3, names);
			const stays = f.live1().find((p) => ['Mango', 'Zain'].includes(p.displayName));
			if (stays) expect(stays.characterId).toBe(stays.displayName === 'Mango' ? FOX : MARTH); // right on stream at once
			if (!running) await f.start(one);
			const shown = chars(f);
			await f.end(one);
			return [shown, f.winners(), Object.values(onStream(f)).sort(), sent(f, names)];
		};
		it.each([[['Mango', 'Hbox']], [['Hbox', 'Mango']]] as [[string, string]][])('the winner stays on port 1, the set is called %s', async (names) => {
			const right = [{ Mango: FOX, Hbox: SHEIK }, ['Mango'], [0, 1], 'who won?'];
			expect(await next(names, [at(1, FOX), at(2, SHEIK)])).toEqual(right);
			expect(await next(names, [at(1, FOX), at(2, SHEIK)], true)).toEqual(right); // the game runs already
			expect(await next(names, [at(1, FOX), at(4, SHEIK)])).toEqual(right);
		});
		it.each([[['Zain', 'Hbox']], [['Hbox', 'Zain']]] as [[string, string]][])('the other one stays on port 2, the set is called %s', async (names) => {
			const right = [{ Zain: MARTH, Hbox: SHEIK }, ['Hbox'], [0, 1], 'who won?'];
			expect(await next(names, [at(1, SHEIK), at(2, MARTH)])).toEqual(right);
			expect(await next(names, [at(1, SHEIK), at(2, MARTH)], true)).toEqual(right);
		});
		it('the same two again, start.gg names them the other way round', async () => {
			expect(await next(['Zain', 'Mango'], [at(1, FOX), at(2, MARTH)])).toEqual([{ Mango: FOX, Zain: MARTH }, ['Mango'], [0, 1], 'who won?']);
		});
		it.each([1, 2])('online the Slippi code tells who stays, now on port %s, also when the set calls them something else', async (port) => {
			const f = await froggi();
			await f.startSet(3, ['Red', 'Blue']); // Red is Mango on Slippi
			await f.play(game(1, { id: DIRECT }));
			await f.emit('StrikePeople', false);
			if (swapped) await f.emit('SwapSides', 'sides');
			await f.play(game(1, { id: DIRECT, n: 2, stage: 8 }));
			await f.startSet(3, ['Green', 'Red']);
			await f.play(game(port, { id: NEXT, players: [mango(port), stranger(3 - port)] }));
			expect([f.winners(), sent(f, ['Green', 'Red'])]).toEqual([['Red'], 'who won?']);
		});
		it.each([1, 2])('online the next two play already when the host starts their set: who stays sits on port %s now', async (port) => {
			const f = await froggi();
			await f.startSet(3, ['Red', 'Blue']); // Red is Mango on Slippi
			const one = game(1, { id: DIRECT });
			await f.start(one);
			await f.emit('StrikePeople', false);
			await f.end(one);
			if (swapped) await f.emit('SwapSides', 'sides');
			await f.play(game(1, { id: DIRECT, n: 2, stage: 8 }));
			const next = game(port, { id: NEXT, players: [mango(port), stranger(3 - port)] });
			await f.start(next);
			await f.startSet(3, ['Green', 'Red']);
			const side = () => f.live1().findIndex((p) => p.connectCode === 'MANG#0');
			const red = () => [f.set.getState().p1Name, f.set.getState().p2Name][side()];
			expect(red()).toBe('Red');
			await f.end(next);
			expect([red(), f.winners(), f.stream()[side()]]).toEqual(['Red', ['Red'], 1]);
		});
		it('two others: the lower port is Player 1', async () => {
			expect(await next(['Hbox', 'Plup'], [at(1, FALCO), at(2, SHEIK)])).toEqual([{ Hbox: FALCO, Plup: SHEIK }, ['Hbox'], [0, 1], 'who won?']);
		});
	});
	it.each([['the sides were swapped', true], ['nobody swapped anything', false]])('doubles: the team that won plays the next set too, %s', async (_, swapped) => {
		const f = await startDoubles();
		if (swapped) await f.emit('SwapSides', 'sides');
		await f.play(doubles(1), doubles(1, 8), doubles(1, 3));
		expect(phase(f)).toBe('setComplete');
		const names = ['Green Frogs', 'Red Bulls'];
		await f.emit('StartSet', ...names, 5, true, 'doubles', { names, tags: { p1: ['Axe', 'Wizzy'], p2: ['Mango', 'Zain'] } }, '');
		await f.play(doubles(3), doubles(1, 8));
		expect([f.winners(), Object.fromEntries(f.teams().map((team, i) => [team, f.stream()[i]]))]).toEqual([['Green Frogs', 'Red Bulls'], { 'Red Bulls': 1, 'Green Frogs': 1 }]);
		expect(f.live1().map((p, i) => [f.teams()[i % 2], p.port]).sort()).toEqual([['Green Frogs', 3], ['Green Frogs', 4], ['Red Bulls', 1], ['Red Bulls', 2]]);
	});
	it('the same two again, named the other way round before the last set was over: right on stream at once', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(game(1));
		await f.startSet(5, ['Zain', 'Mango']);
		expect([f.shown(), chars(f)]).toEqual([['Zain', 'Mango'], { Zain: MARTH, Mango: FOX }]);
		await f.play(game(1, { stage: 8 }));
		expect([f.shown(), chars(f), f.winners(), f.stream()]).toEqual([['Zain', 'Mango'], { Zain: MARTH, Mango: FOX }, ['Mango'], [0, 1]]);
	});
	it('a rematch, nobody swapped anything, but Mango took port 3 during the set', async () => {
		const f = await froggi();
		const moved = (stage: number) => game(3, { stage, players: [at(2, MARTH), at(3, FOX)] });
		await f.startSet(3);
		await f.play(game(1), moved(8));
		expect([f.shown(), phase(f)]).toEqual([['Mango', 'Zain'], 'setComplete']);
		await f.emit('StartSet', 'Mango', 'Zain', 3, true, 'singles');
		await f.play(moved(3)); // Mango
		expect([chars(f), onStream(f), f.winners()]).toEqual([{ Mango: FOX, Zain: MARTH }, { Mango: 1, Zain: 0 }, ['Mango']]);
	});

	it('friendlies with typed names and "Swap sides", then "Start set" with the names as they are shown', async () => {
		const f = await froggi();
		await f.play(game(1));
		await f.emit('PlayersUpdate', f.live1().map((p) => ({ ...p, displayName: p.characterId === FOX ? 'Mango' : 'Zain' })));
		await f.emit('SwapSides', 'sides');
		expect([f.shown(), chars(f)]).toEqual([['Zain', 'Mango'], { Mango: FOX, Zain: MARTH }]);
		await f.emit('StartSet', 'Zain', 'Mango', 3, true, 'singles');
		await f.play(game(1, { stage: 8 })); // Mango
		expect([chars(f), onStream(f), f.winners()]).toEqual([{ Mango: FOX, Zain: MARTH }, { Mango: 1, Zain: 0 }, ['Mango']]);
	});

	it.each(['while game 1 is played', 'after game 1'])('doubles: Mango sits on port 2, the host says so %s', async (when) => {
		const f = await startDoubles();
		const seats = (stage: number) => game(1, { stage, players: [at(1, SHEIK, 0), at(2, FOX, 0), at(3, MARTH, 1), at(4, FALCO, 1)] });
		const first = seats(31);
		await f.start(first);
		await f.emit('LiveStatsSceneChange', 'inGame');
		const fix = () => f.emit('SetPlayerKeys', { 0: 'Red-2', 1: 'Red-1', 2: 'Blue-1', 3: 'Blue-2' }); // Edit set, More for this set: Players in this game
		if (when === 'while game 1 is played') await fix();
		await f.end(first);
		await f.emit('LiveStatsSceneChange', 'postGame');
		if (when === 'after game 1') await fix();
		const right = { Mango: FOX, Zain: SHEIK, Hbox: MARTH, Plup: FALCO };
		const then = chars(f);
		await f.play(seats(8));
		expect([then, chars(f)]).toEqual([right, right]);
	});

	it('doubles, Froggi was restarted: the missed game that Team 2 won is added by hand', async () => {
		const before = await froggi();
		await before.emit('StartSet', 'Red Bulls', 'Blue Whales', 5, true, 'doubles', TEAMS, '');
		await before.play(doubles(1));
		const f = await froggi(before.dir);
		await f.addByHand(2);
		expect([f.winners(), f.stream()]).toEqual([['Red Bulls', 'Blue Whales'], [1, 1]]);
	});

	it('offline both change ports with each other, the picks on the phones show it', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(FOX, MARTH);
		await f.play(game(1)); // Mango
		await f.strike(FOX, MARTH);
		await f.play(game(2, { stage: 8, players: [at(1, MARTH), at(2, FOX)] })); // Mango
		expect([f.winners(), sent(f)]).toEqual([['Mango', 'Mango'], ['Mango', 'Mango']]);
	});

	it('doubles: both teams change colour with each other, the picks show it', async () => {
		const f = await startDoubles();
		await f.play(doubles(1)); // Red Bulls
		await f.strike(FOX, MARTH, [SHEIK, FALCO]);
		await f.play(doubles(1, 8, [1, 0])); // Red Bulls
		expect([f.winners(), sent(f, BOTH)]).toEqual([['Red Bulls', 'Red Bulls'], ['Red Bulls', 'Red Bulls']]);
	});

	it('nobody typed a name, "Swap sides" before game 1 turns nobody: Slippi\'s names come', async () => {
		const f = await froggi();
		await f.startSet(3, ['Player 1', 'Player 2']);
		await f.emit('SwapSides', 'sides');
		await f.play(game(1, { id: DIRECT }));
		expect([f.shown(), f.set.getState().p1Name, f.set.getState().p2Name, f.winners()]).toEqual([['Mango', 'Zain'], 'Mango', 'Zain', ['Mango']]);
	});

	it('Sheik is picked on the phone and the game starts as Zelda: still the same person', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.strike(SHEIK, MARTH);
		await f.play(game(2, { players: [at(1, MARTH), at(2, 18)] }));
		expect([f.set.getState().sidesSure, f.winners()]).toEqual(['picks', ['Mango']]);
	});

	it('only one name is typed, and he plays on the other port', async () => {
		const f = await froggi();
		await f.startSet(3, ['Mango', 'Player 2']);
		await f.play(game(2, { id: DIRECT, players: [mango(2), zain(1)] }));
		expect([[f.set.getState().p1Name, f.set.getState().p2Name].sort(), f.winners()]).toEqual([['Mango', 'Zain'], ['Mango']]);
	});

	it.each(['by hand', 'from its replay'])('another match was on stream, then a game of the set is added %s: the score and the names are of the same people', async (how) => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1, { id: DIRECT })); // Mango
		const missed = game(1, { id: DIRECT, n: 2, stage: 8 }); // Mango
		await f.play(game(1, { id: UNRANKED, players: [stranger(1), mango(2)] }));
		if (how === 'by hand') await f.addByHand(1);
		else { f.found(missed); await f.emit('AddSetGameFromReplay', missed.file); }
		expect([f.winners(), onStream(f)]).toEqual([['Mango', 'Mango'], { Mango: 2, Zain: 0 }]);
	});

	it('names typed on the phones stay when the host undoes a step', async () => {
		const f = await froggi();
		await f.startSet(3, ['Player 1', 'Player 2']);
		await f.emit('SelectCharacter', 1, FOX);
		await f.emit('StrikeSetName', 1, 'Mango');
		await f.emit('StrikeSetName', 2, 'Zain');
		await f.emit('StrikeUndoAction');
		expect([f.set.getState().p1Name, f.set.getState().p2Name]).toEqual(['Mango', 'Zain']);
	});

	it.each(['before its first game', 'between two games'])('a one against one %s of a doubles set is no game of it', async (when) => {
		const f = await startDoubles();
		if (when === 'between two games') await f.play(doubles(1)); // Red Bulls
		await f.play(game(2)); // two of the four warm up
		await f.play(doubles(1, 8)); // Red Bulls
		const right = when === 'between two games' ? ['Red Bulls', 'Red Bulls'] : ['Red Bulls'];
		expect([f.winners(), sent(f, BOTH), f.stream()]).toEqual([right, right, [right.length, 0]]);
	});

	it('friendlies without a set: typed names and "Swap sides", then the next best of 3 begins', async () => {
		const f = await froggi();
		await f.play(game(1));
		await f.emit('PlayersUpdate', f.live1().map((p) => ({ ...p, displayName: p.characterId === FOX ? 'Mango' : 'Zain' })));
		await f.emit('SwapSides', 'sides');
		await f.play(game(1, { stage: 8 }));
		expect([chars(f), onStream(f)]).toEqual([{ Mango: FOX, Zain: MARTH }, { Mango: 2, Zain: 0 }]);
		await f.play(game(1, { stage: 3 })); // Mango again: 1-0
		expect([chars(f), onStream(f)]).toEqual([{ Mango: FOX, Zain: MARTH }, { Mango: 1, Zain: 0 }]);
	});
});

describe('Other names, a rematch, other colours', () => {
	it('"Start set" with other names than on stream, then "Swap" in the names dialog: the lower port is the one the host says', async () => {
		const f = await froggi();
		await f.play(game(1, { players: [at(1, MARTH), at(3, FOX)] }));
		await f.startSet(5, ['Zain', 'Mango']);
		await f.emit('StrikePeople', true); // Mango sits on port 1 now, Zain on port 2
		await f.play(game(1));
		expect([chars(f), f.winners()]).toEqual([{ Mango: FOX, Zain: MARTH }, ['Mango']]);
	});

	it('friendlies with a game by hand in between, and they connect again: one score', async () => {
		const f = await froggi();
		await f.play(game(1, { id: DIRECT })); // Mango
		await f.addByHand(2); // Zain
		await f.play(game(1, { id: NEXT, stage: 8, players: [zain(1), mango(2)] })); // Zain
		expect(onStream(f)).toEqual({ Mango: 1, Zain: 2 });
	});

	it('the only game is deleted, and in the next one they have the same character: they still sit where they sat', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(game(1), game(1, { stage: 8 })); // Mango on port 1, 2-0
		const moved = (win: number, stage: number, one: number) => game(win, { stage, players: [at(2, one), at(4, MARTH)] });
		await f.play(moved(2, 3, FOX)); // Mango on port 2, Zain on port 4
		await f.emit('RecentGamesDelete', 0);
		await f.play(moved(4, 28, MARTH)); // Zain
		expect(onStream(f)).toEqual({ Mango: 0, Zain: 1 });
	});

	it('online, the only game is deleted: "Swap" in the names dialog changes no name on stream', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.play(game(1, { id: DIRECT }));
		await f.emit('RecentGamesDelete', 0);
		await f.emit('StrikePeople', true);
		expect(f.live1().map((p) => [p.displayName, p.connectCode])).toEqual([['Mango', 'MANG#0'], ['Zain', 'ZAIN#0']]);
	});

	it.each([['a set that nobody closed', true], ['typed names', false]])('hours later the two play again, %s on stream: every name still at its seat', async (_, inSet) => {
		const f = await froggi();
		if (inSet) await f.startSet(3);
		await f.play(game(1));
		if (!inSet) await f.emit('PlayersUpdate', f.live1().map((p) => ({ ...p, displayName: p.characterId === FOX ? 'Mango' : 'Zain' })));
		await f.emit('SwapSides', 'sides');
		await f.play(game(1, { stage: 8 }));
		f.store.set('game.recent.at', Date.now() - 5 * 3600_000);
		await f.play(game(1, { stage: 3 }));
		expect([chars(f), onStream(f)]).toEqual([{ Mango: FOX, Zain: MARTH }, { Mango: 1, Zain: 0 }]);
	});

	it('game 1 by hand, then they sit the other way round: the score that flows, webhooks and Post Game get', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.addByHand(1); // Mango won
		const told: unknown[] = [];
		const { messageHandler } = f.live as never as { messageHandler: { sendMessage: (topic: string, ...payload: unknown[]) => void } };
		const send = messageHandler.sendMessage;
		messageHandler.sendMessage = (topic, ...payload) => {
			if (topic === 'PostGameStats') told.push((payload[0] as { score: number[] }).score, [...f.stream()]);
			send(topic, ...payload);
		};
		await f.play(game(1, { id: DIRECT, players: [zain(1), mango(2)] })); // Zain on port 1: 1-1
		expect([told, f.stream(), f.score()]).toEqual([[[1, 1], [1, 1]], [1, 1], [1, 1]]);
	});

	it('nobody typed names, and they sit the other way round than their phones say: Slippi\'s names', async () => {
		const f = await froggi();
		await f.startSet(3, ['Player 1', 'Player 2']);
		await f.strike(MARTH, FOX);
		await f.play(game(1, { id: DIRECT }));
		const s = f.set.getState();
		expect([s.p1Name, s.p2Name, f.winners()]).toEqual(['Mango', 'Zain', ['Mango']]);
	});

	it.each(['on', 'off'])('a missed game is added from its replay while the next one is played (the scene flow is %s)', async (flow) => {
		const f = await froggi();
		await f.startSet(5);
		const missed = game(1, { id: DIRECT, ago: 300 });
		f.found(missed);
		const next = game(2, { id: NEXT, stage: 8, players: [zain(1), mango(2)] }); // they connected again, on the other ports
		await f.start(next);
		if (flow === 'on') await f.emit('LiveStatsSceneChange', 'inGame');
		await f.emit('AddSetGameFromReplay', missed.file);
		await f.end(next);
		expect([f.winners(), sent(f)]).toEqual([['Mango', 'Mango'], ['Mango', 'Mango']]);
	});

	it('Slippi names that change between games', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1, { id: DIRECT }));
		const renamed = (win: number, n: number, stage: number) => game(win, { id: NEXT, n, stage, players: [player('ZAIN#0', 'Mango', 1, MARTH), player('MANG#0', 'Zain', 2, FOX)] });
		await f.play(renamed(2, 1, 8), renamed(1, 2, 3)); // Mango (now called Zain, on port 2), then Zain
		expect(sent(f)).toEqual(['Mango', 'Mango', 'Zain']);
	});

	it('End match for the other one, then the host says who won game 1, swaps the sides and corrects a game', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1), game(1, { stage: 8 }));
		await f.emit('StrikeEndMatch', 2);
		await f.emit('StrikePeople', true); // Zain won games 1 and 2, and the match
		expect([f.winners(), winner(f), phase(f)]).toEqual([['Zain', 'Zain'], 'Zain', 'setComplete']);
		await f.emit('SwapSides', 'sides');
		await f.emit('RecentGamesSetResult', 1, { winnerSlot: f.set.getState().p1Name === 'Mango' ? 0 : 1, note: '' });
		expect([sent(f), winner(f), onStream(f)]).toEqual([['Zain', 'Mango'], 'Zain', { Mango: 1, Zain: 1 }]);
	});

	it('a rematch after they were turned round: the phones keep their people', async () => {
		const f = await froggi();
		await f.startSet(3);
		await f.emit('StrikePlayerTokensRequest');
		const tokens = { ...(f.store.get('strike.tokens') as Record<number, string>) };
		await f.play(game(1));
		await f.emit('StrikePeople', true);
		await f.play(game(1, { stage: 8 }));
		const { p1Name, p2Name } = f.set.getState();
		await f.emit('StartSet', p1Name, p2Name, 3, true, 'singles');
		await f.emit('SelectCharacter', 1, FOX, tokens[2]); // Zain's phone, he is Player 1 now
		await f.emit('SelectCharacter', 2, MARTH, tokens[1]);
		expect([p1Name, f.store.get('strike.tokens'), f.set.getState().characters]).toEqual(['Zain', tokens, { p1: FOX, p2: MARTH }]);
	});

	it.each([['both teams change colour with each other', [1, 0]], ['one takes a new colour, the other one theirs', [1, 2]]])('doubles: %s, everybody keeps port and character', async (_, colours) => {
		const f = await froggi();
		await f.emit('StartSet', ...BOTH, 5, true, 'doubles', TEAMS, '');
		await f.play(doubles(1), doubles(3, 8, colours), doubles(1, 3, colours));
		await f.emit('StrikePeople', false);
		expect([sent(f, BOTH), f.stream(), chars(f)]).toEqual([['Red Bulls', 'Blue Whales', 'Red Bulls'], [2, 1], { Mango: FOX, Zain: SHEIK, Hbox: MARTH, Plup: FALCO }]);
	});
	it.each(['while game 2 is played', 'after game 2'])('doubles: both teams changed colour, the host fixes it %s', async (when) => {
		const f = await startDoubles();
		await f.play(doubles(1)); // Red Bulls
		const second = doubles(1, 8, [1, 0]); // Red Bulls
		await f.start(second);
		await f.emit('LiveStatsSceneChange', 'inGame');
		const fix = () => f.emit('SetPlayerKeys', { 0: 'Red-1', 1: 'Red-2', 2: 'Blue-1', 3: 'Blue-2' });
		if (when === 'while game 2 is played') await fix();
		await f.end(second);
		await f.emit('LiveStatsSceneChange', 'postGame');
		if (when === 'after game 2') await fix();
		const g = await froggi(f.dir);
		await g.play(doubles(3, 3, [1, 0])); // Blue Whales, after a restart
		expect([sent(g, BOTH), g.stream(), chars(g)]).toEqual([['Red Bulls', 'Red Bulls', 'Blue Whales'], [2, 1], { Mango: FOX, Zain: SHEIK, Hbox: MARTH, Plup: FALCO }]);
	});

	it('offline: they take each other\'s character, then both move to other ports', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.strike(FOX, FALCO);
		await f.play(game(1, { players: [at(1, FOX), at(2, FALCO)] }));
		await f.strike(FALCO, FOX);
		await f.play(game(1, { stage: 8, players: [at(1, FALCO), at(2, FOX)] }));
		await f.strike(FALCO, FOX);
		await f.play(game(3, { stage: 3, players: [at(3, FALCO), at(4, FOX)] }));
		expect(sent(f)).toEqual(['Mango', 'Mango', 'Mango']);
	});
});
