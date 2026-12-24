import crypto from 'crypto';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import Store from 'electron-store';
import { MessageHandler } from '../messageHandler';

import type { StrikeSeat, StrikeState } from '../../../frontend/src/lib/models/types/stageStriking';
import { timeLeftOf } from '../../../frontend/src/lib/utils/strikeStageStatus';

const STORE_KEY = 'strike.state';

@singleton()
export class ElectronStrikeStore {
    constructor(
        @inject('ElectronLog') private log: ElectronLog,
        @inject('ElectronStore') private store: Store,
        @inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
    ) {
        this.log.info('Initializing Strike Store');
    }

    /** With the time that is left now: whoever gets it counts down from there, a phone's clock can be wrong. */
    getStrikeState(): StrikeState | undefined {
        const state = this.store.get(STORE_KEY) as StrikeState | undefined;
        return state && { ...state, timeLeft: timeLeftOf(state) };
    }

    /** Per-player secrets in the phone links (never part of the broadcast StrikeState). */
    getPlayerTokens(): { 1: string; 2: string } | undefined {
        return this.store.get('strike.tokens') as { 1: string; 2: string } | undefined;
    }

    setPlayerTokens(tokens: { 1: string; 2: string }) {
        this.store.set('strike.tokens', tokens);
    }

    /** The secret in this setup's own code (/set/station?k=…): the same for everybody who plays here, until the host asks for a new one. */
    getStation(): string {
        return (this.store.get('strike.station') as string | undefined) ?? this.newStation();
    }

    newStation(): string {
        const key = crypto.randomBytes(12).toString('hex');
        this.store.set('strike.station', key);
        return key;
    }

    /** Somebody scanned the setup's code and tapped their name: their link. null = an old code, or nobody plays. */
    takeSeat(player: unknown, key: unknown): StrikeSeat {
        const state = this.getStrikeState();
        if (!state || state.phase === 'lobby' || key !== this.getStation() || (player !== 1 && player !== 2)) return null;
        const link = state.sidesSwapped ? (player === 1 ? 2 : 1) : player;
        const token = this.getPlayerTokens()?.[link];
        return token ? { link, token } : null;
    }

    /** The seat a phone's link still has. null = its set is over, others play now. */
    seatOf(token: unknown): StrikeSeat {
        const tokens = this.getPlayerTokens();
        const link = token && token === tokens?.[1] ? 1 : token && token === tokens?.[2] ? 2 : null;
        return link ? { link, token: tokens![link] } : null;
    }

    setStrikeState(state: StrikeState | undefined) {
        if (state) {
            this.store.set(STORE_KEY, state);
        } else {
            this.store.delete(STORE_KEY as any);
        }
        this.messageHandler.sendMessage('StrikeState', state && { ...state, timeLeft: timeLeftOf(state) });
    }
}
