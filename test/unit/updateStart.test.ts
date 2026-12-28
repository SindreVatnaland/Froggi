import fs from 'fs';
import { isBuiltin } from 'module';
import os from 'os';
import path from 'path';
import ts from 'typescript';
import { copyData, putAsideBrokenSettings, readNotes, wantsBetas, writeNotes } from '../../electron/update/startFiles';
import { offerOf, type Release } from '../../electron/update/updateFeed';
import { viewOf, type Situation } from '../../electron/update/updateViews';

let folder: string;
beforeEach(() => { folder = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-start-')); });
afterEach(() => { fs.rmSync(folder, { recursive: true, force: true }); });

describe('the start file needs nothing of Froggi', () => {
	const electron = path.join(__dirname, '../../electron');
	/** Every file that is loaded with this one, and what each asks for: at once, or later inside a function. */
	const walk = (file: string, seen = new Map<string, { name: string; atOnce: boolean }[]>()) => {
		if (seen.has(file)) return seen;
		const asks: { name: string; atOnce: boolean }[] = [];
		seen.set(file, asks);
		const look = (node: ts.Node, atOnce: boolean) => {
			if (ts.isCallExpression(node) && node.expression.getText() === 'require') asks.push({ name: (node.arguments[0] as ts.StringLiteral).text, atOnce });
			ts.forEachChild(node, (child) => look(child, atOnce && !ts.isFunctionLike(node)));
		};
		look(ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true), true);
		for (const { name } of asks) if (name.startsWith('.') && !['./main', './linuxOverlay'].includes(name)) walk(require.resolve(path.resolve(path.dirname(file), name)), seen);
		return seen;
	};

	// linuxOverlay.ts is another program in the same file: only started with --froggi-overlay, and never on the way to Froggi.
	test('it asks only for Electron, Node and electron/update/, and for main.ts in the end', () => {
		const files = walk(path.join(electron, 'start.js'));
		expect([...files.keys()].map((file) => path.relative(electron, file)).filter((file) => file !== 'start.js' && !file.startsWith(`update${path.sep}`))).toEqual([]);
		const others = [...files.values()].flat().filter(({ name }) => !name.startsWith('.') && name !== 'electron' && !isBuiltin(name));
		expect(others.filter(({ atOnce }) => atOnce)).toEqual([]);
		// These are asked for where a missing one is no end. A new one: is that so for it too?
		expect([...new Set(others.map(({ name }) => name))].sort()).toEqual(['appdata-path', 'electron-log', 'electron-serve', 'electron-updater']);
	});
});

describe('start.json', () => {
	test('is changed as a whole and forgets what is over', () => {
		writeNotes(folder, { opening: '2.0.0-beta.107' });
		writeNotes(folder, { opening: undefined, opened: '2.0.0-beta.107', broken: ['2.0.0-beta.105'] });
		expect(readNotes(folder)).toEqual({ opened: '2.0.0-beta.107', broken: ['2.0.0-beta.105'] });
		expect(fs.readdirSync(folder)).toEqual(['start.json']);
	});

	test.each(['', '{ "opening": "2.0', '[]', 'null', '7', '{"opening":5,"opened":{},"broken":"x"}'])('damaged is the same as none: %s', (text) => {
		fs.writeFileSync(path.join(folder, 'start.json'), text);
		expect(readNotes(folder)).toEqual({ broken: [] });
	});
});

describe('settings', () => {
	const file = () => path.join(folder, 'config.json');

	test('damaged ones are put aside with everything in them', () => {
		fs.writeFileSync(file(), '{ "settings": ');
		const name = putAsideBrokenSettings(folder)!;
		expect(name).toMatch(/^config\.broken-[\d-]+\.json$/);
		expect(fs.readdirSync(folder)).toEqual([name]);
		expect(fs.readFileSync(path.join(folder, name), 'utf8')).toBe('{ "settings": ');
	});

	test('good ones and none stay as they are', () => {
		expect(putAsideBrokenSettings(folder)).toBeNull();
		fs.writeFileSync(file(), '{}');
		expect(putAsideBrokenSettings(folder)).toBeNull();
		expect(fs.readdirSync(folder)).toEqual(['config.json']);
	});

	test('betas: the switch, and whoever never touched it gets them with a beta', () => {
		const wanted = () => ['2.0.0-beta.107', '2.0.0'].map((version) => wantsBetas(folder, version));
		expect(wanted()).toEqual([true, false]);
		for (const [settings, says] of [['{"settings":{"froggi":{}}}', [true, false]], ['{"set', [true, false]], ['{"settings":{"froggi":{"betaOptIn":true}}}', [true, true]], ['{"settings":{"froggi":{"betaOptIn":false}}}', [false, false]]] as const) {
			fs.writeFileSync(file(), settings);
			expect(wanted()).toEqual(says);
		}
	});
});

describe('the copy before going back', () => {
	test('has the settings and all databases, and nothing else', async () => {
		const settings = path.join(folder, 'Settings'), data = path.join(folder, 'data'), to = path.join(folder, 'copy');
		fs.mkdirSync(settings);
		fs.mkdirSync(path.join(data, 'public'), { recursive: true });
		for (const name of ['config.json', 'start.json']) fs.writeFileSync(path.join(settings, name), name);
		for (const name of ['database.sqlite', 'database.sqlite-journal', 'history.sqlite', 'history.sqlite-wal', 'history.sqlite-shm', 'main.log']) fs.writeFileSync(path.join(data, name), name);
		await copyData([settings, data, data], to);
		expect(fs.readdirSync(path.join(to, 'Settings'))).toEqual(['config.json']);
		expect(fs.readdirSync(path.join(to, 'data')).sort()).toEqual(['database.sqlite', 'database.sqlite-journal', 'history.sqlite', 'history.sqlite-shm', 'history.sqlite-wal']);
		expect(fs.readFileSync(path.join(to, 'data', 'history.sqlite-wal'), 'utf8')).toBe('history.sqlite-wal');
	});

	test('that fails leaves nothing behind', async () => {
		const data = path.join(folder, 'data'), to = path.join(folder, 'copy');
		fs.mkdirSync(path.join(data, 'x.sqlite'), { recursive: true }); // a folder can't be copied as a file
		fs.writeFileSync(path.join(data, 'config.json'), '{}');
		await expect(copyData([data], to)).rejects.toThrow();
		expect(fs.existsSync(to)).toBe(false);
	});
});

describe('what there is for somebody', () => {
	const mac = 'latest-mac.yml', beta = (n: number) => `2.0.0-beta.${n}`;
	const release = (version: string, file = mac): Release => ({ tag_name: `v${version}`, draft: false, prerelease: version.includes('-'), assets: [{ name: file }] });
	const releases = [release(beta(110), 'latest-linux.yml'), release(beta(109)), release(beta(108)), release(beta(107)), release(beta(99)), release('1.9.0')];

	test('newer: the newest one with a build for this system', () => {
		expect(offerOf(releases, mac, beta(107), { broken: [] }, true)).toEqual({ newer: beta(109), back: beta(99) });
		expect(offerOf(releases, mac, beta(109), { broken: [] }, true).newer).toBeUndefined();
	});

	test('back: the last one that opened here, else the newest before this one', () => {
		expect(offerOf(releases, mac, beta(109), { opened: beta(107), broken: [beta(109)] }, true)).toEqual({ newer: undefined, back: beta(107) });
		expect(offerOf(releases, mac, beta(109), { opened: beta(106), broken: [beta(109)] }, true).back).toBe(beta(108));
		expect(offerOf(releases, mac, beta(109), { opened: beta(108), broken: [beta(108), beta(109)] }, true).back).toBe(beta(107));
		expect(offerOf([release('1.9.0')], mac, '1.9.0', { broken: [] }, true)).toEqual({ newer: undefined, back: undefined });
	});

	test('somebody went back from the newest: only the next one is offered', () => {
		const notes = { opened: beta(108), broken: [beta(109)] };
		expect(offerOf(releases, mac, beta(108), notes, true).newer).toBeUndefined();
		expect(offerOf([release(beta(111)), ...releases], mac, beta(108), notes, true).newer).toBe(beta(111));
	});

	test('betas only for who wants them, and the finished version is newer than its betas', () => {
		const some = [release('2.1.0-beta.1'), release('2.0.0'), release(beta(107)), release('1.9.0')];
		expect(offerOf(some, mac, '2.0.0', { broken: [] }, false)).toEqual({ newer: undefined, back: '1.9.0' });
		expect(offerOf(some, mac, '2.0.0', { broken: [] }, true).newer).toBe('2.1.0-beta.1');
		expect(offerOf(some.slice(1), mac, beta(107), { broken: [] }, false).newer).toBe('2.0.0');
	});
});

describe('what the window says', () => {
	const have = '2.0.0-beta.107', next = '2.0.0-beta.108';
	const all: Situation['is'][] = ['look', 'new', 'fix', 'back', 'none', 'net', 'copy', 'room', 'get', 'stop', 'install', 'stuck', 'place', 'open'];

	test('names a version as the app does', () => {
		expect(viewOf({ is: 'new', next }, have, false)).toEqual({ title: 'Beta 108 is ready', note: 'You have beta 107.', buttons: [{ id: 'open', says: 'Not now' }, { id: 'get', says: 'Update', look: 'main' }] });
		expect(viewOf({ is: 'new', next: '2.1.0-beta.1' }, have, false).title).toBe('2.1.0 beta 1 is ready');
		expect(viewOf({ is: 'new', next: '2.0.0' }, have, false).title).toBe('Version 2.0.0 is ready');
		expect(viewOf({ is: 'back', next: '2.0.0-beta.106', worked: true }, have, true)).toMatchObject({ note: 'Beta 106 worked here. Go back to it until a new one is out.', close: 'Quit' });
	});

	test('a long name is in the note, not on the button: three of them stand beside each other', () => {
		const says = (version: string) => viewOf({ is: 'back', next: version }, have, true).buttons!.at(-1)!.says;
		expect([says('2.0.0-beta.106'), says('1.12.0-beta.106'), says('1.12.10')]).toEqual(['Go back to beta 106', 'Go back', 'Go back']);
	});

	test('nobody is stuck: there is a button, or it goes on by itself', () => {
		for (const failed of [false, true]) for (const is of all) {
			const view = viewOf({ is, next, got: 52e6, total: 130e6 }, have, failed);
			expect([is, Boolean(view.buttons?.length || view.works)]).toEqual([is, true]);
			expect(`${view.title} ${view.note}`).not.toMatch(/undefined|NaN|[—–·]/);
			// After a failure the cross quits: it is there wherever Froggi waits for the person ("fix" stands for "new" then).
			if (failed && is !== 'new' && view.buttons?.some((b) => b.id === 'open')) expect([is, view.close]).toEqual([is, 'Quit']);
		}
	});

	test('the download in MB, and the frog as full as it is', () => {
		expect(viewOf({ is: 'get', next, got: 52e6, total: 130e6 }, have, false)).toMatchObject({ note: '52 of 130 MB', full: 40 });
	});
});
