import 'reflect-metadata';
import { EventEmitter } from 'events';
import { ElectronPlayersStore } from '../../electron/services/store/storePlayers';
import { teamDisplayName } from '../../frontend/src/lib/utils/teams';

const player = (playerIndex: number, teamId: number, froggiKey: string, displayName = '') => ({ playerIndex, teamId, port: playerIndex + 1, froggiKey, displayName, connectCode: '' }) as never;

describe('team names and Start Set tags', () => {
	it('team name: typed, else "Tag & Tag" when every player has a tag, else the fallback — never ports', () => {
		expect(teamDisplayName('Team Mango', [], 'Team 1')).toBe('Team Mango');
		expect(teamDisplayName('', [player(0, 0, 'Red-1', 'Mango'), player(2, 0, 'Red-2', 'Zain')], 'Team 1')).toBe('Mango & Zain');
		expect(teamDisplayName('', [player(0, 0, 'Red-1', 'Mango'), player(2, 0, 'Red-2')], 'Team 1')).toBe('Team 1');
		expect(teamDisplayName('', [player(0, 0, 'Red-1'), player(2, 0, 'Red-2')], 'Team 1')).toBe('Team 1');
	});

	it('doubles: the teams and players are called what the running set calls them, also when the two change sides', () => {
		const emitter = new EventEmitter();
		const store = new ElectronPlayersStore({ info: jest.fn() } as never, emitter as never, { sendMessage: jest.fn() } as never, emitter as never, { getStrikeState: () => undefined } as never, { tagOf: () => undefined } as never);
		const names = () => [store.getTeamNames(), store.getCurrentPlayers()!.map((p) => p.displayName)];
		const set = (more = {}) => ({ p1Name: 'Red Bulls', p2Name: 'Blue Team', phase: 'charSelect', ruleset: 'doubles', teamMembers: { p1: ['Mango', 'Zain'], p2: ['Hbox', ''] }, ...more });
		emitter.emit('StrikeState', set());
		// slot order: T1P1, T2P1, T1P2, T2P2
		store.setCurrentPlayers([player(0, 0, 'Red-1'), player(1, 1, 'Blue-1'), player(2, 0, 'Red-2'), player(3, 1, 'Blue-2')]);
		expect(names()).toEqual([['Red Bulls', 'Blue Team'], ['Mango', 'Hbox', 'Zain', '']]);
		emitter.emit('StrikeState', set({ p1Name: 'Blue Team', p2Name: 'Red Bulls', teamMembers: { p1: ['Hbox', ''], p2: ['Mango', 'Zain'] } }));
		expect(names()).toEqual([['Blue Team', 'Red Bulls'], ['Hbox', 'Mango', '', 'Zain']]);
		emitter.emit('StrikeState', set({ phase: 'lobby' }));
		expect(names()).toEqual([['', ''], ['', '', '', '']]);
	});

	it('singles: who has no Slippi name (offline) is called what the running set calls them', () => {
		const emitter = new EventEmitter();
		const set = (p1Name: string, p2Name: string, phase = 'charSelect', ruleset = 'singles') => ({ p1Name, p2Name, phase, ruleset });
		let sent = 0;
		// The set was running when Froggi closed.
		const store = new ElectronPlayersStore({ info: jest.fn() } as never, emitter as never, { sendMessage: () => sent++ } as never, emitter as never, { getStrikeState: () => set('Mango', 'Player 2') } as never, { tagOf: () => undefined } as never);
		const names = () => store.getCurrentPlayers()!.map((p) => p.displayName);
		expect(names()).toEqual(['Mango', '']);
		emitter.emit('StrikeState', set('Mango', 'Zain'));
		emitter.emit('StrikeState', set('Mango', 'Zain', 'rps')); // nothing new to tell
		expect([names(), sent]).toEqual([['Mango', 'Zain'], 1]);
		// Fix set… → Swap sides: the set and the live players both change places.
		emitter.emit('StrikeState', set('Zain', 'Mango'));
		store.swapPlayers('sides', false);
		expect(names()).toEqual(['Zain', 'Mango']);
		expect(store.getCurrentPlayers()!.map((p) => p.playerIndex)).toEqual([1, 0]);
		// Online it is Slippi's name, as long as nobody knows who is who.
		store.setCurrentPlayers([Object.assign(player(0, 0, ''), { connectCode: 'ZAIN#0', displayName: 'zain' }), player(1, 0, '')] as never);
		expect(names()).toEqual(['zain', 'Mango']);
		emitter.emit('StrikeState', set('Player 1', 'Player 2', 'lobby'));
		expect(names()).toEqual(['zain', '']);
	});
});
