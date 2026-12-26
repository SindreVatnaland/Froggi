import { isEqual, sortBy } from 'lodash';
import { delay, inject, singleton } from 'tsyringe';
import { ElectronGamesStore } from './store/storeGames';
import { ElectronLiveStatsStore } from './store/storeLiveStats';
import { ElectronPlayersStore } from './store/storePlayers';
import type { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import type { BingoSession } from '../../frontend/src/lib/models/types/bingo';
import type { IronManSession } from '../../frontend/src/lib/models/types/ironman';
import type { Minigame } from '../../frontend/src/lib/models/types/minigame';
import { minigameOf } from '../../frontend/src/lib/utils/minigame';

/**
 * What Bingo and Iron Man have in common for everything that shows or follows them: how far each is, and a match against a
 * friend in the place of a set. The two services know their game; this one puts it on stream, and tells flows when a match
 * starts and when it is over, like a set.
 */
@singleton()
export class MinigameService {
	private bingo: BingoSession | null = null;
	private ironMan: IronManSession | null = null;
	/** The match on stream, as flows know it. */
	private shown: Minigame | null = null;

	constructor(
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject(delay(() => ElectronLiveStatsStore)) private storeLiveStats: ElectronLiveStatsStore,
		@inject(delay(() => ElectronGamesStore)) private storeGames: ElectronGamesStore,
		@inject(delay(() => ElectronPlayersStore)) private storePlayers: ElectronPlayersStore,
	) {
		this.localEmitter.on('BingoState', ({ session }) => {
			this.bingo = session;
			this.show();
		});
		this.localEmitter.on('IronManState', ({ session }) => {
			this.ironMan = session;
			this.show();
		});
		this.localEmitter.on('CurrentPlayers', () => this.ironMan?.role === 'local' && this.show());
		this.localEmitter.on('Minigame', (minigame) => this.tellFlows(minigame));
	}

	private show() {
		const minigame = minigameOf(this.bingo, this.ironMan), before = this.storeLiveStats.getMinigame();
		if (minigame && this.ironMan?.role === 'local') { // two at this computer: the names that the host typed on the Dashboard
			const players = sortBy(this.storePlayers.getCurrentPlayers() ?? [], 'playerIndex'), online = players.some((player) => player.connectCode);
			// One of them plays online in between, or the match is over: the names stay.
			if (before && (online || minigame.match?.winner) && minigame.match?.id === before.match?.id) minigame.names = before.names;
			else if (!online) minigame.names = [players[0]?.displayName || minigame.names[0], players[1]?.displayName || minigame.names[1]];
		}
		// A match that is off the stream stays off it.
		const isOff = !!minigame?.match && minigame.match.id === before?.match?.id && !before.onStream;
		const now = minigame && { ...minigame, onStream: !!minigame.match && !isOff };
		if (!isEqual(now, before)) this.storeGames.showMinigame(now);
	}

	private tellFlows(minigame: Minigame | null) {
		const before = this.shown, now = minigame?.onStream ? minigame : null;
		this.shown = now;
		const isSame = before?.match?.id === now?.match?.id;
		if (before && !isSame && !before.match!.winner) this.isOver(before);
		if (!now) return;
		const { match, names: [p1Name, p2Name] } = now;
		if (!isSame && !match!.roundWinner && !match!.score.some(Boolean)) this.localEmitter.emit('SetStarted', { p1Name, p2Name: p2Name!, bestOf: match!.bestOf, ruleset: 'singles', newSet: true });
		if (match!.winner && !(isSame && before?.match?.winner)) this.isOver(now);
	}

	private isOver({ names: [p1Name, p2Name], match }: Minigame) {
		const { score, winner } = match!;
		this.localEmitter.emit('MatchOver', { p1Name, p2Name: p2Name!, score: score.join('-'), winner: winner && (winner === 'local' ? p1Name : p2Name), cancelled: !winner });
	}
}
