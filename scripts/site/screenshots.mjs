// Fresh screenshots for the GitHub Pages feature pages (frontend/src/lib/content/site.ts → `shots`) and the tutorials
// (tutorialShots.ts). Run before each release: `npm run site:shots` (compiles, runs this, regenerates docs/) — with Froggi CLOSED. This script starts the
// dev app itself on a clean profile (FROGGI_PROFILE=site → its own data folder, so no personal setup — stream
// channel, sets, OBS — can appear), turns MCP read access on in that profile, takes the shots and closes it.
// No extra dependencies:
//  - overlay shots: Froggi's own MCP tool capture_overlay_screenshot (a demo overlay at a moment of your newest
//    replays — characters / percent only) on 127.0.0.1:3300;
//  - page shots: the dev window over the Chrome DevTools protocol (dev:electron opens --remote-debugging-port=9222).
// Output: frontend/static/image/site/<feature>/<shot>.png (the app can use them too) and image/tutorial/<name>.jpg.
// `node scripts/site/screenshots.mjs <feature ids>` and `… tutorials` take only those.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { createHash, randomBytes } from 'crypto';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const { SITE_FEATURES, siteShotSrc } = require(path.join(ROOT, 'build_electron/frontend/src/lib/content/site.js'));
const { CustomElement } = require(path.join(ROOT, 'build_electron/frontend/src/lib/models/constants/customElement.js'));
const { TUTORIAL_SHOTS } = require(path.join(ROOT, 'build_electron/scripts/site/tutorialShots.js'));
const MCP = 'http://127.0.0.1:3300/froggi/mcp';
const CDP = 'http://127.0.0.1:9222';
const { version } = require(path.join(ROOT, 'package.json'));
const only = process.argv.slice(2); // optional: feature ids, "tutorials"

const save = (src, base64) => {
	const file = path.join(ROOT, 'frontend/static', src);
	if (base64.length < 15000) throw new Error('the picture is empty'); // one colour is about 5,000
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, Buffer.from(base64, 'base64'));
	console.log('  ✓', path.relative(ROOT, file));
};

async function mcpTool(name, args) {
	const res = await fetch(MCP, {
		method: 'POST',
		headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: `Bearer ${mcpToken}` },
		body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
	});
	const text = await res.text();
	const data = text.split('\n').find((l) => l.startsWith('data:'));
	const msg = JSON.parse(data ? data.slice(5) : text);
	if (msg.error) throw new Error(msg.error.message);
	if (msg.result?.isError) throw new Error(msg.result.content?.[0]?.text ?? 'tool error');
	return msg.result.content;
}

/** One CDP session on the dev window. */
async function devWindow() {
	const targets = await fetch(`${CDP}/json/list`).then((r) => r.json());
	const target = targets.find((t) => t.type === 'page' && /localhost:5173|127\.0\.0\.1:3200/.test(t.url));
	if (!target) throw new Error('No dev window found on :9222 — start the app with `npm run dev:all`.');
	const ws = new WebSocket(target.webSocketDebuggerUrl);
	await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
	let id = 0;
	const pending = new Map();
	ws.onmessage = (e) => {
		const msg = JSON.parse(e.data);
		if (msg.id && pending.has(msg.id)) {
			const { ok, fail } = pending.get(msg.id);
			pending.delete(msg.id);
			msg.error ? fail(new Error(msg.error.message)) : ok(msg.result);
		}
	};
	const send = (method, params = {}) => new Promise((ok, fail) => {
		const n = ++id;
		pending.set(n, { ok, fail });
		ws.send(JSON.stringify({ id: n, method, params }));
	});
	return { origin: new URL(target.url).origin, startUrl: target.url, send, close: () => ws.close() };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const up = (url) => fetch(url).then(() => true, () => false);
async function waitFor(what, check, seconds) {
	for (let i = 0; i < seconds; i++) {
		if (await check()) return;
		await sleep(1000);
	}
	throw new Error(`${what} did not come up within ${seconds} s`);
}

if ((await up(`${CDP}/json/version`)) || (await up('http://127.0.0.1:3300/'))) {
	console.error('Froggi (or another dev app) is running — close it first; the screenshots use a clean profile.');
	process.exit(1);
}
// A fresh profile every run (same shots every time): only ever this script's own folder.
const profileDir = require('appdata-path')('Electron-site');
if (path.basename(profileDir) !== 'Electron-site') throw new Error(`Unexpected profile folder: ${profileDir}`);
fs.rmSync(profileDir, { recursive: true, force: true });
// This script's own MCP access, only in this throwaway profile (Froggi stores a hash, see mcp/mcpTokens.ts).
const mcpToken = randomBytes(32).toString('base64url');
const now = new Date().toISOString();
fs.mkdirSync(profileDir, { recursive: true });
fs.writeFileSync(path.join(profileDir, 'config.json'), JSON.stringify({ mcp: { tokenNoticeShown: true, tokens: [{ id: 'site-shots', app: 'claude-desktop', createdAt: now, lastUsedAt: now, client: null, hash: createHash('sha256').update(mcpToken).digest('hex') }] } }));
console.log('Starting Froggi on the clean "site" profile…');
const env = { ...process.env, FROGGI_PROFILE: 'site' };
delete env.ELECTRON_RUN_AS_NODE;
const app = spawn('npm', ['run', 'dev:all'], { cwd: ROOT, env, stdio: 'ignore', detached: true });
const stopApp = () => { try { process.kill(-app.pid, 'SIGTERM'); } catch { /* already gone */ } };
process.on('exit', stopApp);
await waitFor('The dev window', async () => {
	const targets = await fetch(`${CDP}/json/list`).then((r) => r.json(), () => []);
	return targets.some((t) => t.type === 'page' && /localhost:5173/.test(t.url));
}, 240);
await sleep(8000); // services resolve after dom-ready; demo overlays + default flows install on first start
let win = await devWindow();
// The app follows the computer's light / dark setting; the site and the tutorial pictures are light.
await win.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
// MCP read access in THIS profile only (the overlay shots use its screenshot tool).
await win.send('Runtime.evaluate', { expression: `window.electron.send('message', JSON.stringify({ SetMcpReadEnabled: [true] }))` });
await waitFor('The MCP server', () => up(MCP.replace('/froggi/mcp', '/')), 30);
const failures = [];
const run = (expression) => win.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }).then((r) => {
	if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'error in the page');
	return r.result?.value;
});
const tell = async (messages) => {
	for (const message of messages) {
		await run(`window.electron.send('message', ${JSON.stringify(JSON.stringify(message))})`);
		await sleep(400);
	}
};
const shows = (text, route) => waitFor(text || route, () => run(`!!document.body?.innerText.trim() && document.body.innerText.includes(${JSON.stringify(text)})`), 40);
/** Something with the page's own stores `s` (dev serves the app's modules). */
const stores = (code) => run(`import('/src/lib/utils/store.svelte').then((s) => { ${code} })`);
const open = async (route, waitMs) => {
	await win.send('Page.navigate', { url: win.origin + route });
	await shows('', route);
	await sleep(waitMs);
	await asPeopleHaveIt();
};
/** The version in the corner, and no button to the debug page. */
const asPeopleHaveIt = () => stores(`s.autoUpdater.update((a) => ({ ...a, version: '${version}', status: 'Up To Date' })); document.querySelectorAll('.lucide-flask-conical').forEach((icon) => (icon.closest('button').style.display = 'none'))`);

