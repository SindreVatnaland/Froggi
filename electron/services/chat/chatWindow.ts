import { screen, type BrowserWindow, type Rectangle } from 'electron';
import { CHAT_WIDTH } from '../../../frontend/src/lib/models/const';

/** The window with room for the chat: wider, to the left if it can (the app stays where it is), never wider than the screen. */
export function withChat(window: Rectangle, free: Rectangle): Rectangle {
	const width = Math.max(window.width, Math.min(window.width + CHAT_WIDTH, free.width));
	if (width === window.width) return window;
	return { ...window, width, x: Math.max(free.x, window.x - (width - window.width)) };
}

/** Makes Froggi's window wider while the chat is open, so the app beside it keeps its size. */
export class ChatWindow {
	private open = false;
	/** What the window got for the chat, and how much of it on the left. */
	private added: { width: number; left: number } | null = null;
	private readonly smallest: number[];

	constructor(private window: BrowserWindow) {
		this.smallest = window.getMinimumSize();
		// A maximized window keeps its size: it is put right when it becomes a normal window again.
		window.on('unmaximize', () => this.fit());
		window.on('leave-full-screen', () => this.fit());
		// The page starts over (it reloads itself after an error): with the chat closed.
		window.webContents.on('did-finish-load', () => this.show(false));
	}

	show(open: boolean) {
		this.open = open;
		this.fit();
	}

	private fit() {
		const { window, added } = this;
		if (this.open === !!added || window.isDestroyed() || window.isMaximized() || window.isFullScreen()) return;
		const [minWidth, minHeight] = this.smallest;
		const now = window.getBounds();
		if (added) {
			this.added = null;
			window.setMinimumSize(minWidth, minHeight);
			window.setBounds({ ...now, x: now.x + added.left, width: Math.max(minWidth, now.width - added.width) });
			return;
		}
		const free = screen.getDisplayMatching(now).workArea;
		const wider = withChat(now, free);
		this.added = { width: wider.width - now.width, left: now.x - wider.x };
		window.setBounds(wider);
		window.setMinimumSize(Math.min(minWidth + CHAT_WIDTH, free.width), minHeight);
	}
}
