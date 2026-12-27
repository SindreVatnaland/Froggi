/**
 * The view of show_overlay_preview in apps that show MCP Apps (Claude Desktop…): a sandboxed page in the chat, hand-written JSON-RPC over postMessage. It draws
 * the picture that comes with the tool's answer, and while it is on screen it asks the same tool whether there is a new one. The live page as a frame is only
 * tried where the app doesn't say it blocks it, and only shown once it answers: Claude blocks every address of this computer
 * (claude.com/docs/connectors/building/mcp-apps/embedded-sites). "Open live preview" opens it in the browser.
 */
export const PREVIEW_HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="color-scheme" content="light dark"><style>
html, body { margin: 0; background: transparent; }
html { scrollbar-width: none; } /* a scroll bar takes width, which changes the height the app gives, which brings the scroll bar */
body { font: 14px/1.4 var(--font-sans, system-ui, sans-serif); color: var(--color-text-secondary, light-dark(#3d3d3a, #c2c0b6)); }
[hidden] { display: none !important; }
#view { position: relative; margin: 0 auto; aspect-ratio: 16/9; overflow: hidden; background: #000; border-radius: var(--border-radius-md, 8px); }
#view > * { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; border: 0; }
#wait { display: grid; place-items: center; color: #aaa; }
iframe { opacity: 0; pointer-events: none; color-scheme: light; } /* as the page in it: else a see-through page gets a white ground in a dark app */
iframe.on { opacity: 1; pointer-events: auto; }
#bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 2px 4px; }
#about { flex: 1 1 160px; min-width: 0; overflow-wrap: anywhere; color: var(--color-text-primary, light-dark(#141413, #faf9f5)); }
button { font: inherit; min-height: 36px; padding: 0 14px; color: var(--color-text-primary, light-dark(#141413, #faf9f5)); background: transparent; border: 1px solid var(--color-border-secondary, #8886); border-radius: var(--border-radius-md, 8px); cursor: pointer; }
button.main { color: var(--color-text-inverse, light-dark(#fff, #141413)); background: var(--color-background-inverse, light-dark(#141413, #faf9f5)); }
button:focus-visible { outline: 2px solid var(--color-ring-primary, #888); outline-offset: 1px; }
button:disabled { opacity: 0.5; }
@media (pointer: coarse) { button { min-height: 44px; } }
#note { margin: 0 2px 4px; overflow-wrap: anywhere; }
</style></head><body>
<div id="view"><p id="wait">Drawing your overlay…</p><img id="picture" alt="" hidden></div>
<div id="bar" hidden><span id="about"></span><button id="refresh">Refresh</button><button id="edit">Open in editor</button><button id="live" class="main">Open live preview</button></div>
<p id="note" hidden></p>
<script>
const EVERY = 5000, LIVE_WITHIN = 5000;
const $ = (id) => document.getElementById(id);
const answers = {};
let asked = 0, host = {}, overlay, version, frame, live = false, onScreen = false, timer, refused = false; // refused: the note says why there was no new picture
const send = (message) => window.parent.postMessage(JSON.parse(JSON.stringify({ jsonrpc: '2.0', ...message })), '*');
const ask = (method, params) => new Promise((done) => { answers[++asked] = done; send({ id: asked, method, params }); });
const note = (text) => { $('note').textContent = text ?? ''; $('note').hidden = !text; };
const words = (result) => (result?.content ?? []).find((c) => c.type === 'text')?.text;

function show(result) {
	const image = (result.content ?? []).find((c) => c.type === 'image');
	if (image) {
		$('picture').src = 'data:' + image.mimeType + ';base64,' + image.data;
		$('picture').alt = 'Preview of ' + result.structuredContent.caption;
		$('picture').hidden = false;
		version = result.structuredContent.version;
	}
	const first = !overlay;
	overlay = result.structuredContent;
	const { width, height } = overlay.aspectRatio ?? { width: 16, height: 9 };
	$('view').style.aspectRatio = width + '/' + height;
	$('view').style.width = 'min(100%, ' + Math.round((460 * width) / height) + 'px)';
	$('about').textContent = overlay.caption;
	$('bar').hidden = false;
	if (!first) return;
	tryLive();
	image ? later() : refresh(false); // left out by the app, or it could not be drawn
}

/** By hand: a new picture in any case. By itself only when something is different. */
async function refresh(byHand) {
	clearTimeout(timer);
	$('refresh').disabled = byHand;
	const { overlayId, statsScene, background } = overlay;
	const result = await ask('tools/call', { name: 'show_overlay_preview', arguments: { overlayId, statsScene, background, known: byHand ? undefined : version } });
	$('refresh').disabled = false;
	if (result?.structuredContent) show(result);
	if (byHand || (refused && result?.structuredContent)) {
		refused = !result?.structuredContent;
		note(refused ? words(result) ?? 'No new picture this time.' : '');
	}
	later();
}
function later() {
	clearTimeout(timer);
	if (!live) timer = setTimeout(() => (onScreen && !document.hidden ? refresh(false) : later()), EVERY);
}

function tryLive() {
	const allowed = host.sandbox?.csp?.frameDomains;
	if (allowed && !allowed.includes(new URL(overlay.previewUrl).origin)) return;
	frame = document.createElement('iframe');
	frame.title = 'Live preview';
	frame.src = overlay.previewUrl;
	$('view').append(frame);
	setTimeout(() => live || frame.remove(), LIVE_WITHIN);
}

const openLink = async (url) => {
	const result = await ask('ui/open-link', { url });
	refused = false;
	note(result?.isError ? 'Open it in your browser: ' + url : '');
};
$('refresh').onclick = () => refresh(true);
$('live').onclick = () => openLink(overlay.previewUrl);
$('edit').onclick = () => openLink(overlay.editUrl);

function look(context) {
	if (context?.theme) document.documentElement.style.colorScheme = context.theme;
	for (const [name, value] of Object.entries(context?.styles?.variables ?? {})) if (value) document.documentElement.style.setProperty(name, value);
}

window.addEventListener('message', ({ source, data }) => {
	if (frame && source === frame.contentWindow && data === 'froggi-preview') {
		live = true;
		clearTimeout(timer);
		frame.className = 'on';
		$('refresh').hidden = true;
	}
	if (source !== window.parent || data?.jsonrpc !== '2.0') return;
	if (!data.method) {
		answers[data.id]?.(data.error ? { isError: true, content: [{ type: 'text', text: data.error.message }] } : data.result);
		delete answers[data.id];
	} else if (data.id !== undefined) send({ id: data.id, result: {} }); // ping, ui/resource-teardown
	else if (data.method === 'ui/notifications/host-context-changed') look(data.params);
	else if (data.method === 'ui/notifications/tool-result') data.params?.structuredContent ? show(data.params) : ($('wait').textContent = words(data.params) ?? 'No preview this time.');
});
ask('ui/initialize', { protocolVersion: '2026-01-26', appInfo: { name: 'froggi-overlay-preview', version: '2.0.0' }, appCapabilities: {} }).then((it) => {
	host = it?.hostCapabilities ?? {};
	look(it?.hostContext);
	send({ method: 'ui/notifications/initialized', params: {} });
	new IntersectionObserver((seen) => (onScreen = seen.at(-1).isIntersecting)).observe($('view'));
	new ResizeObserver(() => send({ method: 'ui/notifications/size-changed', params: { width: innerWidth, height: Math.ceil(document.body.getBoundingClientRect().height) } })).observe(document.body);
});
</script></body></html>`;
