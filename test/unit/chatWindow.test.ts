import { EventEmitter } from 'events';

const screenArea = { x: 0, y: 25, width: 1440, height: 875 };
jest.mock('electron', () => ({ screen: { getDisplayMatching: () => ({ workArea: screenArea }) } }));
import { ChatWindow, withChat } from '../../electron/services/chat/chatWindow';
import { CHAT_WIDTH } from '../../frontend/src/lib/models/const';

const at = (x: number, width: number) => ({ x, y: 50, width, height: 700 });

class FakeWindow extends EventEmitter {
	webContents = new EventEmitter();
	maximized = false;
	smallest = [800, 600];
	constructor(public bounds: ReturnType<typeof at>) { super(); }
	getMinimumSize = () => this.smallest;
	setMinimumSize = (width: number, height: number) => void (this.smallest = [width, height]);
	getBounds = () => ({ ...this.bounds });
	setBounds = (bounds: ReturnType<typeof at>) => {
		expect(bounds.width).toBeGreaterThanOrEqual(this.smallest[0]); // the system would refuse
		this.bounds = bounds;
	};
	isDestroyed = () => false;
	isFullScreen = () => false;
	isMaximized = () => this.maximized;
}
const start = (bounds: ReturnType<typeof at>) => {
	const window = new FakeWindow(bounds);
	return { window, chat: new ChatWindow(window as never) };
};

describe('room for the chat', () => {
	it('grows to the left, so the app stays where it is', () => expect(withChat(at(420, 900), screenArea)).toEqual(at(420 - CHAT_WIDTH, 900 + CHAT_WIDTH)));
	it('grows to the right as far as the left has no room', () => expect(withChat(at(100, 900), screenArea)).toEqual(at(0, 900 + CHAT_WIDTH)));
	it('never gets wider than the screen', () => {
		expect(withChat(at(200, 1200), screenArea)).toEqual(at(0, 1440));
		expect(withChat(at(-10, 1500), screenArea)).toEqual(at(-10, 1500));
	});

	it('closing gives the width back, wherever the window is by then', () => {
		const { window, chat } = start(at(500, 800));
		chat.show(true);
		chat.show(true);
		expect(window.bounds).toEqual(at(500 - CHAT_WIDTH, 800 + CHAT_WIDTH));
		expect(window.smallest).toEqual([800 + CHAT_WIDTH, 600]);
		window.bounds = at(200, 800 + CHAT_WIDTH + 60); // moved and made bigger
		chat.show(false);
		expect(window.bounds).toEqual(at(200 + CHAT_WIDTH, 860));
		expect(window.smallest).toEqual([800, 600]);
	});

	it('a maximized window waits until it is a normal one', () => {
		const { window, chat } = start(at(500, 800));
		window.maximized = true;
		chat.show(true);
		expect(window.bounds).toEqual(at(500, 800));
		window.maximized = false;
		window.emit('unmaximize');
		expect(window.bounds.width).toBe(800 + CHAT_WIDTH);
	});

	it('a page that starts over has no chat open', () => {
		const { window, chat } = start(at(500, 800));
		chat.show(true);
		window.webContents.emit('did-finish-load');
		expect(window.bounds).toEqual(at(500, 800));
	});
});
