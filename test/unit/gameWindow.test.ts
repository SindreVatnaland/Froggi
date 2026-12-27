import { createClient, type Display } from 'x11';
import { GameWindow, mainChild, pickGameWindow, type FollowedGame } from '../../electron/utils/gameWindow';

// eslint-disable-next-line @typescript-eslint/no-require-imports -- the small X server that comes with the package has no types
const { createServer, createStreamPair } = require('x11/lib/xserver');

const GAME: FollowedGame = { pid: 4242, name: 'dolphin-emu', kind: 'dolphin' };
const PLAYING = 'Faster Melee - Slippi (3.5.1) | JIT64 DC | OpenGL | HLE | FPS: 60 | Super Smash Bros. Melee (GALE01)';
type Place = [x: number, y: number, width: number, height: number];

/** A desktop of its own, and what a window manager says about it. */
const desktop = async (wayland = false) => {
	const server = createServer({ width: 1280, height: 800 });
	const stream = () => {
		const [mine, its] = createStreamPair();
		server.addClientStream(its);
		return mine;
	};
	const { client, screen } = await new Promise<Display>((done) => void createClient({ stream: stream(), shm: false, disableBigRequests: true }, (_, display) => done(display)));
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the package has no types
	const X = client as any;
	const { root } = screen[0];
	const list: number[] = [];
	const atom = (name: string) => new Promise<number>((done) => X.InternAtom(false, name, (_: unknown, id: number) => (done(id), true)));
	const say = async (id: number, name: string, values: number[]) => X.ChangeProperty(0, id, await atom(name), 6, 32, values);
	const text = async (id: number, name: string, value: string) => X.ChangeProperty(0, id, await atom(name), 31, 8, Buffer.from(value));
	const window = (place: Place, parent = root): number => {
		const id = X.AllocID();
		X.CreateWindow(id, parent, ...place, 0, 0, 1, 0, {});
		X.MapWindow(id);
		return id;
	};
	const stack = () => say(root, '_NET_CLIENT_LIST_STACKING', list);
	const open = async (place: Place, { pid = 1, program = 'other', title = 'Other', type = 'NORMAL' } = {}) => {
		const id = window(place);
		await say(id, '_NET_WM_PID', [pid]);
		await text(id, 'WM_CLASS', `${program}\0${program}\0`);
		await text(id, '_NET_WM_NAME', title);
		await say(id, '_NET_WM_WINDOW_TYPE', [await atom(`_NET_WM_WINDOW_TYPE_${type}`)]);
		list.push(id);
		await stack();
		return id;
	};
	const use = (id: number) => say(root, '_NET_ACTIVE_WINDOW', [id]);
	X.SetSelectionOwner(window([0, 0, 1, 1]), await atom('_NET_WM_CM_S0'));
	const game = await GameWindow.open(() => {}, wayland, stream());
	return { X, list, atom, say, text, window, stack, open, use, look: () => game.look(GAME), game };
};

/** Dolphin with the game in its main window: a menu bar, the picture below it, and the window that OpenGL draws in. */
const dolphin = async (on: Awaited<ReturnType<typeof desktop>>) => {
	const main = await on.open([100, 60, 800, 640], { pid: GAME.pid, program: 'dolphin-emu', title: PLAYING });
	on.window([0, 0, 800, 40], main);
	const picture = on.window([0, 40, 800, 600], main);
	const inner = on.window([0, 0, 800, 600], picture);
	await on.use(main);
	return { main, picture, inner };
};

