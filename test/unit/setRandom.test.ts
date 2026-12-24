import 'reflect-metadata';
import { at, closeAll, FALCO, FOX, froggi, game, mango, MARTH, player, SHEIK, stranger, zain, type Game } from './helpers/setHarness';
import { entrantOf, gameData } from '../../frontend/src/lib/utils/startgg';
import { setWinnerOf } from '../../frontend/src/lib/utils/strikeStageStatus';
import { winnersKnown } from '../../frontend/src/lib/utils/strikeSides';

/**
 * Random sets: games, clicks of the host, restarts, other ports and other matches in any order. A book beside it knows who really
 * won; names, score, stream and start.gg must agree with it. RUNS=200 KINDS=online,doubles FROM=1000 npx jest setRandom (after compiling).
 */
type Person = 0 | 1; // entrant 1 or 2 of the set
type Kind = 'online' | 'nick' | 'offline' | 'picks' | 'mixed' | 'doubles' | 'doublesPicks' | 'doublesOnline'; // mixed = they hold each other's phone
const NAMES: Record<Kind, [string, string]> = {
	online: ['Mango', 'Zain'], nick: ['Red', 'Blue'], offline: ['Mango', 'Zain'], picks: ['Mango', 'Zain'], mixed: ['Mango', 'Zain'],
	doubles: ['Bulls', 'Whales'], doublesPicks: ['Bulls', 'Whales'], doublesOnline: ['Bulls', 'Whales'],
};
const random = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