/** Presses the button with this text (`partial`: starting with it). With `near`: the one in the smallest block that shows
 *  that text and holds no other button with this label (its own row). */
async function press(click) {
	const pick = `(() => {
		const label = ${JSON.stringify(click.text)}, near = ${JSON.stringify(click.near ?? null)}, partial = ${!!click.partial};
		const matches = (b) => (partial ? b.textContent.trim().startsWith(label) : b.textContent.trim() === label);
		const same = (root) => [...root.querySelectorAll('button')].filter((b) => !b.disabled && matches(b));
		return same(document).find((b) => {
			if (!near) return true;
			let e = b;
			while (e && !e.textContent.includes(near)) e = e.parentElement;
			return !!e && same(e).length === 1;
		});
	})()`;
	const pressed = () => run(`(() => { const b = ${pick}; b?.click(); return !!b; })()`);
	let done = await pressed();
	for (let i = 0; i < 40 && !done; i++) { await sleep(500); done = await pressed(); } // a page's first load in dev is slow
	if (!done) throw new Error(`no button "${click.text}" that can be pressed${click.near ? ` near "${click.near}"` : ''}`);
	await sleep(3000);
}

/** One picture of a page, as site.ts (PageShot) describes it. */
async function pagePicture({ messages = [], inObs = false, route, width = 1280, height = 800, mobile = false, waitMs = 2000, clicks = [], until, then, scrollTo, clipHeight, only: part }, picture = { format: 'png' }, scale = mobile ? 2 : 1) {
	await win.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
	await tell(messages);
	await open(inObs ? '/' : route, waitMs);
	if (inObs) {
		await run(`document.body.innerHTML = '<iframe src="${route}" style="position: fixed; inset: 0; width: 100%; height: 100%; border: 0;"></iframe>'`);
		const drawn = () => run(`document.querySelector('iframe').contentWindow.__froggiReady === true`);
		for (let i = 0; i < 60 && !(await drawn()); i++) await sleep(500); // the page's first load in dev is slow
		await sleep(waitMs);
	}
	if (mobile) await stores(`s.isMobile.set(true); s.chatPhone.update((c) => ({ ...c, access: 'yes' }));`).then(() => sleep(800)); // a phone has its bar at the bottom
	for (const click of clicks) await press(click);
	if (until) await shows(until).then(() => sleep(1500));
	if (then) {
		await win.send('Page.navigate', { url: win.origin + then });
		await sleep(waitMs + 1500);
	}
	if (scrollTo) {
		await run(`[...document.querySelectorAll('h1,h2,h3,p,span,label')].find((e) => e.textContent.trim() === ${JSON.stringify(scrollTo)})?.scrollIntoView({ block: 'start' })`);
		await sleep(800);
	}
	if (!inObs) await asPeopleHaveIt(); // again: a page that dev opens for the first time can load twice
	// `only`: with a little room around it, but not more than the page has.
	const box = part
		? await run(`(() => { const r = document.querySelector(${JSON.stringify(part)}).getBoundingClientRect(), x = Math.max(0, r.x - 8), y = Math.max(0, r.y + scrollY - 8); return { x, y, width: Math.min(innerWidth, r.right + 8) - x, height: r.bottom + scrollY + 8 - y }; })()`)
		: clipHeight && { x: 0, y: 0, width, height: clipHeight };
	return (await win.send('Page.captureScreenshot', { ...picture, ...(box ? { clip: { ...box, scale: 1 }, captureBeyondViewport: true } : {}) })).data;
}

