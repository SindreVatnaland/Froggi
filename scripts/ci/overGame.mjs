// xvfb-run -s '-screen 0 1280x800x24' node scripts/ci/overGame.mjs <Froggi's program> [option …]
// Linux: does the see-through window for overlays in the game (electron/linuxOverlay.ts) lie on the game's picture? Asked on a real X server with a window
// manager and a compositor. The stand-in for Dolphin is a blue window with a green picture in it, the overlay has a red bar at its top and bottom.
// Other desktops (.github/workflows/try-overlay.yml): DESKTOP = what to start, separated by ;. LATER = what to start when the overlay already waits.
// SHOT = a program that writes a picture of the screen (four bytes a pixel, blue first), where the X server has none: in a Wayland desktop.
import { execSync, spawn } from 'child_process';
import http from 'http';
import x11 from 'x11';

const [program, ...options] = process.argv.slice(2);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const { DESKTOP = 'openbox;picom --config /dev/null --backend xrender', LATER, SHOT } = process.env;
const helpers = [];
const start = (lines) => {
	for (const line of lines.split(';').filter(Boolean)) {
		const [name, ...words] = line.trim().split(' ');
		helpers.push(spawn(name, words, { stdio: 'inherit' }).on('error', (err) => (console.log(err.message), end(1))));
	}
};
const end = (code) => {
	for (const helper of helpers) helper.kill();
	process.exit(code);
};
start(DESKTOP);

const { client: X, screen: [{ root, pixel_width: W, pixel_height: H }] } = await new Promise((done, fail) => void x11.createClient({ shm: false }, (err, display) => (err ? fail(err) : done(display))));
X.on('error', (err) => console.log('X:', err.message));
const ask = (request, ...values) => new Promise((done) => X[request](...values, (err, reply) => (done(err ? undefined : reply), true)));
const atom = (name) => ask('InternAtom', false, name);
const number = async (id, name) => {
	const { data } = await ask('GetProperty', 0, id, await atom(name), 0, 0, 1);
	return data.length ? data.readUInt32LE(0) : 0;
};
const until = async (what, yes, seconds = 15) => {
	const began = Date.now();
	while (!(await yes())) {
		if (Date.now() - began > seconds * 1000) return console.log(`NOT: ${what}`), false;
		await wait(100);
	}
	return console.log(`${what} (${((Date.now() - began) / 1000).toFixed(1)} s)`), true;
};

// Dolphin: a menu bar, and the picture below it
const open = async ([x, y, w, h], color, { parent = root, title, pid, name } = {}) => {
	const id = X.AllocID();
	X.CreateWindow(id, parent, x, y, w, h, 0, 0, 1, 0, { backgroundPixel: color, eventMask: x11.eventMask.ButtonPress });
	if (title) {
		X.ChangeProperty(0, id, await atom('WM_NAME'), 31, 8, title);
		X.ChangeProperty(0, id, await atom('WM_CLASS'), 31, 8, `${name}\0${name}\0`);
		X.ChangeProperty(0, id, await atom('_NET_WM_PID'), 6, 32, [pid]);
	}
	X.MapWindow(id);
	return id;
};
const BLUE = 0x0000ff, GREEN = 0x00ff00, GRAY = 0x808080;
let ok = await until(`The desktop runs, ${LATER ? 'without its effects' : 'with its effects'}`, async () => (await number(root, '_NET_SUPPORTING_WM_CHECK')) && (LATER || (await ask('GetSelectionOwner', await atom('_NET_WM_CM_S0')))));
const main = await open([100, 60, 800, 640], BLUE, { title: 'Faster Melee - Slippi (3.5.1) | OpenGL | Super Smash Bros. Melee (GALE01)', name: 'dolphin-emu', pid: process.pid });
const picture = await open([0, 40, 800, 600], GREEN, { parent: main });

// What a program or a taskbar asks of the window manager
const tell = async (id, what, ...values) => X.SendClientMessage(root, id, await atom(what), 32, values);

