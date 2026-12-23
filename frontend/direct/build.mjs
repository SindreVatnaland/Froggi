// The page of the hidden window behind short codes (electron/services/directService.ts), with Trystero in it.
import { build } from 'esbuild';
import { copyFileSync } from 'fs';
import { fileURLToPath } from 'url';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const out = here('../../build_electron/electron/direct/');
await build({ entryPoints: [here('page.js')], bundle: true, minify: true, target: 'chrome130', outfile: out + 'page.js' });
copyFileSync(here('page.html'), out + 'page.html');