async function overlayPicture({ id, scene, background, replay, atSeconds }) {
	const take = () => mcpTool('capture_overlay_screenshot', { overlayId: id, statsScene: scene, background, replay, atSeconds });
	const content = await take().catch(take); // the first one can come too early in dev
	const image = content.find((c) => c.type === 'image');
	if (!image) throw new Error(content.map((c) => c.text).join(' '));
	return image.data;
}

/** The chat beside the editor. The versions to pick from are real (the AI's own tool makes them); the words are written here, no AI is asked. */
async function chatPicture() {
	const tool = async (name, args) => JSON.parse((await mcpTool(name, args)).find((c) => c.type === 'text').text);
	await tell([{ SetMcpWriteEnabled: [true] }]);
	await sleep(2000);
	const { overlayId } = await tool('duplicate_overlay', { overlayId: 'scoreboard', title: 'My scoreboard' });
	const { inGame } = await tool('get_overlay', { overlayId, verbose: true });
	const scores = inGame.layers.flatMap((l) => l.items).filter((i) => [CustomElement.CurrentSetGameRecentPlayer1Score, CustomElement.CurrentSetGameRecentPlayer2Score].includes(i.elementId));
	const version = (title, type, options) => ({ title, changes: scores.map(({ id }) => ({ itemId: id, payload: { animationTrigger: { in: { type, options: { duration: 400, easing: 'backOut', ...options } }, elementTriggers: [{ source: 'self', when: 'change' }] } } })) });
	const { shown, shape } = await tool('preview_overlay_options', { overlayId, background: 'melee-4x3-no-hud', options: [version('Pop', 'scale', { start: 0.4 }), version('Drop in', 'fly', { y: -40 })] });
	await win.send('Emulation.setDeviceMetricsOverride', { width: 1300, height: 780, deviceScaleFactor: 1.5, mobile: false });
	await open(`/obs/overlay/${overlayId}`, 4000);
	await press({ text: 'In game' });
	await stores('s.chatOpen.set(true)');
	await sleep(3000); // what this computer's own chat says comes first
	const now = Date.now();
	const messages = [
		{ from: 'user', parts: [{ kind: 'text', text: 'Make the score pop when it changes' }] },
		{ from: 'ai', parts: [
			{ kind: 'tool', id: '1', name: 'get_overlay', state: 'done', about: 'My scoreboard', started: now - 9000, ended: now - 8000 },
			{ kind: 'tool', id: '2', name: 'preview_overlay_options', state: 'done', about: 'My scoreboard', started: now - 5000, ended: now - 4000 },
			{ kind: 'options', shape, options: shown.map(({ id, title }) => ({ id, title })) },
			{ kind: 'text', text: 'Which one do you like?' },
		] },
	];
	const status = { ai: 'claude', setup: 'ready', models: [{ id: 'opus', name: 'Opus', efforts: ['low', 'medium', 'high'] }], model: 'opus', effort: 'high', busy: false, signingIn: false, hasKey: true, cost: 0.12, usage: null };
	await stores(`s.chatStatus.set(${JSON.stringify(status)}); s.chatMessages.set(${JSON.stringify(messages)})`);
	await sleep(7000); // the versions load
	return (await win.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data;
}

const attempt = async (name, take) => {
	try {
		await take();
	} catch (e) {
		failures.push(`${name}: ${e.message}`);
		console.log('  ✗', name, '—', e.message);
	}
};

for (const feature of SITE_FEATURES) {
	if ((only.length && !only.includes(feature.id)) || !feature.shots.length) continue;
	console.log(feature.id);
	for (const shot of feature.shots) await attempt(`${feature.id}/${shot.id}`, async () => save(siteShotSrc(feature, shot), shot.overlay ? await overlayPicture(shot.overlay) : await pagePicture(shot.page)));
}
if (!only.length || only.includes('tutorials')) {
	console.log('tutorials');
	await attempt('ai/chat', async () => save('/image/tutorial/ai/chat.jpg', await chatPicture()));
	for (const [name, page] of Object.entries(TUTORIAL_SHOTS)) await attempt(name, async () => save(`/image/tutorial/${name}.jpg`, await pagePicture(page, { format: 'jpeg', quality: 85 }, page.inObs ? 1 : 2)));
}

win.close();
stopApp();
if (failures.length) {
	console.error(`\n${failures.length} screenshot(s) failed:\n- ${failures.join('\n- ')}`);
	process.exit(1);
}