describe("the game's window on Linux", () => {
	it('is the picture inside Dolphin, wherever it goes', async () => {
		const on = await desktop();
		expect(await on.look()).toBe('noWindow');
		const { main, picture, inner } = await dolphin(on);
		expect(await on.look()).toEqual({ x: 100, y: 100, width: 800, height: 600 });
		on.X.MoveWindow(main, 300, 20);
		expect(await on.look()).toEqual({ x: 300, y: 60, width: 800, height: 600 });
		// Full screen: no menus, all of the screen
		on.X.MoveResizeWindow(main, 0, 0, 1280, 800);
		on.X.MoveResizeWindow(picture, 0, 0, 1280, 800);
		on.X.ResizeWindow(inner, 1280, 800);
		expect(await on.look()).toEqual({ x: 0, y: 0, width: 1280, height: 800 });
	});

	it('is found again when Dolphin draws in a new window', async () => {
		const on = await desktop();
		const { main, inner, picture } = await dolphin(on);
		await on.look();
		on.X.DestroyWindow(inner);
		expect(await on.look()).toBe('noWindow');
		on.window([0, 0, 800, 600], picture);
		expect(await on.look()).toEqual({ x: 100, y: 100, width: 800, height: 600 });
		on.X.DestroyWindow(main);
		on.list.splice(0);
		await on.stack();
		expect(await on.look()).toBe('noWindow');
	});

	it('is covered by another program, but not by a panel, a message or Froggi itself', async () => {
		const on = await desktop();
		await dolphin(on);
		const beside = await on.open([1000, 100, 200, 200]);
		await on.use(beside);
		await on.open([100, 60, 800, 30], { type: 'DOCK' });
		await on.open([600, 100, 200, 80], { type: 'NOTIFICATION' });
		await on.open([100, 100, 800, 600], { pid: process.pid });
		expect(await on.look()).toEqual({ x: 100, y: 100, width: 800, height: 600 });
		const over = await on.open([400, 300, 400, 300]);
		expect(await on.look()).toBe('behind');
		on.X.UnmapWindow(over);
		expect(await on.look()).toEqual({ x: 100, y: 100, width: 800, height: 600 });
	});

	it('is away when it is minimized or on another desktop', async () => {
		const on = await desktop();
		const { main } = await dolphin(on);
		await on.say(main, '_NET_WM_STATE', [await on.atom('_NET_WM_STATE_HIDDEN')]);
		expect(await on.look()).toBe('away');
		await on.say(main, '_NET_WM_STATE', []);
		await on.say(on.X.display.screen[0].root, '_NET_CURRENT_DESKTOP', [0]);
		await on.say(main, '_NET_WM_DESKTOP', [1]);
		expect(await on.look()).toBe('away');
		await on.say(main, '_NET_WM_DESKTOP', [0xffffffff]);
		expect(await on.look()).toMatchObject({ width: 800 });
	});

	it('gets no window over it where that would be a black one', async () => {
		const on = await desktop();
		await dolphin(on);
		on.X.SetSelectionOwner(0, await on.atom('_NET_WM_CM_S0'));
		expect(await on.look()).toBe('notSeeThrough');
	});

	it('Wayland: always see-through, and behind when a program is in use that X11 does not know', async () => {
		const on = await desktop(true);
		const { main } = await dolphin(on);
		on.X.SetSelectionOwner(0, await on.atom('_NET_WM_CM_S0'));
		expect(await on.look()).toMatchObject({ width: 800 });
		await on.use(0);
		expect(await on.look()).toBe('behind');
		await on.use(main);
		expect(await on.look()).toMatchObject({ width: 800 });
	});
});

describe('which window is the game', () => {
	const area = { x: 0, y: 0, width: 900, height: 700 };
	const pick = (windows: Partial<Parameters<typeof pickGameWindow>[0][number]>[], game = GAME) =>
		pickGameWindow(windows.map((w, i) => ({ id: i + 1, program: '', title: '', area, ...w })), game)?.id;

	it('of two windows the one that says what runs', () => {
		expect(pick([{ pid: 4242, title: 'Faster Melee - Slippi (3.5.1)' }, { pid: 4242, title: PLAYING, area: { ...area, width: 640, height: 480 } }])).toBe(2);
	});

	it('by its name when an AppImage or Flatpak has another process number', () => {
		expect(pick([{ pid: 7, program: 'firefox' }, { pid: 9, program: 'AppRun.wrapped\0Dolphin-emu\0' }])).toBe(2);
		expect(pick([{ pid: 9, program: 'AppRun.wrapped', title: PLAYING }])).toBe(1);
		expect(pick([{ pid: 9, program: 'melee_linux\0melee_linux\0' }], { pid: 5, name: 'melee_linux', kind: 'unlocked' })).toBe(1);
	});

	it("never KDE's file manager or a video about Melee", () => {
		expect(pick([{ pid: 7, program: 'dolphin\0dolphin\0', title: 'Home — Dolphin' }, { pid: 8, program: 'firefox', title: 'Top 8 | Super Smash Bros. Melee - YouTube' }])).toBeUndefined();
	});

	it('the picture is the child that takes most of the window', () => {
		expect(mainChild(area, [{ id: 1, area: { ...area, height: 40 } }, { id: 2, area: { ...area, y: 40, height: 660 } }, { id: 3 }])?.id).toBe(2);
		expect(mainChild(area, [{ id: 1, area: { ...area, width: 300 } }])).toBeUndefined();
	});
});
