import { app, BrowserWindow, nativeImage, session } from 'electron';

const MAX_WAIT_MS = 10000;
const MAX_MEMORY_KB = 1_500_000; // shapes in shapes in shapes fill gigabytes within seconds

/**
 * Runs in a hidden page and gives the picture back. A page that is only parsed does nothing, and inside a picture (SVG) a browser runs and loads nothing:
 * no scripts, no addresses, no frames, no other programs. It is painted on a canvas in the memory of this page (willReadFrequently). Shown as a page it would
 * be painted by the process that also paints Froggi's own window: masks in masks froze Froggi for five seconds and crashed that process.
 */
const DRAW = `async (html, width, height) => {
	const page = new DOMParser().parseFromString(html, 'text/html').documentElement;
	// A picture is XML, which is stricter than HTML: comments with "--", names like @click and control characters would break it.
	for (const at = document.createNodeIterator(page, NodeFilter.SHOW_COMMENT); at.nextNode(); ) at.referenceNode.remove();
	for (const unseen of page.querySelectorAll('template')) unseen.remove();
	const isName = (name) => /^[a-z_][\\w.-]*$/i.test(name);
	for (const element of [page, ...page.querySelectorAll('*')]) {
		for (const { name, namespaceURI } of [...element.attributes]) if (!namespaceURI && (name === 'xmlns' || !isName(name))) element.removeAttribute(name);
		if (!isName(element.localName)) element.replaceWith(...element.childNodes);
	}
	const words = new XMLSerializer().serializeToString(page).replace(/[\\0-\\x08\\x0b\\x0c\\x0e-\\x1f\\ufffe\\uffff]/g, '').toWellFormed();
	// Animations are shown at their end: at the start a card that fades in isn't there yet.
	const still = '<style>*, ::before, ::after { animation-duration: 0s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; }</style>';
	const picture = new Image(width, height);
	picture.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '">' + still + '<foreignObject width="100%" height="100%">' + words + '</foreignObject></svg>');
	await picture.decode().catch(() => { throw new Error('This HTML can not be drawn. Try something simpler.'); });
	const paper = Object.assign(document.createElement('canvas'), { width, height });
	paper.getContext('2d', { willReadFrequently: true }).drawImage(picture, 0, 0);
	return paper.toDataURL();
}`;

/**
 * What an AI drew (HTML or SVG), as a picture. Words from anywhere can be in it, so nothing may leave with them or be started by them: it is never
 * shown as a page (DRAW), and as a second lock the hidden page has a session of its own that refuses every request, permission and download.
 */
export async function sketchPicture(html: string, width: number, height: number) {
	const sealed = session.fromPartition('sketch'); // only in memory
	sealed.webRequest.onBeforeRequest(({ url }, answer) => answer({ cancel: !url.startsWith('data:') }));
	sealed.setPermissionRequestHandler((_contents, _permission, answer) => answer(false));
	sealed.removeAllListeners('will-download').on('will-download', (event) => event.preventDefault());
	const win = new BrowserWindow({ show: false, webPreferences: { session: sealed, offscreen: true, backgroundThrottling: false } });
	const draw = async () => {
		await win.loadURL('data:text/html,');
		return nativeImage.createFromDataURL(await win.webContents.executeJavaScript(`(${DRAW})(${JSON.stringify(html)}, ${width}, ${height})`));
	};
	let watch: NodeJS.Timeout;
	const tooMuch = new Promise<never>((_resolve, reject) => {
		const start = Date.now();
		watch = setInterval(() => {
			const full = !win.isDestroyed() && app.getAppMetrics().some(({ pid, memory }) => pid === win.webContents.getOSProcessId() && memory.workingSetSize > MAX_MEMORY_KB);
			if (full || Date.now() - start > MAX_WAIT_MS) reject(new Error('Nothing was drawn. Try something simpler.'));
		}, 200);
	});
	try {
		return await Promise.race([draw(), tooMuch]);
	} finally {
		clearInterval(watch!);
		win.destroy();
	}
}
