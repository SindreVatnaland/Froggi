import fs from 'fs';
import path from 'path';
import { SITE_FEATURES, siteShotSrc } from '../../frontend/src/lib/content/site';
import { TUTORIALS } from '../../frontend/src/lib/content/tutorials';
import { renderSource } from '../../scripts/site/generateSite';
import { TUTORIAL_SHOTS } from '../../scripts/site/tutorialShots';

// GitHub Pages feature pages (docs/features, generated on every compile from content/site.ts).
const ROOT = path.join(__dirname, '../../..');
const PAGES = ['docs/index.html', 'docs/join.html', 'docs/privacy.html', ...fs.readdirSync(path.join(ROOT, 'docs/features')).map((f) => `docs/features/${f}`)];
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

	it('the live viewer page has its build and the SlippiLab license', () => {
		expect(fs.existsSync(path.join(ROOT, 'docs/viewer/viewer.js'))).toBe(true);
		expect(fs.existsSync(path.join(ROOT, 'docs/viewer/sample-game.json'))).toBe(true);
		expect(fs.readFileSync(path.join(ROOT, 'docs/licenses/slippilab.txt'), 'utf8')).toMatch(/MIT License[\s\S]*Frank Borden/);
	});

	it('site copy has no long dashes (user rule: short sentences, no dashes)', () => {
		const visible = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ');
		expect(PAGES.filter((f) => /[\u2013\u2014]/.test(visible(read(f))))).toEqual([]);
	});

	it('every picture, page and file the pages name is there', () => {
		const named = PAGES.flatMap((f) => [...read(f).matchAll(/(?:src|href)="(?![a-z]+:|#)([^"#?]+)/g)].map(([, to]) => path.join(path.dirname(f), decodeURI(to))));
		expect(named.length).toBeGreaterThan(50);
		expect([...new Set(named)].filter((to) => !fs.existsSync(path.join(ROOT, to)))).toEqual([]);
	});

	it('the pages and the landing-page cards are generated', () => {
		const index = fs.readFileSync(path.join(ROOT, 'docs/index.html'), 'utf8');
		for (const f of SITE_FEATURES) {
			expect(fs.existsSync(path.join(ROOT, 'docs/features', `${f.id}.html`))).toBe(true);
			expect(index).toContain(`href="features/${f.id}.html"`);
		}
	});
});
