import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { SlippiGame } from '@slippi/slippi-js/node';
import { SequenceTracker } from '../../electron/utils/sequenceTracker';
import { HIGHLIGHTS_FLOW } from '../../frontend/src/lib/content/highlightsFlow';
import { HOME_FILM, SITE_FEATURES, siteShotSrc, type Moment } from '../../frontend/src/lib/content/site';
import { CHAT_AIS } from '../../frontend/src/lib/models/types/chat';
import { TUTORIALS } from '../../frontend/src/lib/content/tutorials';
import { nulled } from '../../frontend/src/lib/models/types/slippiTypes';
import { evaluateFormula } from '../../frontend/src/lib/utils/formula';
import { Recording } from '../../frontend/src/lib/utils/viewer/recording';
import { winChances } from '../../frontend/src/lib/utils/winProbability';
import { renderSource } from '../../scripts/site/generateSite';
import { TUTORIAL_SHOTS } from '../../scripts/site/tutorialShots';

// GitHub Pages feature pages (docs/features, generated on every compile from content/site.ts).
const ROOT = path.join(__dirname, '../../..');
const PAGES = ['README.md', 'docs/index.html', 'docs/join.html', 'docs/privacy.html', ...fs.readdirSync(path.join(ROOT, 'docs/features')).map((f) => `docs/features/${f}`)];
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8');

