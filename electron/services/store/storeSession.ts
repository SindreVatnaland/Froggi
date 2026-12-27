// https://www.npmjs.com/package/electron-store
import Store from 'electron-store';
import type { RankedNetplayProfile, SessionStats } from '../../../frontend/src/lib/models/types/slippiData';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { MessageHandler } from '../messageHandler';
import { dateTimeNow, getHoursDifference } from '../../utils/functions';
import { ElectronCurrentPlayerStore } from './storeCurrentPlayer';
import { ElectronSettingsStore } from './storeSettings';
import { isNil } from 'lodash';
import { isNewSeason } from '../../../frontend/src/lib/utils/playerRankHelper';


@singleton()
export class ElectronSessionStore {
    private listeners: Function[] = [];
    constructor(
        @inject("ElectronLog") private log: ElectronLog,
        @inject("ElectronStore") private store: Store,
        @inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
        @inject(delay(() => ElectronCurrentPlayerStore)) private storeCurrentPlayer: ElectronCurrentPlayerStore,
        @inject(delay(() => ElectronSettingsStore)) private storeSettings: ElectronSettingsStore,
    ) {
        this.log.info("Initializing Session Store");
        this.initPlayerListener();
    }

    async getSessionStats(): Promise<SessionStats | undefined> {
        const player = await this.storeCurrentPlayer.getCurrentPlayer();
        if (!player) return;
        return this.store.get(`player.${player.connectCode}.session`) as SessionStats;
    }

    /** `now`: what Slippi says at this moment. What was stored can be from days ago, or from the season before. */
    async resetSessionStats(now?: RankedNetplayProfile) {
        const player = await this.storeCurrentPlayer.getCurrentPlayer();
        if (!player) return;
        const currentRankedStats = now ?? player.rank?.current;
        if (!currentRankedStats) return;
        const session: SessionStats = {
            startRankStats: currentRankedStats,
            startTime: dateTimeNow(),
            currentRankStats: currentRankedStats,
            latestUpdate: dateTimeNow(),
        };
        this.store.set(`player.${player.connectCode}.session`, session);
        return session;
    }

    async checkAndResetSessionStats(now?: RankedNetplayProfile): Promise<boolean> {
        const session = await this.getSessionStats();
        const hoursSinceLastUpdate = session && getHoursDifference(new Date(session?.latestUpdate), dateTimeNow());
        if (!session || isNil(hoursSinceLastUpdate) || (hoursSinceLastUpdate >= 6) || isNewSeason(session.currentRankStats, now)) {
            this.log.info(`Resetting session stats (last update ${hoursSinceLastUpdate?.toFixed(1) ?? 'n/a'}h ago)`);
            await this.resetSessionStats(now);
            return true;
        }
        return false;
    }

    async updateSessionStats(rankStats: RankedNetplayProfile | undefined) {
        this.log.verbose(`Updating session stats: ${rankStats?.connectCode ?? 'unknown'} rating=${rankStats?.rating?.toFixed(1) ?? 'n/a'}`);
        if (await this.checkAndResetSessionStats(rankStats)) return;
        if (!rankStats) return;
        const player = await this.storeCurrentPlayer.getCurrentPlayer();
        if (!player) return;
        const session = await this.getSessionStats();
        if (!session) return;
        session.latestUpdate = dateTimeNow();
        session.currentRankStats = rankStats;
        this.store.set(`player.${player.connectCode}.session`, session);
    }

    private initPlayerListener() {
        this.store.onDidChange(`settings.currentPlayer.connectCode`, async () => {
            this.unsubscribeListeners()
            this.initListeners()
        })
        this.initListeners();
    }

    private initListeners() {
        const connectCode = this.storeSettings.getCurrentPlayerConnectCode();
        if (!connectCode) return;
        this.listeners = [
            this.store.onDidChange(`player.${connectCode}.session`, (value) => {
                console.log("SessionStats", value)
                this.messageHandler.sendMessage("SessionStats", value as SessionStats)
            }),
        ]
    }

    private unsubscribeListeners() {
        this.listeners.forEach(unsubscribe => unsubscribe())
    }
}
