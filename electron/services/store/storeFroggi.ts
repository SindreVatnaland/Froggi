// https://www.npmjs.com/package/electron-store
import Store from 'electron-store';
import type { Froggi } from '../../../frontend/src/lib/models/types/froggiConfigTypes';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import EventEmitter2 from 'eventemitter2';
import { MessageHandler } from './../../services/messageHandler';
import { NotificationType } from '../../../frontend/src/lib/models/enum';


@singleton()
export class ElectronFroggiStore {
    constructor(
        @inject("ElectronLog") private log: ElectronLog,
        @inject("ElectronStore") private store: Store,
        @inject("ClientEmitter") private clientEmitter: EventEmitter2,
        @inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
    ) {
        this.log.info("Initializing Players Store")
        this.initStoreListeners();
        this.initEventListeners();
        this.initVersion();
    }

    getFroggiConfig(): Froggi {
        return (this.store.get("settings.froggi") ?? {}) as Froggi
    }

    setFroggiBeta(betaOptIn: boolean) {
        this.store.set("settings.froggi.betaOptIn", betaOptIn)
    }

    getCrashReportsEnabled(): boolean {
        return this.getFroggiConfig().crashReportsEnabled === true;
    }

    setCrashReportsEnabled(enabled: boolean) {
        this.store.set("settings.froggi.crashReportsEnabled", enabled);
    }

    getDiscordStatusEnabled(): boolean {
        return this.getFroggiConfig().discordStatusEnabled !== false;
    }

    /** "Watch live" on the Discord status. Off until the person wants it: everybody who sees the profile gets the public address. */
    getDiscordWatchLive(): boolean {
        return this.getFroggiConfig().discordWatchLive === true;
    }

    getMcpReadEnabled(): boolean {
        return this.getFroggiConfig().mcpReadEnabled === true;
    }

    setMcpReadEnabled(enabled: boolean) {
        this.store.set("settings.froggi.mcpReadEnabled", enabled);
    }

    getMcpWriteEnabled(): boolean {
        return this.getFroggiConfig().mcpWriteEnabled === true;
    }

    setMcpWriteEnabled(enabled: boolean) {
        this.store.set("settings.froggi.mcpWriteEnabled", enabled);
    }

    /** The chat looks at the web without asking: the person pressed Always. */
    getWebWithoutAsking(): boolean {
        return this.getFroggiConfig().webWithoutAsking === true;
    }

    setWebWithoutAsking(on: boolean) {
        this.store.set("settings.froggi.webWithoutAsking", on);
    }

    getMcpTailscaleEnabled(): boolean {
        return this.getFroggiConfig().mcpTailscaleEnabled === true;
    }

    setMcpTailscaleEnabled(enabled: boolean) {
        this.store.set("settings.froggi.mcpTailscaleEnabled", enabled);
    }

    // undefined = never asked (so the inject prompt can fire once); true/false once decided.
    getAutoInjectEnabled(): boolean {
        return this.getFroggiConfig().autoInjectEnabled === true;
    }

    isAutoInjectDecided(): boolean {
        return this.getFroggiConfig().autoInjectEnabled !== undefined;
    }

    setAutoInjectEnabled(enabled: boolean) {
        this.store.set("settings.froggi.autoInjectEnabled", enabled);
    }

    // Persisted set of overlays toggled for injection — kept outside settings.froggi so it doesn't
    // churn FroggiSettings; survives Dolphin disconnect so the toggle "stays on".
    getAutoInjectOverlayIds(): string[] {
        return (this.store.get("injection.overlayIds") as string[] | undefined) ?? [];
    }

    setAutoInjectOverlayIds(ids: string[]) {
        this.store.set("injection.overlayIds", Array.from(new Set(ids)));
    }

    // App version the demo overlays were last synced for. Kept outside settings.froggi
    // so it doesn't trigger FroggiSettings pushes. Lets startup skip the expensive
    // demo delete+reupload when nothing changed.
    /** Local bookkeeping for MCP crash diagnosis: errors the user already reported or marked resolved. */
    getErrorFlags(): Record<string, { status: 'reported' | 'resolved'; at: string; message: string }> {
        return (this.store.get("mcp.errorFlags") ?? {}) as Record<string, { status: 'reported' | 'resolved'; at: string; message: string }>;
    }

    setErrorFlags(flags: Record<string, { status: 'reported' | 'resolved'; at: string; message: string }>) {
        this.store.set("mcp.errorFlags", flags);
    }

    /** "Connect your AI apps again" (tokens became required) is shown once. */
    getMcpTokenNotice(): boolean {
        return this.store.get("mcp.tokenNoticeShown") === true;
    }

    setMcpTokenNotice() {
        this.store.set("mcp.tokenNoticeShown", true);
    }

    getDemosSyncedVersion(): string | undefined {
        return this.store.get("overlays.demosSyncedVersion") as string | undefined;
    }

    setDemosSyncedVersion(version: string) {
        this.store.set("overlays.demosSyncedVersion", version);
    }

    private initVersion() {
        const version = this.store.get("__internal__.migrations.version") as string;
        this.log.info("Froggi Version", version);
        this.store.set("settings.froggi.version", version);
        this.store.set("settings.froggi.platform", process.platform);
    }

    private initStoreListeners() {
        this.store.onDidChange(`settings.froggi`, async (value) => {
            this.log.info("Froggi Settings Changed", value)
            this.messageHandler.sendMessage("FroggiSettings", value as Froggi);
        });
    }

    private initEventListeners() {
        this.clientEmitter.on('BetaOptIn', (optIn: boolean) => {
            this.messageHandler.sendMessage("Notification", "Restart required to apply changes", NotificationType.Info, 3000);
            this.setFroggiBeta(optIn);
        });
        this.clientEmitter.on('SetCrashReportsEnabled', (enabled: boolean) => {
            this.setCrashReportsEnabled(enabled);
        });
        this.clientEmitter.on('SetDiscordStatusEnabled', (enabled: boolean) => {
            this.store.set("settings.froggi.discordStatusEnabled", enabled);
        });
        this.clientEmitter.on('SetDiscordWatchLive', (enabled: boolean) => {
            this.store.set("settings.froggi.discordWatchLive", enabled);
        });
        this.clientEmitter.on('SetMcpReadEnabled', (enabled: boolean) => {
            this.setMcpReadEnabled(enabled);
        });
        this.clientEmitter.on('SetMcpWriteEnabled', (enabled: boolean) => {
            this.setMcpWriteEnabled(enabled);
        });
        this.clientEmitter.on('SetWebWithoutAsking', (on: boolean) => {
            this.setWebWithoutAsking(on === true);
        });
        this.clientEmitter.on('SetMcpTailscaleEnabled', (enabled: boolean) => {
            this.setMcpTailscaleEnabled(enabled);
        });
        this.clientEmitter.on('SetAutoInjectEnabled', (enabled: boolean) => {
            this.setAutoInjectEnabled(enabled);
        });
        this.clientEmitter.on('SetCloseAction', (action: 'minimize' | 'quit' | null) => {
            if (action) {
                this.store.set('settings.froggi.closeAction', action);
            } else {
                this.store.delete('settings.froggi.closeAction');
            }
        });
    }

}