describe('site feature pages', () => {
	it('ids are unique and every source (tutorial page / topic) exists', () => {
		const ids = SITE_FEATURES.map((f) => f.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const f of SITE_FEATURES) for (const s of f.intro) expect(() => renderSource(s)).not.toThrow();
	});

	it('every screenshot was taken (npm run site:shots with the dev app running)', () => {
		const missing = SITE_FEATURES.flatMap((f) => f.shots.map((s) => siteShotSrc(f, s))).filter((src) => !fs.existsSync(path.join(ROOT, 'frontend/static', src)));
		expect(missing).toEqual([]);
	});

	it("the tutorials' pictures are there, and each one the script takes is in a tutorial", () => {
		const used = [...JSON.stringify(TUTORIALS).matchAll(/\/image\/tutorial\/[\w/-]+\.\w+/g)].map(([src]) => src);
		expect(used.filter((src) => !fs.existsSync(path.join(ROOT, 'frontend/static', src)))).toEqual([]);
		expect(Object.keys(TUTORIAL_SHOTS).filter((name) => !used.includes(`/image/tutorial/${name}.jpg`))).toEqual([]);
	});

	it('the live viewer plays a whole real game, without the names of who played it', () => {
		const game = new Recording(), { players, source } = game.fill(read('docs/viewer/sample-game.txt'));
		const stocks = (frame: number) => Object.values(game.frame(frame)!.players).map((p) => p!.post!.stocksRemaining ?? 0);
		expect([game.first, stocks(game.first), Math.min(...stocks(game.last))]).toEqual([0, [4, 4], 0]);
		expect(game.last - game.first).toBeGreaterThan(60 * 60);
		expect(players.map((p: object) => Object.keys(p).sort())).toEqual([['characterId', 'playerIndex', 'teamId'], ['characterId', 'playerIndex', 'teamId']]);
		expect(source).toMatch(/^Replay \d \[[WL]\]\.slp$/);
		const starts = SITE_FEATURES.flatMap(({ plays: p }) => (p && 'start' in p ? [p.start] : []));
		expect(starts.length && starts.every((at) => at >= game.first && at < game.last)).toBe(true);
		expect(SITE_FEATURES.filter((x) => x.embed === 'liveViewer' && !x.plays)).toEqual([]);
	});

	it('the highlight reel is what the shipped Highlights flow keeps of that game, with its points', () => {
		const { plays } = SITE_FEATURES.find((x) => x.id === 'highlights')!, { reel } = plays as { reel: Moment[] };
		const game = new Recording(), { source, players } = game.fill(read('docs/viewer/highlights.txt'));
		expect(reel.every((m) => [m.from - 120, m.from, m.to].every((f) => game.frame(f)!.frame === f))).toBe(true);
		expect(players.map((p: object) => Object.keys(p).sort())).toEqual([['characterId', 'playerIndex', 'teamId'], ['characterId', 'playerIndex', 'teamId']]);
		const slp = new SlippiGame(path.join(ROOT, 'test/sample-games/unranked-set-1', source)), frames = nulled(slp.getFrames()) as any, order = Object.keys(frames).map(Number).sort((a, b) => a - b);
		const found: Moment[] = [], cards = HIGHLIGHTS_FLOW.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'calculate' && /^calc-(?!end|start|seconds)/.test(n.id) ? [n.data] : []));
		const tracker = new SequenceTracker((e) => {
			if (e.kind !== 'punish') return;
			const chance = (now: typeof e.before) => {
				const side = (i: number) => [{ stocks: now[i].stocks, percent: now === e.after && e.didKill && i === e.victimIndex ? 0 : now[i].percent }];
				return Math.round(winChances(side(0), side(1), [0, 0], 3, null).game[e.attackerIndex] * 100);
			};
			const seconds = Math.round((e.endFrame - e.startFrame) / 6) / 10;
			const values: Record<string, any> = {
				...e, seconds, hitsPerSecond: Math.round((e.hits / Math.max(seconds, 0.5)) * 10) / 10, gameEnding: e.didKill && !e.after[e.victimIndex].stocks,
				gameStocksLeft: e.after[0].stocks + e.after[1].stocks, gameStocksTotal: 8, winChanceSwing: chance(e.after) - chance(e.before), 'state.match.gameNumber': 1, 'state.match.bestOf': 3,
			};
			for (const card of cards) values[card.key] = evaluateFormula(card.formula, values as never);
			found.push({ from: values.fromFrame, to: Math.min(values.toFrame, order.at(-1)!), title: '', points: Math.round(values.total) });
		}, () => 0);
		tracker.start(nulled(slp.getSettings()) as never);
		for (const f of order) tracker.frame(frames[f]);
		const best = found.filter((m) => m.points >= 40).sort((a, b) => b.points - a.points).slice(0, 5).sort((a, b) => a.from - b.from);
		expect(best).toEqual(reel.map((m) => ({ ...m, title: '' })));
	});

	it('the live viewer page has its build and the SlippiLab license', () => {
		expect(fs.existsSync(path.join(ROOT, 'docs/viewer/viewer.js'))).toBe(true);
		expect(fs.existsSync(path.join(ROOT, 'docs/viewer/sample-game.txt'))).toBe(true);
		expect(fs.readFileSync(path.join(ROOT, 'docs/licenses/slippilab.txt'), 'utf8')).toMatch(/MIT License[\s\S]*Frank Borden/);
	});

	it('site copy has no long dashes (user rule: short sentences, no dashes)', () => {
		const visible = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ');
		expect(PAGES.filter((f) => /[\u2013\u2014]/.test(visible(read(f))))).toEqual([]);
	});

	it('every picture, page and file the pages name is there', () => {
		const named = PAGES.flatMap((f) => [...read(f).matchAll(/(?:src|href|poster)="(?![a-z]+:|#)([^"#?]+)/g)].map(([, to]) => path.join(path.dirname(f), decodeURI(to))));
		expect(named.length).toBeGreaterThan(50);
		expect([...new Set(named)].filter((to) => !fs.existsSync(path.join(ROOT, to)))).toEqual([]);
	});

	it("a film's steps begin with it and come in order, all of them inside it", () => {
		const films = [HOME_FILM, ...SITE_FEATURES.filter((f) => f.film)];
		expect(films.length).toBeGreaterThan(1);
		for (const f of films) {
			const file = fs.readFileSync(path.join(ROOT, 'docs/film', `${f.id}.mp4`));
			const head = file.indexOf('mvhd') + 4; // version 0: made, changed, units a second, length
			const seconds = file.readUInt32BE(head + 16) / file.readUInt32BE(head + 12);
			const at = f.film!.map((s) => s.at);
			expect(at[0]).toBe(0);
			expect(at).toEqual([...at].sort((a, b) => a - b));
			expect(at[at.length - 1]).toBeLessThan(seconds);
			expect(file.length).toBeLessThan(6 * 1024 * 1024);
		}
	});

	it('the pages and the landing-page cards are generated', () => {
		const index = fs.readFileSync(path.join(ROOT, 'docs/index.html'), 'utf8');
		for (const f of SITE_FEATURES) {
			expect(fs.existsSync(path.join(ROOT, 'docs/features', `${f.id}.html`))).toBe(true);
			expect(index).toContain(`href="features/${f.id}.html"`);
		}
	});

	it('start.gg is named on the privacy page only, and nobody reads "Claude Code"', () => {
		expect(PAGES.filter((f) => /start\.gg/i.test(read(f)))).toEqual(['docs/privacy.html']);
		expect(PAGES.filter((f) => f !== 'docs/privacy.html' && /Claude Code/.test(read(f)))).toEqual([]);
	});

	it('the sample game stands in a browser with a made-up address, not at the top of the landing page', () => {
		const index = read('docs/index.html');
		expect(index.slice(0, index.indexOf('id="features"'))).not.toContain('data-froggi-viewer');
		for (const page of [index, read('docs/features/share-live-game.html')]) expect(page).toMatch(/class="address">[\w.-]+\.example\/live<\/span><\/p><div class="viewer"/);
	});

	it('the picture beside a list: one for every row, the one the pointer rests on, and it stays on the way to its "Read more"', () => {
		const index = read('docs/index.html'), pairs = index.split('<div class="pair">').slice(1).map((html) => html.slice(0, html.indexOf('</section>')).split('<div class="view"'));
		const code = /<script>\s*(\/\/ The picture beside a list[\s\S]*?)<\/script>/.exec(index)![1];
		expect(pairs.length).toBeGreaterThan(3);
		jest.useFakeTimers();
		for (const [list, view] of pairs) {
			const hears = () => { const on: Record<string, () => void> = {}; return { hidden: false, classList: { toggle() {} }, addEventListener: (what: string, then: () => void) => void (on[what] = then), on }; };
			const rows = (list.match(/<a class="row/g) ?? []).map(hears), views = (view.match(/<a href=/g) ?? []).map(hears), shown = () => views.flatMap(({ hidden }, i) => (hidden ? [] : [i]));
			expect(views.length).toBe(rows.length);
			new Function('document', code)({ querySelectorAll: () => [{ children: [{ children: rows }, { children: views }] }] });
			rows.forEach((row, i) => {
				row.on.pointerenter(); jest.advanceTimersByTime(200); row.on.pointerleave();
				rows.forEach((other) => { other.on.pointerenter(); jest.advanceTimersByTime(100); other.on.pointerleave(); });
				jest.advanceTimersByTime(1000);
				expect(shown()).toEqual([i]);
			});
			rows[1].on.focus();
			expect(shown()).toEqual([1]);
		}
		jest.useRealTimers();
	});

	it('how little sharing a game takes stands before the game, on the front page and its own', () => {
		for (const page of [read('docs/index.html'), read('docs/features/share-live-game.html')]) {
			const at = ['Open Froggi', 'Share your link', 'Play Slippi like usual', 'data-froggi-viewer'].map((words) => page.indexOf(words));
			expect(at[0]).toBeGreaterThan(0);
			expect(at).toEqual([...at].sort((x, y) => x - y));
		}
	});

	it('every chat example names an AI of the chat, ends with its answer and stands on both pages', () => {
		const examples = SITE_FEATURES.flatMap((f) => f.examples ?? []);
		expect(examples.length).toBeGreaterThan(4);
		for (const e of examples) {
			expect(Object.values(CHAT_AIS).map((ai) => ai.name)).toContain(e.ai);
			expect(e.talk.length % 2).toBe(0);
			expect(read('docs/index.html')).toContain(`href="features/ai-chat.html#${e.id}"`);
			expect(read('docs/features/ai-chat.html')).toContain(`<section id="${e.id}">`);
		}
	});
});

describe('the download buttons', () => {
	const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)';
	const release = (tag: string, day: string, files = ['.exe', '-arm64.dmg', '-x64.dmg', '.AppImage']) => ({
		tag_name: tag, prerelease: tag.includes('beta'), draft: false, published_at: day, assets: files.map((end) => ({ name: `Froggi${end}`, size: 1.5e8, browser_download_url: `${tag}${end}` })),
	});
	const STABLE = release('v1.0.17', '2025-06-01'), BETA = release('v2.0.0-beta.102', '2026-12-24'), OLDER = release('v2.0.0-beta.101', '2026-12-23');
	/** The landing page's own script with this visitor and this answer from GitHub (null = none). */
	const visit = async (userAgent: string, list: ReturnType<typeof release>[] | null, latest = STABLE) => {
		const make = () => ({ href: 'releases', textContent: '', hidden: false });
		const all: Record<string, ReturnType<typeof make>> = {}, beta = [make()];
		const document = { getElementById: (id: string) => (all[id] ??= make()), querySelectorAll: () => beta };
		const fetch = async (url: string) => {
			if (!list) throw new Error('offline');
			return { ok: true, json: async () => (url.endsWith('/latest') ? latest : list) };
		};
		const script = /<script id="downloads">([\s\S]*?)<\/script>/.exec(read('docs/index.html'))![1];
		vm.runInNewContext(script, { document, fetch, navigator: { userAgent, platform: '', maxTouchPoints: 0 } });
		await new Promise((done) => setTimeout(done, 20));
		return { stable: all['dl-btn']?.href ?? 'releases', beta: all['beta-btn']?.href ?? 'releases', betaNote: all['beta-sub']?.textContent, betaHidden: beta[0].hidden };
	};

	it('the main one gives the stable version, the other one the newest beta', async () => {
		expect(await visit(WINDOWS, [BETA, OLDER])).toEqual({ stable: 'v1.0.17.exe', beta: 'v2.0.0-beta.102.exe', betaNote: 'A test version, beta.102', betaHidden: false });
	});

	it('a release with a file for people beside the updater\'s: the buttons give that one', async () => {
		expect((await visit(WINDOWS, [release('v2.0.0-beta.109', '2027-01-02', ['-2.0.0-win-x64.exe', '-Windows.exe']), OLDER])).beta).toBe('v2.0.0-beta.109-Windows.exe');
	});

	it("a beta that still lacks this system's file: the one before it", async () => {
		expect((await visit(WINDOWS, [release('v2.0.0-beta.102', '2026-12-24', ['-arm64.dmg']), OLDER])).beta).toBe('v2.0.0-beta.101.exe');
	});

	it('no answer, or a phone: both lead to the releases page', async () => {
		expect(await visit(WINDOWS, null)).toMatchObject({ stable: 'releases', beta: 'releases', betaHidden: false });
		expect(await visit(IPHONE, [BETA])).toMatchObject({ stable: 'releases', beta: 'releases' });
	});

	it('the stable version is newer than the last beta: the beta button is gone', async () => {
		expect(await visit(WINDOWS, [BETA], release('v2.0.0', '2027-02-01'))).toMatchObject({ stable: 'v2.0.0.exe', betaHidden: true });
	});
});