// The picture on the screen, as a person sees it
const area = async (id) => {
	const [size, place] = await Promise.all([ask('GetGeometry', id), ask('TranslateCoordinates', id, root, 0, 0)]);
	return { x: place.destX, y: place.destY, w: size.width, h: size.height };
};
const LETTERS = { ff0000: 'r', '00ff00': 'g', '0000ff': 'b', 808080: '#' };
const shot = async () => {
	const data = SHOT ? execSync(SHOT, { maxBuffer: W * H * 5 }) : (await ask('GetImage', 2, root, 0, 0, W, H, 0xffffffff)).data;
	return (x, y) => {
		const i = (Math.round(y) * W + Math.round(x)) * 4;
		return LETTERS[Buffer.from([data[i + 2], data[i + 1], data[i]]).toString('hex')] ?? '.'; // blue comes first
	};
};
const map = async () => {
	const at = await shot();
	for (let y = 10; y < H; y += 20) console.log(Array.from({ length: W / 10 }, (_, i) => at(i * 10 + 5, y)).join(''));
};
/** The overlay is 4:3, as high as the picture and in its middle: red bars at the top and bottom, and the game between them. */
const lies = async () => {
	const { x, y, w, h } = await area(picture), at = await shot(), left = x + (w - (h * 4) / 3) / 2, middle = x + w / 2;
	const inside = [at(middle, y + 20), at(middle, y + h - 20), at(Math.max(left, x) + 4, y + 20), at(middle, y + h / 2)].join('');
	const outside = left > x + 8 ? at(left - 6, y + 20) : 'g';
	return inside === 'rrrg' && outside === 'g' && (y < 40 || at(middle, y - 20) === 'b');
};
const red = async () => {
	const at = await shot();
	for (let y = 5; y < H; y += 10) for (let x = 5; x < W; x += 10) if (at(x, y) === 'r') return true;
	return false;
};

const page = http.createServer((_, answer) => {
	answer.setHeader('content-type', 'text/html');
	answer.end('<body style="margin:0;background:white">' + ['top', 'bottom'].map((side) => `<div style="position:fixed;${side}:0;left:0;right:0;height:40px;background:#f00"></div>`).join(''));
});
await new Promise((done) => page.listen(0, '127.0.0.1', done));
const froggi = spawn(program, [...options, '--froggi-overlay', '--ozone-platform=x11', '--force-device-scale-factor=1'], { stdio: ['pipe', 'inherit', 'inherit'] });
helpers.push(froggi);
froggi.on('error', (err) => (console.log(err.message), end(1)));
froggi.on('exit', (code) => console.log(`The window's process ended (${code})`));
froggi.stdin.write(`${JSON.stringify({ game: { pid: process.pid, name: 'dolphin-emu', kind: 'dolphin' }, url: `http://127.0.0.1:${page.address().port}/`, aspect: { width: 4, height: 3 } })}\n`);

if (ok && LATER) {
	await wait(4000);
	ok = !(await red());
	console.log(ok ? 'Nothing is drawn without effects' : 'NOT: nothing is drawn without effects');
	start(LATER);
}
ok &&= await until('It lies on the picture, and the game shows through', lies, 30);
if (ok) {
	X.MoveResizeWindow(main, 300, 100, 640, 520);
	X.ResizeWindow(picture, 640, 480);
	ok = await until('It follows a window that is moved and made smaller', async () => (await area(picture)).w === 640 && (await lies()));
}
if (ok && !SHOT) {
	const { x, y, w } = await area(picture);
	const clicked = new Promise((done) => X.on('event', (event) => event.wid === picture && event.name === 'ButtonPress' && done(true)));
	const test = await new Promise((done, fail) => X.require('xtest', (err, ext) => (err ? fail(err) : done(ext))));
	test.FakeInput(test.MotionNotify, 0, 0, root, x + w / 2, y + 20);
	test.FakeInput(test.ButtonPress, 1, 0, root, 0, 0);
	test.FakeInput(test.ButtonRelease, 1, 0, root, 0, 0);
	ok = await until('A click on it goes to the game', () => Promise.race([clicked, wait(50)]));
}
if (ok) {
	await tell(main, '_NET_WM_STATE', 1, await atom('_NET_WM_STATE_FULLSCREEN'), 0, 1);
	ok = await until('The game is in full screen', async () => (await area(main)).w === W);
	X.MoveResizeWindow(picture, 0, 0, W, H);
	ok &&= await until('It lies on the full screen, in its own shape', async () => (await area(picture)).w === W && (await lies()));
}
if (ok) {
	const other = await open([0, 0, 400, 300], GRAY, { title: 'Other', name: 'other', pid: 1 });
	await wait(500);
	X.MoveWindow(other, 200, 200);
	await tell(other, '_NET_ACTIVE_WINDOW', 2, 0, 0);
	ok = await until('It goes away behind another program', async () => !(await red()));
	X.DestroyWindow(other);
	ok &&= await until('It comes back with the game', lies);
}
if (!ok) await map();
end(ok ? 0 : 1);
