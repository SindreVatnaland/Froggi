import 'reflect-metadata';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { EventEmitter } from 'events';

const mockOpen = jest.fn();
jest.mock('electron', () => ({ dialog: { showOpenDialog: (...args: unknown[]) => mockOpen(...args) }, clipboard: {} }));

import { FileHandler } from '../../electron/services/fileUpload';

describe('a file for an overlay from a browser on another computer', () => {
	const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-upload-')), client = new EventEmitter(), sent: unknown[][] = [];
	new FileHandler(folder, {} as never, { info: () => {}, warn: () => {} } as never, client as never, { sendMessage: (...message: unknown[]) => sent.push(message) } as never);
	const files = () => (fs.readdirSync(folder, { recursive: true, withFileTypes: true }) as fs.Dirent[]).filter((f) => f.isFile()).map((f) => path.relative(folder, path.join(f.parentPath, f.name)).split(path.sep).join('/'));
	const send = (name: string, data: Buffer, overlay = 'a1', directory = 'image', as = 'logo-x1') => client.emit('ImportCustomFile', overlay, directory, as, ['png'], { name, data: data.toString('base64') });
	afterAll(() => fs.rmSync(folder, { recursive: true, force: true }));

	it('lands beside the overlay\'s other files, and no window opens on this computer', () => {
		send('My Logo.PNG', Buffer.from('picture'));
		expect(files()).toEqual(['public/custom/a1/image/logo-x1.png']);
		expect(fs.readFileSync(path.join(folder, files()[0]), 'utf8')).toBe('picture');
		expect(sent).toEqual([['ImportCustomFileComplete', 'logo-x1.png', 'a1']]);
		expect(mockOpen).not.toHaveBeenCalled();
	});

	it('nothing but pictures, videos and fonts, none too big, and never outside that folder', () => {
		send('run.exe', Buffer.from('x'));
		send('page.html', Buffer.from('x'));
		send('empty.png', Buffer.alloc(0));
		send('big.png', Buffer.alloc(16 * 1024 * 1024));
		expect(files()).toHaveLength(1);
		send('a.png', Buffer.from('x'), '../../..', '../..', '../../out');
		expect(files()).toHaveLength(2);
		expect(files().every((file) => file.startsWith('public/custom/'))).toBe(true);
		expect(fs.existsSync(path.join(folder, '..', 'out.png'))).toBe(false);
	});
});
