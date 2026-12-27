// https://www.npmjs.com/package/electron-store
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import type Store from 'electron-store';
import { MessageHandler } from '../messageHandler';
import { ConnectionState } from '../../../frontend/src/lib/models/enum';
import type { GameProgram } from '../../../frontend/src/lib/models/types/injectorTypes';


@singleton()
export class ElectronDolphinStore {
    private dolphinConnectionState: ConnectionState | undefined;
    /** The games Froggi looks for, with what each of them does now (slippi.ts). */
    programs: GameProgram[] = [];
    /** Where the game that runs saves its replays, when that isn't Slippi's folder. */
    replayFolder: string | undefined;
    constructor(
        @inject("ElectronLog") private log: ElectronLog,
        @inject('ElectronStore') private store: Store,
        @inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
    ) {
        this.log.info("Initializing Dolphin Store")
    }

    /** The programs the person added as their game, the newest first. Not in settings.froggi: every overlay and phone gets that. */
    getAddedGames(): string[] {
        return (this.store.get('games.added') as string[] | undefined) ?? [];
    }

    setAddedGames(names: string[]) {
        this.store.set('games.added', names);
    }

    getDolphinConnectionState(): ConnectionState | undefined {
        return this.dolphinConnectionState;
    }

    setDolphinConnectionState(state: ConnectionState) {
        this.dolphinConnectionState = state;
        this.messageHandler.sendMessage("DolphinConnectionState", this.dolphinConnectionState);
        return this.dolphinConnectionState;
    }
}
