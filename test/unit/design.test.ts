import fs from 'fs';
import path from 'path';

// What a test can see of .claude/rules/design.md, in every page and component of the app. When it fails: use the class
// or token from there. An exception goes into ALLOWED, with the reason.

const SRC = path.join(__dirname, '../../../frontend/src');

/** Not the app's own look: what viewers see, the game drawing, developer pages, and old parts nothing uses any more. */
const OTHER_LOOK = [
	/elementRender\//, /overlays\/element\//, /overlays\/GridElements/, /components\/viewer\//, /routes\/obs\/debug\//, /routes\/test\//, /routes\/obs\/overlay\/\[overlay\]\/(preview|layers)\//,
	/TextFitMulti|GridContent|BoardContainer|AssetPreloader/,
	/routes\/(achievements|leaderboard|profile|replays|stats)\//, /routes\/client\/|components\/client\//,
	/dashboard\/Default|obs\/settings\/(AppVersion|BetaOptIn|SaveLogs)|SimulateGame|MultiSelect|FileToBase64Input|navbar\/BackButton/,
	/selector\/elementCategories\//,
];

const ALLOWED: Record<string, string[]> = {
	// The frame itself, and the pages that fill the window without it.
	'<h1> or <main> outside Page.svelte': ['lib/components/Page.svelte', 'lib/components/home/Home.svelte', 'routes/+page.svelte', 'routes/live/+page.svelte', 'routes/obs/opponent/+page.svelte'],
	'a hand-written colour': [
		'lib/components/bmc/BuyMeACoffeeModal.svelte', 'lib/components/home/Home.svelte', // Buy Me a Coffee's own colours
		'lib/components/flows/FlowNodeView.svelte', // the kinds of cards
		'lib/components/obs/overlays/edit/BoardEdit.svelte', // the checkerboard behind something transparent
		'lib/components/bingo/BingoBoardGrid.svelte', // ice on a frozen tile
		'lib/components/modal/Modal.svelte', 'routes/obs/webhook/+page.svelte', // the shade behind a dialog
		'lib/components/dashboard/StreamPreview.svelte', 'routes/live/+page.svelte', 'routes/obs/opponent/+page.svelte', // dark behind a video or a game
		'lib/components/QrReveal.svelte', 'routes/obs/game-preview/+page.svelte', // black on white, or a phone can't read it
		'lib/components/dashboard/StrikePreview.svelte', // words over a stage picture
	],
	'a shadow or gradient': [
		'lib/components/obs/overlays/edit/BoardEdit.svelte', // the same checkerboard
		'lib/components/chat/ChatPanel.svelte', // the checkerboard behind something transparent
		'lib/components/bingo/BingoBoardGrid.svelte', // a stamp in two halves: both have the tile
		'lib/components/dashboard/StrikePreview.svelte', // words over a stage picture
	],
};

/** The longest of a text's versions ({#if} / {:else}), a value counts as one word. */
const words = (text: string) => Math.max(...text.split(/\{[#:/][^}]*\}/).map((part) => part.replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' x ').split(/\s+/).filter(Boolean).length));
const NOTE = /<(p|span)\b[^>]*class="[^"]*\bnote\b[^"]*"[^>]*>((?:(?!<\/?\1\b)[\s\S])*)<\/\1>/g;
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => match[0].replace(/\s+/g, ' ').slice(0, 90));

/** What is wrong in one file: rule → the places. `markup` is without scripts, styles and comments. */
const RULES: Record<string, (file: { all: string; markup: string; style: string }) => string[]> = {
	'capitals or spaced letters': (f) => all(f.all, /text-transform:\s*uppercase|letter-spacing:[^;]+|class="[^"]*\b(uppercase|tracking-\w+)\b[^"]*"/g),
	'a hand-written colour': (f) => all(f.markup + f.style, /#[0-9a-f]{3,8}\b(?=[;"'\s,)])|\brgba?\([^)]*\)/gi),
	'a shadow or gradient': (f) => all(f.markup + f.style, /\b(box-shadow|text-shadow):[^;]+|\bshadow-(sm|md|lg|xl|2xl)\b|gradient\(/g).filter((hit) => !/none|inset|shadow: 0 0 0 [\d.]+(px|rem) /.test(hit)), // a ring is no shadow
	'text under .75rem': (f) => all(f.markup + f.style, /font-size:\s*(0?\.[0-6]\d*rem|0?\.7[0-4]\d*rem|\d(\.\d+)?px|1[01](\.\d+)?px)|text-\[(9|10|11)px\]/g),
	'<h1> or <main> outside Page.svelte': (f) => all(f.markup, /<(h1|main)\b/g),
	'an on / off that is no switch': (f) => all(f.markup, /<input\b[^>]*type="checkbox"[^>]*>/g).filter((hit) => !/switch|sr-only/.test(hit)),
	'a dash, a dot or an arrow between words': (f) => all(f.markup.replace(/<[^>]*>|\{[^{}]*\}/g, '\n'), /[^\n]*[—–·→][^\n]*/g).filter((hit) => /\w\s*[—–·→]|[—–·→]\s*\w/.test(hit)),
	'a note over 14 words': (f) => [...f.markup.matchAll(NOTE)].filter((match) => words(match[2]) > 14).map((match) => match[2].replace(/\s+/g, ' ').trim().slice(0, 90)),
};

const files = (fs as any).globSync('**/*.svelte', { cwd: SRC })
	.map((name: string) => name.split(path.sep).join('/'))
	.filter((name: string) => !OTHER_LOOK.some((pattern) => pattern.test(name)))
	.map((name: string) => {
		const text = fs.readFileSync(path.join(SRC, name), 'utf8');
		const style = (text.match(/<style[\s\S]*<\/style>/)?.[0] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
		const markup = text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*<\/style>|<!--[\s\S]*?-->/g, '');
		return { name, all: markup + style, markup, style };
	});

describe('design system (.claude/rules/design.md)', () => {
	it('finds the app', () => expect(files.length).toBeGreaterThan(100));

	for (const [rule, find] of Object.entries(RULES)) {
		it(`no ${rule}`, () => {
			const wrong = files.filter((f: any) => !ALLOWED[rule]?.includes(f.name)).flatMap((f: any) => find(f).map((hit) => `${f.name}: ${hit}`));
			expect(wrong).toEqual([]);
		});
	}

	it('no dash in the texts that live in code: topics, tutorials, flow cards, messages', () => {
		const code = (cwd: string, pattern: string) => (fs as any).globSync(pattern, { cwd }).map((name: string) => [name, fs.readFileSync(path.join(cwd, name), 'utf8')]);
		const texts = [...code(SRC, 'lib/{content,utils,components/flows}/**/*.ts')]
			.filter(([name]) => !/hudReferences|assistantInstructions/.test(name)) // only the AI reads these
			.flatMap(([name, text]) => all(text.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*/g, ''), /.{0,40}[—–].{0,40}/g).map((hit) => `${name}: ${hit}`));
		const messages = code(path.join(SRC, '../../electron'), '**/*.ts')
			.flatMap(([name, text]: string[]) => all(text, /(['"]Notification['"]|\bnotify\()[^;]{0,300}?[—–][^;]*;/g).map((hit) => `${name}: ${hit}`));
		expect([...texts, ...messages]).toEqual([]);
	});

	it('every exception is still needed', () => {
		const idle = Object.entries(ALLOWED).flatMap(([rule, names]) => names.filter((name) => !RULES[rule](files.find((f: any) => f.name === name) ?? { all: '', markup: '', style: '' }).length).map((name) => `${rule}: ${name}`));
		expect(idle).toEqual([]);
	});
});
