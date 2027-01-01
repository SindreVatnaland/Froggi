import { ASSISTANT_INSTRUCTIONS } from '../../frontend/src/lib/content/assistantInstructions';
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
		'lib/components/bmc/BuyMeACoffeeModal.svelte', // the shade, and white behind their page
		'lib/components/flows/FlowNodeView.svelte', // the kinds of cards
		'lib/components/obs/overlays/edit/BoardEdit.svelte', // the checkerboard behind something transparent
		'lib/components/obs/overlays/edit/ClipPicture.svelte', // grey behind a piece of an overlay
		'lib/components/bingo/BingoBoardGrid.svelte', // ice on a frozen tile
		'lib/components/obs/overlays/sample/SampleGame.svelte', // light lines on the dark ground behind the game
		'lib/components/modal/Modal.svelte', 'routes/obs/webhook/+page.svelte', // the shade behind a dialog
		'lib/components/dashboard/StreamPreview.svelte', 'lib/components/dashboard/LiveGame.svelte', 'routes/live/+page.svelte', 'routes/obs/opponent/+page.svelte', // dark behind a video or a game
		'lib/components/QrCode.svelte', // black on white, or a phone can't read it
		'lib/components/dashboard/StrikePreview.svelte', // words over a stage picture
	],
	'a shadow or gradient': [
		'lib/components/obs/overlays/edit/BoardEdit.svelte', // the same checkerboard
		'lib/components/chat/ChatPanel.svelte', // the checkerboard behind something transparent
		'lib/components/bingo/BingoBoardGrid.svelte', 'routes/obs/game-preview/+page.svelte', // a stamp in two halves: both have the tile, or Bingo
		'lib/components/dashboard/StrikePreview.svelte', // words over a stage picture
	],
	'an animation that never ends': [
		'lib/components/PullToRefresh.svelte', 'routes/+layout.svelte', // while it loads
		'lib/components/chat/ChatPanel.svelte', 'lib/components/chat/PhoneChat.svelte', 'lib/components/navbar/PhoneBar.svelte', 'lib/components/navbar/Navbar.svelte', // while the AI works
		'lib/components/navbar/ConnectionStateButton.svelte', // while it connects
		'lib/components/set/StrikeTimeline.svelte', // while a player picks a stage
		'routes/set/p/[num]/+page.svelte', // while the phone has no connection
	],
	'a waiting row that is not counted': [
		'lib/components/settings/SetupStep.svelte', // its page counts it
		'routes/set/p/[num]/+page.svelte', // a player's phone only has one: my turn
	],
};