async function simulate(kind: Kind, seed: number, steps: number): Promise<{ log: string[]; wrong?: string }> {
	const r = random(seed * 7919 + 13);
	for (let i = 0; i < 5; i++) r();
	const pick = <T,>(list: readonly T[]): T => list[Math.floor(r() * list.length)];
	const log: string[] = [];
	const names = [...NAMES[kind]] as [string, string];
	const doubles = kind.startsWith('doubles'), online = kind === 'online' || kind === 'nick' || kind === 'doublesOnline', picks = kind === 'picks' || kind === 'mixed' || kind === 'doublesPicks';
	let mixed = kind === 'mixed', put = !mixed; // put = the host put the names right
	const bestOf = pick([3, 5] as const), needed = Math.ceil(bestOf / 2);
	let session = 0, n = 0, stage = 0, made = 0;
	const nextStage = () => [31, 8, 3, 2, 28, 32][stage++ % 6];
	// Where the people sit: singles a port each, doubles two ports each and a colour.
	let seat: [number[], number[]] = doubles ? pick([[[1, 2], [3, 4]], [[3, 4], [1, 2]], [[1, 3], [2, 4]], [[2, 3], [1, 4]], [[2, 4], [1, 3]]]) as [number[], number[]] : online ? pick([[[1], [2]], [[2], [1]]]) as [number[], number[]] : pick([[[1], [2]], [[2], [1]], [[1], [3]], [[4], [2]], [[3], [4]]]) as [number[], number[]];
	const colour: [number, number] = pick([[0, 1], [1, 0], [2, 0]] as const) as unknown as [number, number];
	let chars: [number[], number[]] = [[FOX, SHEIK], [MARTH, FALCO]], played = chars; // played = the ones of the last game
	let moved = false, reseated = false, recoloured = 0; // since the last game: with too much of it nobody could tell who is who
	const MEMBERS = [['Mango', 'Armada'], ['Zain', 'Hbox']];
	const people = (them: [number[], number[]]) => ([0, 1] as Person[]).flatMap((who) => seat[who].map((port, i) => online
		? doubles ? player(`${MEMBERS[who][i].toUpperCase()}#0`, MEMBERS[who][i], port, them[who][i], colour[who]) : (who ? zain : mango)(port, them[who][0])
		: at(port, them[who][i], doubles ? colour[who] : null)));
	const make = (winner: Person, more: object = {}, them = chars): Game => game(seat[winner][0], { players: people(them) as never, ...(online ? { id: `mode.${doubles ? 'teams' : 'direct'}-2026-${seed}-${session}`, n: ++n } : {}), stage: nextStage(), ago: -0.005 * ++made, ...more });

	let f = await froggi();
	const list: { by: Person; hand: boolean; named?: Person | null }[] = [];
	const counted = () => { const out: Person[] = [], wins = [0, 0]; for (const g of list) { const by = g.named === undefined ? g.by : g.named; if (by === null) continue; out.push(by); if (++wins[by] >= needed) return { out, wins, over: true }; } return { out, wins, over: false }; };
	const state = () => f.set.getState();
	const sideOf = (who: Person): 1 | 2 => (state().p1Name === names[who] ? 1 : 2);
	let foreign = false, playing: Game | null = null, doubt = false, cancelled = false, shownAs: Record<number, string> = {};
	const files: { game: Game; by: Person }[] = [];
	const correct = async () => {
		const s = state(), all = s.games.filter((g) => !g.warmup), first = all.findIndex((g) => !g.byName);
		doubt = false;
		if (first >= 0 && sideOf(counted().out[first]) !== all[first].winner) await f.emit('StrikePeople', !s.sidesSwapped);
	};
	const say = (what: string) => log.push(what);

	const start = async () => {
		if (doubles) await f.emit('StartSet', names[0], names[1], bestOf, true, 'doubles', { names, tags: { p1: MEMBERS[0], p2: MEMBERS[1] } }, '');
		else await f.startSet(bestOf, names);
	};
	const choose = async () => { // both pick on their phones; what each side's phone says goes with the person
		let one = (sideOf(0) === 1 ? 0 : 1) as Person, two = (1 - one) as Person;
		if (mixed && put && r() < 0.2) { say('they swap phones'); mixed = false; }
		if (mixed) [one, two] = [two, one];
		const until = pick(['playing', 'playing', 'playing', 'rps', 'rpsResult', 'striking'] as const);
		await f.strike(chars[one][0], chars[two][0], [chars[one][1], chars[two][1]], until);
		if (state().phase !== 'playing') say(`(only until ${state().phase}, the rest without the phones)`);
	};
	const answer = async () => { // StartggCard.svelte
		const s = state(), all = s.games.filter((g) => !g.warmup), first = all.findIndex((g) => !g.byName);
		if (winnersKnown(s) || first < 0) return false;
		const truth = counted().out[first];
		await f.emit('StrikePeople', !!s.sidesSwapped !== (sideOf(truth) !== all[first].winner));
		return true;
	};
	const between: Record<string, () => Promise<unknown>> = {
		swap: async () => { say('swap sides'); await f.emit('SwapSides', 'sides'); },
		hand: async () => {
			const who = pick([0, 1] as const), last = playing || foreign ? list.length : pick([list.length, list.length, 0]);
			say(`by hand: ${names[who]} at ${last}`);
			if (foreign && counted().over) return void log.pop(); // for the match on stream: the set is over
			await f.addByHand(sideOf(who), foreign ? Infinity : last);
			list.splice(foreign ? list.length : last, 0, { by: who, hand: true });
			foreign = false;
		},
		delete: async () => { if (foreign || !list.length) return; const i = Math.floor(r() * list.length); say(`delete ${i}`); await f.emit('RecentGamesDelete', i); list.splice(i, 1); if (mixed && list.every((g) => g.hand)) put = false; },
		move: async () => { if (foreign || list.length < 2) return; const a = Math.floor(r() * list.length), b = Math.floor(r() * list.length); say(`move ${a} to ${b}`); await f.emit('RecentGamesReorder', a, b); if (a !== b) list.splice(b, 0, ...list.splice(a, 1)); },
		result: async () => {
			if (foreign || !list.length) return;
			const i = Math.floor(r() * list.length), who = pick([0, 1, null] as const);
			say(`result of ${i}: ${who === null ? 'nobody' : names[who]}`);
			await f.emit('RecentGamesSetResult', i, { winnerSlot: who === null ? null : sideOf(who) - 1, note: '' });
			list[i].named = who;
		},
		answer: async () => { if (foreign) return; const s = [...log]; if (await answer()) { log.splice(0, log.length, ...s, 'the answer'); } },
		restart: async () => { say('restart'); f = await froggi(f.dir); await f.emit('nothing'); if (playing) await f.start(playing); },
		undo: async () => { say('undo'); await f.emit('StrikeUndoAction'); },
		strikes: async () => { const s = state(); if (s.phase === 'stageBan') { say('ban'); await f.emit('StrikeStage', s.stages[0]); } else if (s.phase === 'stagePick') { say('pick a stage'); await f.emit('PickStage', s.stages[0]); } else if (s.phase === 'charSelect' && !picks) { /* a pick would be a hint about the seats */ } },
		foreign: async () => { if (playing || doubles) return; say('unranked in between'); foreign = true; await f.play(game(pick([1, 2]), { id: `mode.unranked-2026-${seed}-${++session}`, players: (online ? pick([[stranger(1), mango(2)], [mango(1), stranger(2)], [zain(1), stranger(2)], [stranger(1), player('X#1', 'X', 2, FOX)]]) : [stranger(1), player('X#1', 'X', 2, FOX)]) as never })); n = 0; },
		ports: async () => {
			if (playing) return;
			if (online) { session++; n = 0; seat = [seat[1], seat[0]]; shownAs = {}; say('new session, other ports'); return; }
			if (doubles) return;
			// alone to a free port: the characters or the other one's port tell
			if (chars !== played) return;
			moved = true;
			const who = pick([0, 1] as const), free = [1, 2, 3, 4].filter((p) => !seat.flat().includes(p));
			seat[who] = [pick(free)]; say(`${names[who]} moves to port ${seat[who][0]}`);
		},
		nothing: async () => undefined,
		rename: async () => { const who = pick([0, 1] as const), name = `${names[who]}x`; say(`the host calls ${names[who]} ${name}`); await f.emit('StrikeSetName', sideOf(who), name); names[who] = name; },
		phoneRename: async () => {
			const who = pick([0, 1] as const), name = `${names[who]}y`, link = (who + 1) as 1 | 2, side = state().sidesSwapped ? 3 - link : link;
			say(`${names[who]} types ${name} on the phone`);
			await f.emit('StrikeSetName', side, name, (f.store.get('strike.tokens') as Record<number, string>)[link]); names[who] = name;
		},
		misclick: async () => { // the host answers wrong at first
			const s = state(), all = s.games.filter((g) => !g.warmup), first = all.findIndex((g) => !g.byName);
			if (foreign || winnersKnown(s) || first < 0) return;
			say('a wrong answer'); doubt = true;
			await f.emit('StrikePeople', !!s.sidesSwapped !== (sideOf(counted().out[first]) === all[first].winner));
		},
		correct: async () => { if (doubt && !foreign) { say('Names: swap'); await correct(); } },
		cancel: async () => { if (playing && state().phase === 'playing') { say('cancel game'); cancelled = true; await f.emit('MarkWarmup'); } },
		load: async () => {
			if (playing || foreign || !files.length) return;
			const swapped = pick([false, true]);
			say(`load all ${files.length} replays${swapped ? ', swapped' : ''}`);
			f.found(...files.map((g) => g.game));
			await f.emit('LoadSetGames', files.map((g) => g.game.file), true, swapped);
			doubt = false;
			put = !mixed; // counted anew: the host looks at the names again
			shownAs = {};
			list.splice(0, list.length, ...files.map(({ by }) => ({ by, hand: false })));
		},
		missed: async () => {
			if (playing || foreign) return;
			const who = pick([0, 1] as const), g = make(who, {}, played);
			say(`missed, from its replay: ${names[who]} wins on port ${seat[who]}${chars === played ? '' : ', still with their own characters'}`);
			files.push({ game: g, by: who });
			f.found(g);
			await f.emit('AddSetGameFromReplay', g.file);
			list.push({ by: who, hand: false });
		},
		characters: async () => { if (!picks || playing || moved || chars !== played || state().phase === 'playing') return; say('they take each other\'s characters'); chars = [chars[1], chars[0]]; },
		early: async () => { if (!picks || playing || foreign || ['playing', 'setComplete'].includes(state().phase)) return; say('they pick for the next game already'); await choose(); },
		member: async () => { if (!doubles) return; const kind = pick(['team1', 'team2']); say(`swap the players of ${kind}`); await f.emit('SwapSides', kind); },
		colours: async () => { if (!doubles || playing || reseated || chars !== played) return; moved = true; recoloured += 2; colour.reverse(); say('they change colours with each other'); },
		colour: async () => { if (!doubles || playing || (reseated && recoloured) || chars !== played) return; moved = true; recoloured++; const who = pick([0, 1] as const), free = [0, 1, 2].find((c) => !colour.includes(c))!; colour[who] = free; say(`${names[who]} take colour ${free}`); },
		seats: async () => { if (!doubles || playing || recoloured > 1 || chars !== played) return; moved = reseated = true; seat = pick([[[1, 2], [3, 4]], [[3, 4], [1, 2]], [[1, 3], [2, 4]], [[2, 3], [1, 4]], [[2, 4], [1, 3]]]) as [number[], number[]]; shownAs = {}; say(`seats ${JSON.stringify(seat)}`); },
	};
	const ops = Object.keys(between);
	const check = (): string | undefined => {
		const s = state(), truth = counted(), got = f.winners(), want = truth.out.map((who) => names[who]);
		// Every phone still plays for the same person.
		const tokens = f.store.get('strike.tokens') as Record<1 | 2, string>;
		for (const link of [1, 2] as const) { const side = f.set['tokenPlayer'](tokens[link]); if ([s.p1Name, s.p2Name][side! - 1] !== names[link - 1]) return `link ${link} plays for ${[s.p1Name, s.p2Name][side! - 1]}`; }
		if (!winnersKnown(s) || doubt) return undefined;
		if (JSON.stringify(got) !== JSON.stringify(want)) return `winners ${got} instead of ${want}`;
		const entrants = names.map((name) => ({ id: name, name, tags: [name] }));
		const sent = gameData(s.games, { id: '1', entrants } as never, !!s.sidesSwapped).map((g) => g.winnerId);
		if (JSON.stringify(sent) !== JSON.stringify(want)) return `start.gg gets ${sent} instead of ${want}`;
		if (truth.over !== (s.phase === 'setComplete')) return `phase ${s.phase} at ${truth.wins}`;
		if (truth.over) { const won = entrantOf({ entrants } as never, setWinnerOf(s), !!s.sidesSwapped).name, right = names[truth.wins[0] > truth.wins[1] ? 0 : 1]; if (won !== right) return `start.gg gets the winner ${won} instead of ${right}`; }
		if (foreign) return undefined;
		if (!s.sidesSure && list.some((g) => !g.hand && g.named === undefined)) return undefined; // decided by hand before it: nobody was asked who won that one
		if (kind === 'nick' && !names.includes(f.shown()[0])) return undefined; // Slippi's names: the set doesn't know yet who is who
		const [one] = f.stream(), leader = doubles ? f.teams() : f.shown().slice(0, 2);
		// Everything on the list counts for the stream, also after the set was decided.
		const all = [0, 1].map((who) => list.filter((g) => (g.named === undefined ? g.by : g.named) === who).length);
		const first = kind === 'nick' ? (f.shown()[0] === 'Mango' ? 0 : f.shown()[0] === 'Zain' ? 1 : f.shown()[0] === names[0] ? 0 : 1) : online && !doubles && f.shown()[0] === 'Mango' ? 0 : leader[0] === names[0] ? 0 : 1;
		if (one !== all[first]) return `stream: ${leader} ${f.stream()} instead of ${all}`;
		return undefined;
	};
	const seated = (): string | undefined => { // while a game is played: everybody's character next to their name
		if (!winnersKnown(state()) || !state().sidesSure || doubt) return undefined;
		if (doubles) for (const p of f.live1()) { // offline which of the two it is is a guess: but always the same one
			const was = shownAs[p.playerIndex];
			if (was && was !== p.displayName) return `port ${p.playerIndex + 1} was ${was}, now ${p.displayName}`;
			shownAs[p.playerIndex] = p.displayName;
		}
		for (const p of f.live1()) {
			const who = seat[0].includes(p.playerIndex + 1) ? 0 : 1, i = f.live1().indexOf(p);
			const name = doubles ? f.teams()[i % 2] : p.displayName;
			const want = doubles ? names[who] : online ? (who ? 'Zain' : 'Mango') : names[who];
			if (name !== want && !(online && name === names[who])) return `${name} is shown for ${want}'s port ${p.playerIndex + 1}`;
		}
		return undefined;
	};
	say(`best of ${bestOf}, seats ${JSON.stringify(seat)}${doubles ? ` colours ${colour}` : ''}`);
	await start();
	await f.emit('StrikePlayerTokensRequest');
	let wrong = check();
	for (let i = 0; i < steps && !wrong; i++) {
		// It looks over only because nobody said yet who sits where: the host clears that up before they go on.
		if (state().phase === 'setComplete' && !counted().over && !foreign) { say('(the host clears it up)'); doubt ? await correct() : await answer(); wrong = check(); if (wrong) break; }
		if (r() < 0.55 && !counted().over) {
			if (picks) { say('picks'); if (state().phase !== 'playing') await choose(); }
			const winner = pick([0, 1] as const);
			playing = make(winner);
			played = chars;
			moved = reseated = false;
			recoloured = 0;
			say(`game: ${names[winner]} wins on port ${seat[winner]}`);
			await f.start(playing);
			foreign = false;
			if (!put && f.shown()[seat[0][0] < seat[1][0] === (f.live1()[0].playerIndex < f.live1()[1].playerIndex) ? 0 : 1] !== names[0]) { say('  the host puts the names right'); await f.emit('StrikePeople', !state().sidesSwapped); }
			put = kind !== 'mixed' || !!state().sidesSure; // with each other's phone the names can turn later: the host sees that too
			wrong = seated();
			if (!wrong && r() < 0.3) { const op = pick(ops.filter((o) => ['swap', 'hand', 'answer', 'restart', 'delete', 'undo', 'cancel', 'cancel', 'rename', 'member', 'correct', 'misclick'].includes(o))); say('  (while it is played)'); await between[op](); wrong = seated(); }
			if (counted().over) { // a game by hand decided it: this one is a friendly, but Froggi can't know while nobody said who is who
				const goesOn = state().phase !== 'setComplete' && !cancelled;
				await f.end(playing);
				if (goesOn) list.push({ by: winner, hand: false });
				playing = null;
				break;
			}
			if (state().phase === 'setComplete') { say('(the host clears it up)'); await correct(); } // over by a wrong answer, but they are playing
			await f.end(playing);
			if (!cancelled) { list.push({ by: winner, hand: false }); files.push({ game: playing, by: winner }); }
			cancelled = false;
			playing = null;
		} else await between[pick(ops)]();
		wrong ??= check();
	}
	if (!wrong && !foreign) { // in the end the host answers, when it is still open
		if (doubt) { say('Names: swap'); await correct(); }
		if (await answer()) say('the answer');
		wrong = check();
	}
	return { log, wrong };
}

beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
afterAll(closeAll);
jest.setTimeout(600000);

const KINDS = (process.env.KINDS ?? 'online,nick,offline,picks,mixed,doubles,doublesPicks,doublesOnline').split(',') as Kind[];
const FROM = Number(process.env.FROM ?? 0), RUNS = Number(process.env.RUNS ?? 3);
it.each(KINDS)('%s', async (kind) => {
	const bad: string[] = [];
	for (let seed = FROM; seed < FROM + RUNS; seed++) {
		let out: Awaited<ReturnType<typeof simulate>>;
		try { out = await simulate(kind, seed, 3 + (seed % 7)); } catch (err) { out = { log: [`seed ${seed}`], wrong: `crash: ${(err as Error).stack?.split('\n').slice(0, 3).join(' | ')}` }; }
		if (out.wrong) bad.push(`[${kind} ${seed}] ${out.log.join('; ')}\n      => ${out.wrong}`);
	}
	bad.sort((a, b) => a.length - b.length);
	expect(bad.slice(0, 4)).toEqual([]); // the shortest ones, step by step
});

const DOUBLES = Number(process.env.DOUBLES ?? 0.35);
/** Sets in a row at one setup or online, also in doubles: somebody plays on, somebody new sits down, called in any order. Whoever
 *  plays on is right on stream from "Start set" on, and with them every win, without a word of the host. */
