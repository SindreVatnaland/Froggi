import fs from 'fs';
import ts from 'typescript';
import { svelteRuntime } from './svelteRuntime';

/** One store of store.svelte as it stands in the file (`name = readable(…);`), with what it reads. */
export const storeFrom = (name: string, reads: Record<string, unknown>) => {
	const lines = fs.readFileSync('frontend/src/lib/utils/store.svelte', 'utf8').match(new RegExp(`const ${name} = (readable[^]*?^\\t}\\));`, 'm'))![1];
	return new Function('readable', ...Object.keys(reads), `return ${ts.transpile(lines, { target: ts.ScriptTarget.ES2020 })}`)(svelteRuntime.store.readable, ...Object.values(reads));
};
