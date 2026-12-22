import fs from 'fs';
import path from 'path';

const ROOT = path.join(__dirname, '../../..');
const RULES = path.join(ROOT, '.claude/rules');

describe('CLAUDE.md area files', () => {
	const files = fs.readdirSync(RULES);

	it('every path points at files that exist (a dead one would silently stop the area from loading)', () => {
		const dead = files.flatMap((file) => {
			const paths = [...fs.readFileSync(path.join(RULES, file), 'utf8').split('---')[1].matchAll(/- "(.+)"/g)].map((m) => m[1]);
			expect(paths.length).toBeGreaterThan(0);
			return paths.filter((p) => !(fs as any).globSync(p, { cwd: ROOT }).length).map((p) => `${file}: ${p}`);
		});
		expect(dead).toEqual([]);
	});

	it('CLAUDE.md lists every area and stays short', () => {
		const main = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
		expect(files.filter((file) => !main.includes(`\`${file}\``))).toEqual([]);
		expect(main.split('\n').length).toBeLessThan(220);
		// Claude Code cuts a longer one
		for (const file of files) expect(fs.statSync(path.join(RULES, file)).size).toBeLessThan(40000);
	});
});
