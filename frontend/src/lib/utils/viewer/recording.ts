import { toViewerState, type MinimalItem, type MinimalPost, type MinimalPre, type ViewerFrame, type ViewerPlayerState } from './renderData';

/**
 * A game as text, for everybody who can go back in it: the live page, the demo in the editor, the game on the website. The first line
 * says what game it is (JSON), each line after it is a frame: numbers in the order below, only what the drawing and the HUD read.
 */
type Numbers = (number | null)[];
const POST: (keyof MinimalPost)[] = ['playerIndex', 'internalCharacterId', 'actionStateId', 'actionStateCounter', 'positionX', 'positionY', 'facingDirection', 'shieldSize', 'lCancelStatus', 'hurtboxCollisionState', 'percent', 'stocksRemaining'];
const PRE: (keyof MinimalPre)[] = ['joystickX', 'joystickY', 'trigger'];
const ITEM: (keyof MinimalItem)[] = ['typeId', 'state', 'facingDirection', 'velocityX', 'velocityY', 'positionX', 'positionY', 'expirationTimer', 'turnipFace', 'chargePower', 'owner', 'spawnId'];
const STAGE = ['platform', 'height'];

const numbers = (from: object, keys: string[]): Numbers => keys.map((key) => {
	const value = (from as Record<string, unknown>)[key];
	return typeof value === 'number' ? Math.round(value * 1000) / 1000 : null;
});
const named = (keys: string[], values: Numbers) => Object.fromEntries(keys.map((key, i) => [key, values[i] ?? null]));

export function pack(frame: ViewerFrame): string {
	const bodies = (list: ViewerFrame['followers']) => Object.values(list ?? {}).flatMap((p) => (p?.post ? [[...numbers(p.post, POST), ...(p.pre ? numbers(p.pre, PRE) : [])]] : []));
	return JSON.stringify([frame.frame, bodies(frame.players), bodies(frame.followers), (frame.items ?? []).map((item) => numbers(item, ITEM)), (frame.stageEvents ?? []).map((event) => numbers(event, STAGE))]);
}

export function unpack(line: string): ViewerFrame {
	const [frame, players, followers, items, stageEvents] = JSON.parse(line) as [number, ...Numbers[][]];
	const bodies = (list: Numbers[]) => Object.fromEntries(list.map((values) => [values[0], { post: named(POST, values), pre: values.length > POST.length ? named(PRE, values.slice(POST.length)) : null }]));
	return { frame, players: bodies(players), followers: bodies(followers), items: items.map((values) => named(ITEM, values)), stageEvents: stageEvents.map((values) => named(STAGE, values)) };
}

/** The first frame of every game: "Ready, go" comes before 0. */
export const FIRST_FRAME = -123;

export class Recording {
	private lines = new Map<number, string>();
	private read = new Map<number, ViewerFrame>();
	first = Infinity;
	last = -Infinity;

	/** One after the other, online the last few again. Anything else is another game, or some are missing (the connection was away). */
	isNext(frame: ViewerFrame): boolean {
		return Math.abs((frame.frame ?? 0) - this.last) <= 30;
	}

	/** One that comes again was corrected: the later one counts. */
	add(frame: ViewerFrame) {
		this.put(frame.frame ?? 0, pack(frame));
	}

	private put(frame: number, line: string) {
		this.lines.set(frame, line);
		this.read.delete(frame);
		this.first = Math.min(this.first, frame);
		this.last = Math.max(this.last, frame);
	}

	text(game: object): string {
		return [JSON.stringify(game), ...this.lines.values()].join('\n');
	}

	/** Takes in the frames of such a text, up to its own newest one: on a slow line the ones after that are still on their way. Returns the first line. */
	fill(text: string) {
		const [first, ...lines] = text.split('\n'), game = JSON.parse(first), end = this.last > -Infinity ? this.last : Infinity;
		for (const line of lines) {
			const frame = parseInt(line.slice(1, 9));
			if (frame <= end) this.put(frame, line);
		}
		return game;
	}

	/** One that is missing looks like the one before it. */
	frame(frame: number): ViewerFrame | undefined {
		while (frame > this.first && !this.lines.has(frame)) frame--;
		const line = this.lines.get(frame);
		if (!line) return;
		if (this.read.size > 1000) this.read.clear();
		if (!this.read.has(frame)) this.read.set(frame, unpack(line));
		return this.read.get(frame);
	}

	/** What the drawing asks: how a player got into what they do now. */
	stateOn = (playerIndex: number, frame: number): ViewerPlayerState | undefined => {
		const player = this.frame(frame)?.players[playerIndex];
		return player?.post ? toViewerState(player.post, player.pre ?? undefined, frame) : undefined;
	};
}
