import crypto from 'crypto';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import Store from 'electron-store';
import { MessageHandler } from '../messageHandler';

import type { StrikeSeat, StrikeState } from '../../../frontend/src/lib/models/types/stageStriking';
import { isPlayed, timeLeftOf } from '../../../frontend/src/lib/utils/strikeStageStatus';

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

    /** The secrets a phone opens /set/station?k=… with. `station` = this setup's own, for phones on the same network: the same for
     *  everybody who plays here, until the host asks for a new one. `set` = in the link for players elsewhere: over with its set. */
    getKey(of: 'station' | 'set'): string {
        return (this.store.get(`strike.${of}`) as string | undefined) ?? this.newKey(of);
    }

    newKey(of: 'station' | 'set'): string {
        const key = crypto.randomBytes(12).toString('hex');
        this.store.set(`strike.${of}`, key);
        return key;
    }

    /** Whether a code still leads to the names. `away` = it came over the public link. */
    isCode(key: unknown, away: boolean): boolean {
        return (!away && key === this.getKey('station')) || (isPlayed(this.getStrikeState()) && key === this.getKey('set'));
    }

    /** Somebody opened a code and tapped their name: their link. null = an old code, or nobody plays. */
    takeSeat(player: unknown, key: unknown, away: boolean): StrikeSeat {
        const state = this.getStrikeState();
        if (!state || state.phase === 'lobby' || !this.isCode(key, away) || (player !== 1 && player !== 2)) return null;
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
