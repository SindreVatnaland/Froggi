/**
 * Linux: where the game's picture is on the screen, for the see-through window that lies on it (electron/linuxOverlay.ts). Slippi's Dolphin
 * is an X11 program everywhere: in a Wayland desktop the X server is XWayland, and that one knows only the X11 programs.
 */
import { createClient, type Client, type Display } from 'x11';
import type { Area } from './fitOverlay';
import type { Game } from './gamePrograms';

export type FollowedGame = Pick<Game, 'pid' | 'name' | 'kind'>;
/** A program's window. `program` = its WM_CLASS. Titles are private: compared here, never written down. */
export type ProgramWindow = { id: number; pid?: number; program: string; title: string; area?: Area };
/** Why there is no picture to lie on: no window yet, minimized or on another desktop, something is in front of it, or the desktop can't show see-through windows. */
export type Unseen = 'noWindow' | 'away' | 'behind' | 'notSeeThrough';

/** The window list, titles and what is inside the game's window are read with every tenth look, its place with each. */
const FRESH = 10;
const VIEWABLE = 2;
const EVERY_DESKTOP = 0xffffffff;
/** Always in front or behind of everything: they don't count as being in front of the game. */
const NOT_IN_FRONT = ['DOCK', 'DESKTOP', 'NOTIFICATION', 'TOOLTIP', 'SPLASH'].map((type) => `_NET_WM_WINDOW_TYPE_${type}`);

const size = (area?: Area) => (area ? area.width * area.height : 0);
const overlap = (a: Area, b: Area) =>
	Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 8 && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 8;

/**
 * Dolphin has two windows, or one: in a game the title of the one with the picture says what runs ("… | OpenGL | … | Super Smash Bros. Melee").
 * A game started through another program (AppImage, Flatpak) has a different process number than the one that was found: then its name counts.
 * KDE's file manager is called Dolphin too.
 */
export function pickGameWindow(windows: ProgramWindow[], game: FollowedGame): ProgramWindow | undefined {
	const named = ({ program, title }: ProgramWindow) =>
		game.kind === 'dolphin' ? /dolphin-emu/i.test(program) || /^(Faster Melee|Slippi|Dolphin)[^|]*\|/.test(title) : program.toLowerCase().includes(game.name.toLowerCase());
	const own = windows.filter(({ pid }) => pid === game.pid);
	const all = own.length ? own : windows.filter(named);
	const running = all.filter(({ title }) => title.includes('|'));
	return (running.length ? running : all).sort((a, b) => size(b.area) - size(a.area))[0];
}

/** Which window inside a window has the picture: the one that takes most of it. Below the menus, or all of it. The last one is on top. */
export const mainChild = (outer: Area, children: { id: number; area?: Area }[]) =>
	children.filter(({ area }) => size(area) > size(outer) / 2).reduce<{ id: number; area?: Area } | undefined>((best, child) => (size(child.area) >= size(best?.area) ? child : best), undefined);

export class GameWindow {
	private found = 0;
	private inside = 0;
	private looks = 0;

	private constructor(
		private x: Client,
		private root: number,
		private wayland: boolean,
	) {}

	/** Fails when there is no X server. `ended`: it went away. `stream`: a test's own server. */
	static open = (ended: () => void, wayland = Boolean(process.env.WAYLAND_DISPLAY), stream?: unknown) =>
		new Promise<GameWindow>((resolve, reject) => {
			createClient({ stream, shm: false, disableBigRequests: true }, (err: Error | undefined, display: Display) => {
				if (err) return reject(err);
				resolve(new GameWindow(display.client, display.screen[0].root, wayland));
			})
				.on('error', (err: { error?: number }) => err.error === undefined && ended()) // with a number: only one question about a window that has just closed
				.on('end', ended);
		});

	close = () => this.x.stream.destroy();

	/** Puts Froggi's own window back on top: a window manager may lay the game over it. */
	raise = (id: number) => this.x.RaiseWindow(id);

	/** Where the picture is now, or why it can't be seen. */
	look = async (game: FollowedGame): Promise<Area | Unseen> => {
		const stacking = await this.numbers(this.root, '_NET_CLIENT_LIST_STACKING');
		const list = stacking.length ? stacking : await this.numbers(this.root, '_NET_CLIENT_LIST');
		if (!list.includes(this.found) || ++this.looks % FRESH === 0) await this.find(list, game);
		if (!this.found) return 'noWindow';
		const [area, seen, [active], glass] = await Promise.all([
			this.area(this.inside),
			this.isSeen(this.found),
			this.numbers(this.root, '_NET_ACTIVE_WINDOW'),
			this.wayland || this.ask<number>('GetSelectionOwner', await this.atom('_NET_WM_CM_S0')),
		]);
		if (!area) {
			this.found = 0; // closed, or drawn anew for full screen
			return 'noWindow';
		}
		if (!seen) return 'away';
		if (!glass) return 'notSeeThrough';
		if (active === this.found) return area;
		// Programs made for Wayland are not in the list, and nothing says where they are: whichever is in use counts as in front.
		if (this.wayland && !active) return 'behind';
		return (await this.isBehind(area, list.slice(list.indexOf(this.found) + 1))) ? 'behind' : area;
	};