it('somebody plays on in the next set', async () => {
	const bad: string[] = [];
	for (let seed = FROM; seed < FROM + RUNS * 3; seed++) {
		const r = random(seed * 7919 + 13), pick = <T,>(list: readonly T[]): T => list[Math.floor(r() * list.length)];
		for (let i = 0; i < 5; i++) r();
		// Everybody has characters of their own; in doubles the names are teams.
		const plays: Record<string, number[]> = { Mango: [FOX, 0], Zain: [MARTH, 1], Hbox: [SHEIK, 12], Plup: [FALCO, 17] }, everybody = Object.keys(plays);
		const online = r() < 0.4, nick = r() < 0.5, doubles = r() < DOUBLES, log: string[] = [`${online ? 'online' : 'at one setup'}${doubles ? ', doubles' : ''}`];
		const ports = () => pick(doubles ? [[[1, 2], [3, 4]], [[3, 4], [1, 2]], [[1, 3], [2, 4]], [[2, 3], [1, 4]], [[2, 4], [1, 3]]] : [[[1], [2]], [[2], [1]], [[1], [3]], [[4], [2]], [[3], [4]], [[4], [3]]]);
		const colours = () => pick([[0, 1], [1, 0], [2, 0], [1, 2]]);
		let two = [pick(['Mango', 'Hbox']), pick(['Zain', 'Plup'])], seat = ports(), colour = colours(), session = 0, n = 0, stage = 0, made = 0, stays: string | null = null, wrong = '';
		const people = () => two.flatMap((who, i) => seat[i].map((port, k) => (online ? player(`${who.toUpperCase()}#${k}`, `${who}${k || ''}${nick ? ' on Slippi' : ''}`, port, plays[who][k], doubles ? colour[i] : null) : at(port, plays[who][k], doubles ? colour[i] : null))));
		const make = (who: string) => game(seat[two.indexOf(who)][0], { players: people() as never, ...(online ? { id: `mode.${doubles ? 'teams' : 'direct'}-2026-${seed}-${session}`, n: ++n } : {}), stage: [31, 8, 3, 2, 28, 32][stage++ % 6], ago: -0.005 * ++made });
		const f = await froggi(), state = () => f.set.getState();
		/** What the set calls them, by the characters on stream. */
		const called = (who: string) => { const i = f.live1().findIndex((p) => plays[who].includes(p.characterId as number)); return i < 0 ? 'nobody' : [state().p1Name, state().p2Name][i % 2]; };
		const look = (when: string) => { if (called(stays!) !== stays) wrong ||= `${when}: ${stays} is called ${called(stays!)}`; };
		for (let set = 0; set < 4 && !wrong; set++) {
			const names = pick([[...two], [...two].reverse()]) as [string, string], wins: string[] = [];
			let running: Game | null = null, first = pick(two);
			if (stays && r() < 0.25) { running = make(first); log.push(`${first}'s game on ports ${seat} begins`); await f.start(running); }
			if (r() < 0.5) { log.push('Close set'); await f.emit('ResetSet'); }
			log.push(`Start set: ${names.map((who) => `${who} (port ${seat[two.indexOf(who)]}${doubles ? `, colour ${colour[two.indexOf(who)]}` : ''})`).join(' vs ')}`);
			if (doubles) await f.emit('StartSet', ...names, 3, true, 'doubles', { names, tags: { p1: [`${names[0]} A`, `${names[0]} B`], p2: [`${names[1]} A`, `${names[1]} B`] } }, '');
			else await f.startSet(3, names);
			if (stays) look('Start set');
			while (!wrong && Math.max(...two.map((who) => wins.filter((w) => w === who).length)) < 2) {
				const who = running ? first : pick(two), g = running ?? make(who);
				if (!running) await f.start(g);
				running = null;
				if (stays) look(`game ${wins.length + 1}`);
				else if (!wins.length && called(two[0]) !== two[0]) { log.push('Names: Swap'); await f.emit('StrikePeople', !state().sidesSwapped); }
				await f.end(g);
				wins.push(who);
				log.push(`${who} wins`);
				if (JSON.stringify(f.winners()) !== JSON.stringify(wins)) wrong ||= `winners ${f.winners()} instead of ${wins}`;
				if (r() < 0.2) { log.push('swap sides'); await f.emit('SwapSides', 'sides'); }
			}
			stays = pick(two);
			const leaves = two.indexOf(stays) ? 0 : 1, free = [1, 2, 3, 4].filter((port) => !seat.flat().includes(port)), others = everybody.filter((who) => !two.includes(who));
			two = two.map((who, i) => (i === leaves ? pick(others) : who));
			if (online) { session++; n = 0; seat = ports(); colour = colours(); }
			else if (doubles) colour = colour.map((it, i) => (i === leaves && r() < 0.5 ? 3 - colour[0] - colour[1] : it)); // the new team takes the third one
			else if (r() < 0.3) seat = seat.map((it, i) => (i === leaves ? [pick(free)] : it));
		}
		if (wrong) bad.push(`[${seed}] ${log.join('; ')}\n      => ${wrong}`);
	}
	bad.sort((a, b) => a.length - b.length);
	expect(bad.slice(0, 4)).toEqual([]);
});
