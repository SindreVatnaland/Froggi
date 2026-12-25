// The page of the hidden window behind short codes (electron/services/directService.ts), with Trystero in it.
import { copyFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { build } from 'vite';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const out = here('../../build_electron/electron/direct/');
await build({
	configFile: false, publicDir: false, logLevel: 'warn', define: { 'process.env.NODE_ENV': '"production"' },
	build: { target: 'chrome130', outDir: out, emptyOutDir: false, lib: { entry: here('page.js'), formats: ['iife'], name: 'direct', fileName: () => 'page.js' } },
});
copyFileSync(here('page.html'), out + 'page.html');
