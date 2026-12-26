// The matchup pictures Discord shows while you play (electron/utils/discordStatus.ts), one for each pair of characters:
// docs/matchup/<player 1>-<player 2>.jpg. Discord fetches them from the website, so a new one is there once main is pushed.
// Run by hand when a character's art or close-up changes, after npm run compile:electron: npx electron scripts/site/matchups.cjs [folder] [pairs such as 0-12,20-2]
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), ART = path.join(ROOT, 'frontend/static/image/characters');
const [out = path.join(ROOT, 'docs/matchup'), only] = process.argv.slice(2).filter((a) => !a.startsWith('-') && !a.endsWith('.cjs') && a !== '.');
const { closeUpView, BUILTIN_ASSET_PACKS } = require(path.join(ROOT, 'build_electron/frontend/src/lib/models/types/assetPack.js'));
const SIZE = 192, INK = '#450d21', PAPER = '#fbf0e5', YELLOW = '#f9c22e';

/** In the page. Each side is cut out along a slanted line and shows its character's close-up (`view`, an SVG viewBox from the picture's lower left corner). */
const draw = async ({ sides, size, yellow }) => {
	const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
	const cv = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = cv.getContext('2d'), slant = size * 0.05, mid = size / 2;
	g.imageSmoothingQuality = 'high';
	for (const [n, { src, color, view }] of sides.entries()) {
		const img = await load(src), [x, y, w, h] = view.split(' ').map(Number), scale = size / h;
		g.save(); g.beginPath();
		for (const [px, py] of n ? [[mid + slant, 0], [size, 0], [size, size], [mid - slant, size]] : [[0, 0], [mid + slant, 0], [mid - slant, size], [0, size]]) g.lineTo(px, py);
		g.closePath(); g.clip(); g.fillStyle = color; g.fillRect(0, 0, size, size);
		g.drawImage(img, (n ? mid : 0) + mid / 2 - (x + w / 2) * scale, (-img.height - y) * scale, img.width * scale, img.height * scale);
		g.restore();
	}
	g.strokeStyle = yellow; g.lineWidth = size * 0.03; g.beginPath(); g.moveTo(mid + slant * 1.1, -size * 0.05); g.lineTo(mid - slant * 1.1, size * 1.05); g.stroke();
	return cv.toDataURL('image/jpeg', 0.8);
};

app.whenReady().then(async () => {
	const win = new BrowserWindow({ show: false, webPreferences: { offscreen: true } });
	await win.loadURL('data:text/html,<meta charset=utf-8>');
	const side = (id, name, color) => {
		const pack = BUILTIN_ASSET_PACKS.find((p) => p.id === `builtin-render-${name}`);
		return { color, src: `data:image/png;base64,${fs.readFileSync(path.join(ART, `${id}/0/vs-${name}.png`), 'base64')}`, view: closeUpView(pack.crops[id], pack.high?.[id], 0.5) };
	};
	const pairs = only ? only.split(',').map((p) => p.split('-').map(Number)) : Array.from({ length: 676 }, (_, i) => [(i / 26) | 0, i % 26]);
	fs.mkdirSync(out, { recursive: true });
	let bytes = 0;
	for (const [a, b] of pairs) {
		const url = await win.webContents.executeJavaScript(`(${draw})(${JSON.stringify({ sides: [side(a, 'left', INK), side(b, 'right', PAPER)], size: SIZE, yellow: YELLOW })})`);
		const data = Buffer.from(url.split(',')[1], 'base64');
		bytes += data.length;
		fs.writeFileSync(path.join(out, `${a}-${b}.jpg`), data);
	}
	console.log(`matchup pictures: ${pairs.length}, ${(bytes / 1024 / 1024).toFixed(1)} MB → ${path.relative(ROOT, out) || out}`);
	app.quit();
}).catch((e) => (console.error(e), app.exit(1)));
