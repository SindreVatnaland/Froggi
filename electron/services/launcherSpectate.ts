import { inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import path from 'path';
import WebSocket from 'ws';
import { scopedLog } from '../utils/logger';
import { ElectronSettingsStore } from './store/storeSettings';

/** Where the launcher listens, unless its settings say another port. */
const PORT = 49809;
const AGAIN_MS = 10_000;
/** So many files of broadcasts are remembered: the one that is played, and what Dolphin is a little behind with. */
const FILES = 20;

/** Somebody streams their games to this person. `name` is their connect code (the launcher fills it in), `player` their name on Slippi. */
export interface Broadcast {
	id: string;
	name: string;
	player: string;
}

/**
 * The Slippi Launcher's Spectate Remote Control on this computer (its Spectate page, "Start Server"): which broadcasts there are,
 * open one in Dolphin, and which file it is written to. The launcher lets in one program at a time, so Froggi is only there while
 * somebody needs it (`want`). When it isn't there nobody hears of it. Names come from strangers: text, nothing else.
 */
@singleton()
export class LauncherSpectate {
	private ws: WebSocket | undefined;
	private timer: NodeJS.Timeout | undefined;
	private wanted = false;
	connected = false;
	broadcasts: Broadcast[] = [];
	/** Broadcasts that are open here → their Dolphin. */
	private open = new Map<string, string>();
	/** The Dolphin that showed one last: the next one goes there too. */
	private window: string | undefined;
	/** Connect codes by broadcast, also of those that are over. */
	private names = new Map<string, string>();
	/** File → its broadcast. */
	private files = new Map<string, unknown>();
	private trouble = '';

	/** Something above is different. */
	changed = () => {};
	/** The person closed the Dolphin that showed this one. */
	closed = (_id: string) => {};
	/** That game's file is complete. */
	ended = (_file: string) => {};

	constructor(@inject('ElectronLog') private log: ElectronLog, @inject(ElectronSettingsStore) private settings: ElectronSettingsStore) {
		this.log = scopedLog(this.log, 'Launcher');
	}

	/** Be there, or leave it to other programs. */
	want(wanted: boolean) {
		if (wanted === this.wanted) return;
		this.wanted = wanted;
		clearTimeout(this.timer);
		if (wanted) return this.connect();
		const { ws } = this;
		this.gone();
		ws?.close();
	}

	/** Whose Slippi account is on this computer. */
	me = () => this.settings.getCurrentPlayerConnectCode() ?? '';

	private gone() {
		const was = this.connected;
		this.ws = undefined;
		this.connected = false;
		this.broadcasts = [];
		this.open.clear();
		if (was) this.changed();
	}

	private connect() {
		const ws = (this.ws = new WebSocket(`ws://127.0.0.1:${this.settings.getSlippiLauncherSettings()?.spectateRemoteControlPort ?? PORT}`, 'spectate-protocol', { handshakeTimeout: 5000 }));
		ws.on('error', () => undefined); // not there, or another program is connected: "close" follows
		ws.on('open', () => {
			if (this.ws !== ws) return ws.close();
			this.log.info('Connected to the Slippi Launcher');
			this.connected = true;
			this.list();
			this.changed();
		});
		ws.on('message', (data) => {
			if (this.ws !== ws) return;
			try {
				this.hear(JSON.parse(String(data)));
			} catch (err) {
				this.log.warn('The Slippi Launcher said something else', err);
			}
		});
		ws.on('close', () => {
			if (this.ws !== ws) return;
			this.gone();
			this.timer = setTimeout(() => this.connect(), AGAIN_MS);
		});
	}

	private say(op: string, more: object = {}) {
		if (this.connected) this.ws?.send(JSON.stringify({ op, ...more }));
	}

	/** The launcher doesn't say by itself when a broadcast begins: the answer comes through `changed`. */
	list() {
		this.say('list-broadcasts-request');
	}

	/** In the Dolphin that is open already, else in a new one. */
	watch(id: string) {
		this.say('spectate-broadcast-request', { broadcastId: id, ...(this.window && { dolphinId: this.window }) });
	}

	isOpen = (id: string) => this.open.has(id);

	/** The connect code of whose computer wrote this file ('' = it has none). undefined = it is no broadcast of this launcher. */
	broadcasterOf = (file: string): string | undefined => {
		file = path.resolve(file);
		return this.files.has(file) ? this.names.get(String(this.files.get(file))) ?? '' : undefined;
	};

	private shows(id: unknown, dolphin: unknown) {
		if (typeof id !== 'string' || typeof dolphin !== 'string') return;
		for (const [other, its] of this.open) if (its === dolphin) this.open.delete(other);
		this.open.set(id, dolphin);
		this.window = dolphin;
	}

	private hear(said: any) {
		const { op, err, broadcastId, dolphinId, filePath } = said ?? {};
		if (err) {
			if (this.trouble !== String(err)) this.log.warn(`${op}: ${err}`); // it is asked again and again
			this.trouble = String(err);
			return;
		}
		switch (op) {
			case 'list-broadcasts-response':
				if (!Array.isArray(said.broadcasts)) return;
				this.broadcasts = said.broadcasts.flatMap((b: any) => (typeof b?.id === 'string' ? [{ id: b.id, name: String(b.name ?? ''), player: String(b.broadcaster?.name ?? '') }] : []));
				for (const { id, name } of this.broadcasts) this.names.set(id, name);
				break;
			case 'spectating-broadcasts-event':
				for (const one of Array.isArray(said.spectatingBroadcasts) ? said.spectatingBroadcasts : []) {
					this.shows(one?.broadcastId, one?.dolphinId);
					this.writes(one?.filePath, one?.broadcastId);
				}
				break;
			case 'spectate-broadcast-response':
				this.shows(broadcastId, dolphinId);
				break;
			case 'new-file-event':
				this.shows(broadcastId, dolphinId);
				this.writes(filePath, broadcastId);
				break;
			case 'game-end-event':
				if (typeof filePath === 'string') this.ended(path.resolve(filePath));
				return;
			case 'stop-broadcast-response':
				this.open.delete(broadcastId);
				break;
			case 'dolphin-closed-event': {
				const id = [...this.open].find(([, its]) => its === dolphinId)?.[0];
				if (!id) return;
				this.open.delete(id);
				this.closed(id);
				break;
			}
			default:
				return;
		}
		this.changed();
	}

	private writes(file: unknown, id: unknown) {
		if (typeof file !== 'string' || !file) return;
		this.files.set(path.resolve(file), id);
		if (this.files.size > FILES) this.files.delete(this.files.keys().next().value!);
	}
}
