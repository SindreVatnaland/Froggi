import type { GameStartTypeExtended, GameStats } from '../models/types/slippiData';
import { CHARACTERS_EXTERNAL_INTERNAL } from '../models/constants/characterData';
import { findSettingsPlayer } from './gamePredicates';
import { sidesWith } from './sides';

/** The two ports of a game that is added by hand: whoever is on stream, by side (0 = Player/Team 1, whatever port they sit on). */
export const portsOnStream = (shown: { playerIndex: number }[] | undefined): number[] => (shown && shown.length > 1 ? [shown[0].playerIndex, shown[1].playerIndex] : [0, 1]);

/** What a game that is added by hand starts from: the last one of the same two, else two Captain Falcons. */
export const settingsByHand = (last: GameStartTypeExtended | null | undefined, ports: number[]): GameStartTypeExtended =>
	last && ports.every((port) => findSettingsPlayer(last.players, port))
		? last
		: ({
				players: ports.map((port, side) => ({ playerIndex: port, port: port + 1, characterId: 0, startStocks: 4, characterColor: 0, connectCode: '', displayName: `Player ${side + 1}`, userId: '' })),
				matchInfo: {},
				timerType: 2,
				startingTimerSeconds: 480,
			} as unknown as GameStartTypeExtended);

/** A game Froggi has no replay of. `characters`, `stocks` (left) and `winner` by side. */
export const gameByHand = ({ settings, ports, stageId, characters, stocks, winner }: { settings: GameStartTypeExtended; ports: number[]; stageId: number; characters: number[]; stocks: number[]; winner: number | null }): GameStats =>
	({
		gameEnd: { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: [0, 1, 2, 3].map((port) => ({ playerIndex: port, position: winner !== null && port === ports[winner] ? 0 : 1 })) },
		isMock: true,
		lastFrame: {
			frame: 0,
			followers: [],
			players: Object.fromEntries(ports.map((port, side) => [port, { pre: {}, post: { playerIndex: port, internalCharacterId: CHARACTERS_EXTERNAL_INTERNAL[characters[side]], stocksRemaining: stocks[side] } }])),
		},
		postGameStats: null,
		score: [0, 0],
		settings: { ...settings, stageId, players: settings.players.map((p) => (ports.includes(p?.playerIndex) ? { ...p, characterId: characters[ports.indexOf(p.playerIndex)] } : p)) },
		sides: sidesWith(settings, ports),
		timestamp: null,
		isReplay: false,
	}) as unknown as GameStats;
