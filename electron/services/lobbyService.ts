import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import type { App } from 'electron';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { joinLink } from '../../frontend/src/lib/utils/shortCode';
import { DirectService } from './directService';
import { BUILD_PUBLIC_GAME_WEBHOOK } from './reportWebhooks';
import { scopedLog } from '../utils/logger';

/**
 * "Public game": the game this Froggi hosts by code, as a post on the Froggi Discord. It says when the place is taken,
 * and is gone when the game starts or the host stops.
 */
@singleton()
export class LobbyService {
	private readonly webhook = process.env.DISCORD_PUBLIC_GAME_WEBHOOK?.trim() || BUILD_PUBLIC_GAME_WEBHOOK || '';
	private hostName = 'Player';
	isPublic = false;
	private isFull = false;
	private messageId: string | null = null;
	/** One after the other: a post must be there before it can be changed or deleted. */
	private last: Promise<unknown> = Promise.resolve();

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('App') private app: App,
		@inject('LocalEmitter') localEmitter: TypedEmitter,
		@inject('ClientEmitter') clientEmitter: TypedEmitter,
		@inject(delay(() => DirectService)) private direct: DirectService,
	) {
		this.log = scopedLog(this.log, 'Lobby');
		localEmitter.on('CurrentPlayer', (player) => {
			if (player?.displayName) this.hostName = player.displayName;
		});
		clientEmitter.on('SetLobbyPublic', (isPublic) => this.setPublic(isPublic));
		localEmitter.on('DirectState', (state) => {
			if (state?.role !== 'host') return this.setPublic(false);
			this.setFull(state.status === 'connected');
		});
		for (const topic of ['BingoState', 'IronManState'] as const) localEmitter.on(topic, ({ session }: { session: unknown }) => {
			if (session) this.setPublic(false);
		});
	}

	private setPublic(isPublic: boolean) {
		if (isPublic === this.isPublic || (isPublic && this.direct.state?.role !== 'host')) return;
		this.isPublic = isPublic;
		this.isFull = this.direct.state?.status === 'connected';
		this.direct.isPublic = isPublic;
		if (isPublic) this.discord('POST');
		else this.discord('DELETE');
	}

	/** Froggi closes: the post must not outlive the game. */
	takeDown(): Promise<unknown> {
		this.setPublic(false);
		return this.last;
	}

	private setFull(isFull: boolean) {
		if (!this.isPublic || isFull === this.isFull) return;
		this.isFull = isFull;
		this.discord('PATCH');
	}

	private post() {
		const code = this.direct.state?.code ?? '';
		return {
			embeds: [{
				title: '🐸 Froggi game open',
				description: `**${this.hostName}** is looking for someone to play with.\n**Version:** ${this.app.getVersion()}\n\n` + (this.isFull || !code
					? '**Full:** somebody joined.'
					// Discord makes no link of a froggi:// address: the page on the site opens Froggi.
					: `**[▶ Click here to join](${joinLink(code)})**\nor type this code in Froggi → Minigames → Join: \`${code}\``),
				color: this.isFull ? 0xf59e0b : 0x4ade80,
			}],
		};
	}

	private discord(method: 'POST' | 'PATCH' | 'DELETE') {
		if (!this.webhook) return;
		const body = method === 'DELETE' ? undefined : JSON.stringify(this.post());
		this.last = this.last.then(async () => {
			if (method !== 'POST' && !this.messageId) return;
			const res = await fetch(method === 'POST' ? `${this.webhook}?wait=true` : `${this.webhook}/messages/${this.messageId}`, {
				method, body, headers: { 'Content-Type': 'application/json' },
			});
			if (!res.ok && res.status !== 404) return this.log.warn(`Public game: ${method} failed with HTTP ${res.status}`);
			if (method === 'POST') this.messageId = ((await res.json()) as { id?: string }).id ?? null;
			if (method === 'DELETE') this.messageId = null;
		}).catch((err) => this.log.warn(`Public game: ${method} failed:`, err));
	}
}
