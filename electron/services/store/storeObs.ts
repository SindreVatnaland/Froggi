// https://www.npmjs.com/package/electron-store
import Store from 'electron-store';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { MessageHandler } from '../messageHandler';
import { Obs, ObsAuth, ObsConnection, ObsInputs, ObsLive, ObsScenes } from '../../../frontend/src/lib/models/types/obsTypes';
import { OBSResponseTypes } from 'obs-websocket-js';
import { ConnectionState } from '../../../frontend/src/lib/models/enum';



@singleton()
export class ElectronObsStore {
    private store: Store = new Store();
    private obsConnectionState: ConnectionState = ConnectionState.Disconnected;
    constructor(
        @inject("ElectronLog") private log: ElectronLog,
        @inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
    ) {
        this.log.info("Initializing Obs Store")
        // The saved state is from the last run (e.g. "Searching") — nothing is connected at startup.
        this.store.set('obs.connection.state', ConnectionState.Disconnected);
        this.initListeners();
    }

    setDefaultObsAuth() {
        const auth = this.getAuth();
        if (!auth) this.store.set('obs.auth', { ipAddress: '127.0.0.1', port: 4455, password: '' });
    }

    getObs(): Obs | undefined {
        return this.store.get('obs') as Obs;
    }

    getAuth(): ObsAuth | undefined {
        return this.store.get('obs.auth') as ObsAuth;
    }

    getPassword(): string | undefined {
        return this.store.get('obs.auth.password') as string;
    }

    setPassword(password: string) {
        this.store.set('obs.auth.password', password);
    }

    getIpAddress(): string {
        return (this.store.get('obs.auth.ipAddress') ?? "127.0.0.1") as string;
    }

    setIpAddress(ip: string) {
        this.store.set('obs.auth.ipAddress', ip);
    }

    getPort(): string {
        return (this.store.get('obs.auth.port') ?? "4455") as string;
    }

    setPort(port: string) {
        this.store.set('obs.auth.port', port);
    }

    getConnection(): ObsConnection {
        return (this.store.get('obs.connection') ?? {}) as ObsConnection;
    }

    getConnectionState(): ConnectionState {
        return this.obsConnectionState;
    }

    setConnectionState(state: ConnectionState) {
        this.obsConnectionState = state;
        this.store.set('obs.connection.state', state);
        if (state === ConnectionState.Connected) this.store.set('obs.connection.lastConnectedAt', new Date().toISOString());
    }

    setInputs(inputs: ObsInputs[]) {
        this.store.set('obs.connection.inputs', inputs);
    }

    setItems<Type extends keyof OBSResponseTypes>(items: OBSResponseTypes[Type][]) {
        this.store.set('obs.connection.items', items);
    }

    setReplayBufferState<Type extends keyof OBSResponseTypes>(state: OBSResponseTypes[Type]) {
        this.store.set('obs.connection.replayBufferState', state);
    }

    /** What viewers or a recording see right now: neither while Froggi isn't connected to OBS. */
    getLive(): ObsLive {
        const live = this.obsConnectionState === ConnectionState.Connected ? this.getConnection().live : undefined;
        return live ?? { streaming: false, recording: false };
    }

    setLive(live: ObsLive) {
        this.store.set('obs.connection.live', live);
    }

    setScenes(scenes: ObsScenes) {
        this.store.set('obs.connection.scenes', scenes);
    }

    private initListeners() {
        this.store.onDidChange("obs.connection", (connection) => {
            const port = this.getPort();
            this.messageHandler.sendMessage("ObsConnection", { ...(connection as ObsConnection), port } as ObsConnection);
        })
    }
}