	/** A window can close between two questions: then there is no answer. */
	private ask = <T>(request: string, ...values: unknown[]) =>
		new Promise<T | undefined>((done) => {
			const answer = (err: Error | null | undefined, reply: unknown) => {
				done(err ? undefined : (reply as T));
				return true;
			};
			(this.x as unknown as { [request: string]: (...values: unknown[]) => void })[request](...values, answer);
		});

	private atom = async (name: string) => this.x.atoms[name] ?? (await this.ask<number>('InternAtom', false, name)) ?? 0;
	private property = async (id: number, name: string) =>
		(await this.ask<{ data: Buffer }>('GetProperty', 0, id, await this.atom(name), 0, 0, 4096))?.data ?? Buffer.alloc(0);
	private numbers = async (id: number, name: string) => {
		const data = await this.property(id, name);
		return Array.from({ length: data.length >> 2 }, (_, i) => data.readUInt32LE(i * 4));
	};
	private text = async (id: number, name: string) => (await this.property(id, name)).toString('utf8');

	private area = async (id: number): Promise<Area | undefined> => {
		const [inner, place] = await Promise.all([
			this.ask<{ width: number; height: number }>('GetGeometry', id),
			this.ask<{ destX: number; destY: number }>('TranslateCoordinates', id, this.root, 0, 0),
		]);
		return inner && place && { x: place.destX, y: place.destY, width: inner.width, height: inner.height };
	};

	private isViewable = async (id: number) => (await this.ask<{ mapState: number }>('GetWindowAttributes', id))?.mapState === VIEWABLE;

	/** On this desktop and not minimized. */
	private isSeen = async (id: number) => {
		const [viewable, states, hidden, [desktop = EVERY_DESKTOP], [current]] = await Promise.all([
			this.isViewable(id),
			this.numbers(id, '_NET_WM_STATE'),
			this.atom('_NET_WM_STATE_HIDDEN'),
			this.numbers(id, '_NET_WM_DESKTOP'),
			this.numbers(this.root, '_NET_CURRENT_DESKTOP'),
		]);
		return viewable && !states.includes(hidden) && (desktop === EVERY_DESKTOP || current === undefined || desktop === current);
	};

	private isBehind = async (area: Area, above: number[]) => {
		const skipped = await Promise.all(NOT_IN_FRONT.map(this.atom));
		const inFront = await Promise.all(
			above.map(async (id) => {
				const [place, seen, types, [pid]] = await Promise.all([this.area(id), this.isSeen(id), this.numbers(id, '_NET_WM_WINDOW_TYPE'), this.numbers(id, '_NET_WM_PID')]);
				return Boolean(place && seen && pid !== process.pid && !types.some((type) => skipped.includes(type)) && overlap(area, place));
			}),
		);
		return inFront.includes(true);
	};

	private find = async (list: number[], game: FollowedGame) => {
		const windows = await Promise.all(
			list.map(async (id): Promise<ProgramWindow> => {
				const [[pid], program, title, old, area] = await Promise.all([
					this.numbers(id, '_NET_WM_PID'),
					this.text(id, 'WM_CLASS'),
					this.text(id, '_NET_WM_NAME'),
					this.text(id, 'WM_NAME'),
					this.area(id),
				]);
				return { id, pid, program, title: title || old, area };
			}),
		);
		this.found = pickGameWindow(windows, game)?.id ?? 0;
		this.inside = this.found && (await this.innermost(this.found));
	};

	private innermost = async (id: number): Promise<number> => {
		for (let depth = 0; depth < 8; depth++) {
			const [outer, tree] = await Promise.all([this.area(id), this.ask<{ children: number[] }>('QueryTree', id)]);
			const children = await Promise.all((tree?.children ?? []).map(async (child) => ({ id: child, area: (await this.isViewable(child)) ? await this.area(child) : undefined })));
			const next = outer && mainChild(outer, children);
			if (!next) break;
			id = next.id;
		}
		return id;
	};
}
