import fs from 'fs';
import os from 'os';
import path from 'path';
import { keepAppImage } from '../../electron/update/updateFeed';

// The real updater of the AppImage, with a made-up download.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { AppImageUpdater } = require('electron-updater/out/AppImageUpdater');

describe('installing over the AppImage', () => {
	let folder: string, file: string;
	const updaterWith = (download: string) => {
		const updater = new AppImageUpdater(null, { version: '2.0.0-beta.107', name: 'froggi', isPackaged: true, onQuit() {}, quit() {}, whenReady: async () => {} });
		updater.logger = null;
		updater.on('error', () => {});
		updater.downloadedUpdateHelper = { file: download, downloadedFileInfo: {} };
		keepAppImage(updater);
		keepAppImage(updater);
		return updater;
	};
	beforeEach(() => {
		folder = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-appimage-'));
		file = process.env.APPIMAGE = path.join(folder, 'Froggi.AppImage');
		fs.writeFileSync(file, 'old');
	});
	afterEach(() => {
		delete process.env.APPIMAGE;
		fs.rmSync(folder, { recursive: true, force: true });
	});

	it('keeps the old one when the new one can not be put there', () => {
		expect(updaterWith(path.join(folder, 'not there')).install(true, false)).toBe(false);
		expect(fs.readFileSync(file, 'utf8')).toBe('old');
		expect(fs.readdirSync(folder)).toEqual(['Froggi.AppImage']);
	});

	it('leaves only the new one when it worked', () => {
		const download = path.join(folder, 'download');
		fs.writeFileSync(download, '#!/bin/sh\n', { mode: 0o755 });
		expect(updaterWith(download).install(true, false)).toBe(true);
		expect(fs.readFileSync(file, 'utf8')).toBe('#!/bin/sh\n');
		expect(fs.readdirSync(folder)).toEqual(['Froggi.AppImage']);
	});
});
