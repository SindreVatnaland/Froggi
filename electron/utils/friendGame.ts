import type { MessageEvents, TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import type { GameStartTypeExtended } from '../../frontend/src/lib/models/types/slippiData';
import type { FrameEntryType } from '../../frontend/src/lib/models/types/slippiTypes';
import type { MessageHandler } from '../services/messageHandler';
import { InGameState } from '../../frontend/src/lib/models/enum';
import { slimFrame } from '../../frontend/src/lib/utils/viewer/slimFrames';

export type RunningGame = NonNullable<Parameters<MessageEvents['OpponentGameState']>[0]>;
type Slippi = GameStartTypeExtended['players'];

/** About 30 pictures a second. */
const FRAME_MS = 33;

/** From the other Froggi: checked, because it comes from outside. */
const isGame = (game: RunningGame | undefined): game is RunningGame => {
	const isNumber = (value: unknown) => value == null || Number.isFinite(value);
	return !!game && Array.isArray(game.score) && game.score.length === 2 && game.score.every(Number.isFinite) && isNumber(game.playerIndex)
		&& (game.settings === null || (Array.isArray(game.settings?.players) && game.settings.players.length <= 4 && isNumber(game.settings.stageId)
			&& (game.settings.players as Record<string, unknown>[]).every((player) => Number.isInteger(player?.playerIndex) && isNumber(player.characterId) && isNumber(player.characterColor))))
		&& (game.frame === null || (typeof game.frame?.players === 'object' && !!game.frame.players));
};

/** Two friends in a minigame see each other's running game: mine goes to them, theirs to this Froggi's windows and overlays.
 *  The same for Bingo and Iron Man. */
export class FriendGame {
	/** Theirs. Between two games without a frame, null once they have left. */
	theirs: RunningGame | null = null;
	private settings: GameStartTypeExtended | null = null;
	private score: number[] = [0, 0];
	/** Ports, Player 1 first. */
	private ports: number[] = [];
	private sentAt = 0;
	private isPlaying = false;

	constructor(
		localEmitter: TypedEmitter,
		private messageHandler: Pick<MessageHandler, 'sendMessage'>,
		private link: { readonly open: boolean; send(message: { type: 'OpponentFrame'; opponent: RunningGame }): void },
		private myPort: (players: Slippi) => number | null | undefined,
	) {
		localEmitter.on('GameSettings', (settings) => (this.settings = settings ?? null));
		localEmitter.on('RecentGames', (games) => (this.score = games?.at(-1)?.score ?? [0, 0])); // of the people who play, not a match's rounds
		localEmitter.on('CurrentPlayers', (players) => (this.ports = (players ?? []).map((player) => player.playerIndex)));
		localEmitter.on('GameFrame', (frame) => this.onFrame(frame));
		localEmitter.on('GameState', (state) => state !== InGameState.Running && state !== InGameState.Paused && this.isOver());
		for (const end of ['PostGameStats', 'GameEndWithoutReplay'] as const) localEmitter.on(end, () => this.isOver());
	}

	/** Who they play now. */
	get character(): number | null {
		if (!this.theirs?.frame) return null;
		const players = (this.theirs.settings?.players ?? []) as { playerIndex: number; characterId: number | null }[];
		return players.find((player) => player.playerIndex === this.theirs!.playerIndex)?.characterId ?? null;
	}

	receive(game: RunningGame | undefined) {
		if (isGame(game)) this.show(game);
	}

	/** They left, or the connection is lost. */
	gone() {
		if (this.theirs) this.show(null);
	}

	private show(game: RunningGame | null) {
		this.theirs = game;
		this.messageHandler.sendMessage('OpponentGameState', game);
	}

	private onFrame(frame: FrameEntryType | null | undefined) {
		const now = Date.now();
		if (!frame?.players || !this.link.open || now - this.sentAt < FRAME_MS) return;
		this.sentAt = now;
		this.isPlaying = true;
		this.send(slimFrame(frame as never) as RunningGame['frame']);
	}

	private isOver() {
		if (!this.isPlaying) return;
		this.isPlaying = false;
		this.send(null);
	}

	private send(frame: RunningGame['frame']) {
		const { settings } = this;
		this.link.send({
			type: 'OpponentFrame',
			opponent: {
				// Only what the viewer and the overlays need. Player 1 first: the score beside it is by side, not by port.
				settings: settings && {
					stageId: settings.stageId,
					isTeams: settings.isTeams ?? false,
					startingTimerSeconds: settings.startingTimerSeconds ?? 480,
					players: (settings.players ?? []).filter(Boolean).sort((a, b) => this.ports.indexOf(a.playerIndex) - this.ports.indexOf(b.playerIndex)).map((player) => ({
						playerIndex: player.playerIndex, characterId: player.characterId, characterColor: player.characterColor, teamId: player.teamId ?? null,
					})),
				},
				frame,
				score: this.score,
				playerIndex: this.myPort(settings?.players ?? []) ?? null,
			},
		});
	}
}