/** The longest of a text's versions ({#if} / {:else}), a value counts as one word. */
const words = (text: string) => Math.max(...text.split(/\{[#:/][^}]*\}/).map((part) => part.replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' x ').split(/\s+/).filter(Boolean).length));
const NOTE = /<(p|span)\b[^>]*class="[^"]*\bnote\b[^"]*"[^>]*>((?:(?!<\/?\1\b)[\s\S])*)<\/\1>/g;
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => match[0].replace(/\s+/g, ' ').slice(0, 90));

/** What is wrong in one file: rule → the places. `markup` is without scripts, styles and comments. */
const RULES: Record<string, (file: { all: string; markup: string; style: string; script: string }) => string[]> = {
	'capitals or spaced letters': (f) => all(f.all, /text-transform:\s*uppercase|letter-spacing:[^;]+|class="[^"]*\b(uppercase|tracking-\w+)\b[^"]*"/g),
	'a hand-written colour': (f) => all(f.markup + f.style, /#[0-9a-f]{3,8}\b(?=[;"'\s,)])|\brgba?\([^)]*\)/gi),
	'a shadow or gradient': (f) => all(f.markup + f.style, /\b(box-shadow|text-shadow):[^;]+|\bshadow-(sm|md|lg|xl|2xl)\b|gradient\(/g).filter((hit) => !/none|inset|shadow: 0 0 0 [\d.]+(px|rem) /.test(hit)), // a ring is no shadow
	'text under .75rem': (f) => all(f.markup + f.style, /font-size:\s*(0?\.[0-6]\d*rem|0?\.7[0-4]\d*rem|\d(\.\d+)?px|1[01](\.\d+)?px)|text-\[(9|10|11)px\]/g),
	'<h1> or <main> outside Page.svelte': (f) => all(f.markup, /<(h1|main)\b/g),
	'an animation that never ends': (f) => all(f.markup + f.style, /\banimation:[^;]*\binfinite\b|\banimate-(pulse|spin|ping|bounce)\b/g), // it keeps the window drawing: only while something works, and that ends
	'an on / off that is no switch': (f) => all(f.markup, /<input\b[^>]*type="checkbox"[^>]*>/g).filter((hit) => !/switch|sr-only/.test(hit)),
	'a dash, a dot or an arrow between words': (f) => all(f.markup.replace(/<[^>]*>|\{[^{}]*\}/g, '\n'), /[^\n]*[—–·→][^\n]*/g).filter((hit) => /\w\s*[—–·→]|[—–·→]\s*\w/.test(hit)),
	'the yellow of a waiting row by hand': (f) => all(f.markup + f.style, /--warning-tint/g), // .row-waits, .tag-warning
	'a waiting row that is not counted': (f) => (f.script.includes('waitingRow()') ? [] : all(f.markup, /\brow-waits\b/g)), // utils/waitingRow.ts: two at most
	'a note over 14 words': (f) => [...f.markup.matchAll(NOTE)].filter((match) => words(match[2]) > 14).map((match) => match[2].replace(/\s+/g, ' ').trim().slice(0, 90)),
};

const files = (fs as any).globSync('**/*.svelte', { cwd: SRC })
	.map((name: string) => name.split(path.sep).join('/'))
	.filter((name: string) => !OTHER_LOOK.some((pattern) => pattern.test(name)))
	.map((name: string) => {
		const text = fs.readFileSync(path.join(SRC, name), 'utf8');
		const style = (text.match(/<style[\s\S]*<\/style>/)?.[0] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
		const markup = text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*<\/style>|<!--[\s\S]*?-->/g, '');
		return { name, all: markup + style, markup, style, script: (text.match(/<script[\s\S]*?<\/script>/g) ?? []).join('') };
	});

describe('design system (.claude/rules/design.md)', () => {
	it('finds the app', () => expect(files.length).toBeGreaterThan(100));

	for (const [rule, find] of Object.entries(RULES)) {
		it(`no ${rule}`, () => {
			const wrong = files.filter((f: any) => !ALLOWED[rule]?.includes(f.name)).flatMap((f: any) => find(f).map((hit) => `${f.name}: ${hit}`));
			expect(wrong).toEqual([]);
		});
	}

	it('a waiting row can be read, light and dark, and nothing in it moves', () => {
		const css = fs.readFileSync(path.join(SRC, 'app.css'), 'utf8');
		const color = (part: string, name: string) => part.match(new RegExp(`--${name}: #([0-9a-f]{6});`))![1];
		const light = (hex: string) => [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
		const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
		for (const part of css.split('prefers-color-scheme: dark').slice(0, 2)) {
			for (const words of ['secondary-color', 'muted-color']) expect(contrast(light(color(part, words)), light(color(part, 'warning-tint')))).toBeGreaterThanOrEqual(4.5);
		}
		const rule = css.match(/\.row-waits,[^{]*\{([^}]*)\}/)![1];
		expect(rule).toContain('background-color: var(--warning-tint)');
		expect(rule).toContain('box-shadow: inset 0.25rem 0 0 var(--warning-color)');
		expect(rule).not.toMatch(/animation|transition/);
	});

	it('the instructions for an AI that isn’t connected name only what is in the app', () => {
		const app = [...(fs as any).globSync('{routes,lib}/**/*.{svelte,ts}', { cwd: SRC })].filter((name: string) => !/content\/|\.test\./.test(name)).map((name: string) => fs.readFileSync(path.join(SRC, name), 'utf8')).join('\n').replaceAll('&amp;', '&');
		const named = all(ASSISTANT_INSTRUCTIONS, /"[^"\n]+"/g).map((name) => name.slice(1, -1));
		expect(named.length).toBeGreaterThan(20);
		expect(named.filter((name) => !app.includes(name))).toEqual([]);
		expect(ASSISTANT_INSTRUCTIONS).not.toMatch(/[—–·→]/);
	});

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
		const idle = Object.entries(ALLOWED).flatMap(([rule, names]) => names.filter((name) => !RULES[rule](files.find((f: any) => f.name === name) ?? { all: '', markup: '', style: '', script: '' }).length).map((name) => `${rule}: ${name}`));
		expect(idle).toEqual([]);
	});
});

it('no regular expression looks behind: iPhones before iOS 16.4 can\'t read such a file, and every page stays empty', () => {
	const names: string[] = (fs as any).globSync('**/*.{ts,js,svelte}', { cwd: SRC });
	expect(names.filter((name) => /\(\?<[=!]/.test(fs.readFileSync(path.join(SRC, name), 'utf8')))).toEqual([]);
});
