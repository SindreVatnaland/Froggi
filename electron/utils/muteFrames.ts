import { webFrameMain, type WebContents, type WebFrameMain } from 'electron';
import { MUTED_PAGE } from '../../frontend/src/lib/models/const';

/** Runs in the page itself: Electron can only mute a whole window. Nothing is stopped, so a video plays on and an alert box goes on to its next alert. */
const MUTE = `(() => {
	if (window.__froggiMuted) return;
	window.__froggiMuted = true;

	// Audio and video. The page reads what it asked for: its own sound button goes on looking right.
	const media = HTMLMediaElement.prototype, muted = Object.getOwnPropertyDescriptor(media, 'muted'), asked = new WeakMap();
	const hush = (el) => { if (!muted.get.call(el)) { asked.set(el, false); muted.set.call(el, true); } };
	Object.defineProperty(media, 'muted', { ...muted, get() { return asked.get(this) ?? muted.get.call(this); }, set(on) { asked.set(this, !!on); muted.set.call(this, true); } });
	for (const name of ['src', 'srcObject', 'autoplay']) {
		const own = Object.getOwnPropertyDescriptor(media, name);
		Object.defineProperty(media, name, { ...own, set(value) { hush(this); own.set.call(this, value); } });
	}
	const { play } = media;
	media.play = function () { hush(this); return play.call(this); };
	const watch = (root) => {
		for (const type of ['loadstart', 'play']) root.addEventListener(type, ({ target }) => { if (target instanceof HTMLMediaElement) hush(target); }, true);
		root.querySelectorAll('audio, video').forEach(hush);
	};
	watch(document);
	const { attachShadow } = Element.prototype;
	Element.prototype.attachShadow = function (how) { const root = attachShadow.call(this, how); watch(root); return root; };

	// Web Audio: the way out is a gain of 0.
	const { connect } = AudioNode.prototype, out = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'destination'), quiet = new WeakMap();
	Object.defineProperty(BaseAudioContext.prototype, 'destination', { ...out, get() {
		const real = out.get.call(this);
		if (!(this instanceof AudioContext)) return real; // an offline one is never heard
		if (!quiet.has(this)) {
			const gate = new GainNode(this, { gain: 0 });
			connect.call(gate, real);
			quiet.set(this, Object.defineProperty(gate, 'maxChannelCount', { value: real.maxChannelCount }));
		}
		return quiet.get(this);
	} });
	// One that was there before this script goes quiet with its next sound.
	AudioNode.prototype.connect = function (...to) {
		if (this.context instanceof AudioContext && !quiet.has(this.context)) this.context.setSinkId?.({ type: 'none' }).catch(() => {});
		return connect.apply(this, to);
	};

	// A voice of the computer itself.
	const { speak } = SpeechSynthesis.prototype;
	SpeechSynthesis.prototype.speak = function (words) { words.volume = 0; return speak.call(this, words); };
})()`;

/**
 * A Web page element with its sound off (NonInteractiveIFrame.svelte gives its frame the name) stays silent in this
 * window, with every frame inside it and however often it loads. Never log a frame's address: an alert box's is a key.
 */
export const muteFrames = (contents: WebContents) => {
	const { debugger: tools } = contents;
	/** The frames themselves, not their names: a page can change its own. */
	const muted = new Set<number>();

	/** A page that loads itself again starts before Electron tells of it: Chromium's own tools put the script in front of the page's. */
	const beFirst = (session?: string) => {
		const send = (method: string, params = {}) => tools.sendCommand(method, params, session).catch(() => {});
		send('Page.enable');
		send('Page.addScriptToEvaluateOnNewDocument', { source: `if (name === '${MUTED_PAGE}') ${MUTE}` });
		// A page of another site is a target of its own. Never `waitForDebuggerOnStart: true`: in Electron it goes on waiting.
		send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });
	};
	tools.on('message', (_event, method, { sessionId }) => { if (method === 'Target.attachedToTarget') beFirst(sessionId); });

	const look = (frame: WebFrameMain | null | undefined) => {
		try {
			if (frame?.name === MUTED_PAGE) {
				muted.add(frame.frameTreeNodeId);
				if (!tools.isAttached()) {
					tools.attach('1.3');
					beFirst();
				}
			}
			for (let at = frame; at; at = at.parent) if (muted.has(at.frameTreeNodeId)) return void frame!.executeJavaScript(MUTE).catch(() => {});
		} catch {
			// The frame is gone already.
		}
	};
	contents.on('frame-created', (_event, { frame }) => look(frame));
	contents.on('did-frame-navigate', (_event, _url, _code, _status, _isMain, processId, routingId) => look(webFrameMain.fromId(processId, routingId)));
};
