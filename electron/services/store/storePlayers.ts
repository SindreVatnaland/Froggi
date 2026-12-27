import type { Player, RankedNetplayProfile } from '../../../frontend/src/lib/models/types/slippiData';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { MessageHandler } from '../messageHandler';
import type { PlayerType } from '../../../frontend/src/lib/models/types/slippiTypes';
import { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { isEqual, isNil } from 'lodash';
import { createPlayer } from '../../utils/playerHelp';
import type { StrikeState } from '../../../frontend/src/lib/models/types/stageStriking';
import { plainTag } from '../../../frontend/src/lib/utils/startgg';
import { StartggService } from '../startggService';
import { ElectronStrikeStore } from './storeStrike';


@singleton()
export class ElectronPlayersStore {
    private players: Player[] = [
        createPlayer(0),
        createPlayer(1),
    ]
    constructor(
        @inject("ElectronLog") private log: ElectronLog,
        @inject("ClientEmitter") private clientEmitter: TypedEmitter,
        @inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
        @inject("LocalEmitter") private localEmitter: TypedEmitter,
        @inject(delay(() => ElectronStrikeStore)) strikeStore: ElectronStrikeStore,
        @inject(delay(() => StartggService)) private startgg: StartggService,
    ) {
        this.log.info("Initializing Players Store")
        this.initEventListeners();
        this.setNames = namesOf(strikeStore.getStrikeState());
        this.nameFromSet();
    }

    /** What the host's set calls everybody. null = no set. */
    private setNames: SetNames | null = null;
    /** By connect code: what Slippi calls them, or the host while there is no set. */
    private ownNames = new Map<string, string>();

    private nameFromSet(names = this.setNames) {
        if (names || this.setNames) this.players = this.players.map((player, i) => ({ ...player, displayName: this.nameOf(player, i, names) }));
        this.setNames = names;
    }

    /** Offline the side says who it is. Online the set's name is used when it is known who that is: by the Slippi code on
     *  start.gg, or because the sides are proven. Else it stays the name on Slippi. */
    private nameOf({ connectCode }: Player, side: number, names: SetNames | null): string {
        if (!connectCode) return names?.players[side] ?? '';
        const tag = names?.here && plainTag(this.startgg.tagOf(connectCode));
        return (tag && names?.players.find((name) => plainTag(name) === tag)) || (names?.sure && names.players[side]) || (this.ownNames.get(connectCode) ?? '');
    }

    /** Doubles team names set by the host without a set ('' = use "Tag & Tag"). In memory; reset for new teams. */
    private teamNames: [string, string] = ['', ''];

    getTeamNames(): [string, string] {
        return this.setNames?.teams ?? this.teamNames;
    }

    setTeamNames(names: [string, string]) {
        this.teamNames = [names[0]?.trim() ?? '', names[1]?.trim() ?? ''];
        this.messageHandler.sendMessage("TeamNames", this.getTeamNames());
    }

    /** Host swap (Edit set): the live players re-ordered now — singles [P1, P2], doubles [T1P1, T2P1, T1P2, T2P2]. */
    swapPlayers(kind: 'sides' | 'team1' | 'team2', isTeams: boolean) {
        const p = [...this.players];
        const swap = (a: number, b: number) => { if (p[a] && p[b]) [p[a], p[b]] = [p[b], p[a]]; };
        if (kind === 'sides') {
            swap(0, 1);
            if (isTeams) swap(2, 3);
            this.setTeamNames([this.teamNames[1], this.teamNames[0]]);
        } else if (isTeams) swap(kind === 'team1' ? 0 : 1, kind === 'team1' ? 2 : 3);
        this.players = p;
        this.nameFromSet();
        this.messageHandler.sendMessage('CurrentPlayers', this.players);
    }

    getCurrentPlayers(): Player[] | undefined {
        return this.players;
    }

    setCurrentPlayers(newPlayers: (Player | PlayerType)[]) {
        this.players = newPlayers.filter(player => !isNil(player)).map(player => player as Player);
        const tags = this.players.map(p => p.connectCode || p.rank?.current?.connectCode || `port${p.port}`).join(' vs ');
        this.log.info(`Setting current players: ${tags || '(none)'}`);
        this.players.forEach(player => {
            player.connectCode ||= player.rank?.current?.connectCode ?? "";
            player.displayName ||= player.rank?.current?.displayName ?? "";
        });
        this.ownNames = new Map(this.players.filter((p) => p.connectCode).map((p) => [p.connectCode, p.displayName]));
        this.nameFromSet();
        this.messageHandler.sendMessage("CurrentPlayers", this.players as Player[]);
    }

    /** Their ranks came from Slippi's server. By connect code: the host can have swapped the sides meanwhile, or others play. */
    setRanks(ranked: Player[]) {
        this.players = this.players.map((player) => ({ ...player, rank: ranked.find((p) => p.connectCode === player.connectCode)?.rank ?? player.rank }));
        this.messageHandler.sendMessage('CurrentPlayers', this.players);
    }

    setCurrentPlayerRankStats(player: RankedNetplayProfile) {
        const currentPlayer = this.players.find(p => p.connectCode === player.connectCode);
        if (!currentPlayer) return;
        for (const p of this.players) if (p.rank) p.rank = { ...p.rank, predictedRating: undefined }; // the set is over, for both
        currentPlayer.rank = { current: player, predictedRating: undefined };
        this.messageHandler.sendMessage("CurrentPlayers", this.players as Player[]);
    }

    initEventListeners() {
        this.localEmitter.on('StrikeState', (state) => {
            const names = namesOf(state);
            if (isEqual(names, this.setNames)) return;
            const teams = this.getTeamNames();
            this.nameFromSet(names);
            this.messageHandler.sendMessage('CurrentPlayers', this.players);
            if (!isEqual(teams, this.getTeamNames())) this.messageHandler.sendMessage('TeamNames', this.getTeamNames());
        });
        this.localEmitter.on('PlayersTurned', () => this.swapPlayers('sides', this.players.length > 2));
        this.clientEmitter.on('SetTeamNames', (names) => this.setTeamNames(names));
        this.clientEmitter.on("PlayersUpdate", (players: Player[]) => {
            this.setCurrentPlayers(players);
        })
    }
}

interface SetNames {
    /** By side: [1, 2], in doubles also the second player of team 1 and of team 2. '' = nobody said. */
    players: string[];
    /** The match on stream is the set's. */
    here: boolean;
    /** … and it is proven who plays on which side (in a team nobody knows who is first). */
    sure: boolean;
    teams?: [string, string];
}

const namesOf = (set: StrikeState | undefined): SetNames | null => {
    if (!set || set.phase === 'lobby') return null;
    const own = (name: string | undefined) => (!name || /^(Player|Team|Port) \d$/.test(name) ? '' : name);
    const names: [string, string] = [own(set.p1Name), own(set.p2Name)], here = !set.elsewhere;
    if (set.ruleset !== 'doubles') return { players: names, here, sure: here && set.sidesSure === true };
    return { players: [0, 1].flatMap((i) => [own(set.teamMembers?.p1[i]), own(set.teamMembers?.p2[i])]), teams: names, here, sure: false };
};
