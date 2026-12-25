import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

/** Svelte (only installed in frontend/, as ES modules) in one file that Jest can load: `svelte`, its stores, and what draws a component as text. */
export const svelteRuntime = (() => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'froggi-svelte-')), out = path.join(dir, 'svelte.cjs');
	const parts = { svelte: 'svelte', store: 'svelte/store', server: 'svelte/server', internal: 'svelte/internal/server' };
	const entry = Object.entries(parts).map(([name, from]) => `export * as ${name} from '${from}';`).join('');
	const build = `import { rolldown } from 'rolldown';
		const own = { name: 'own', resolveId: (id) => (id === 'entry' ? id : null), load: (id) => (id === 'entry' ? ${JSON.stringify(entry)} : null) };
		await (await rolldown({ input: 'entry', platform: 'node', plugins: [own] })).write({ file: ${JSON.stringify(out)}, format: 'cjs' });`;
	execFileSync('node', ['--input-type=module', '-e', build], { cwd: path.join(process.cwd(), 'frontend') });
	const runtime = require(out);
	fs.rmSync(dir, { recursive: true });
	return runtime;
})();
