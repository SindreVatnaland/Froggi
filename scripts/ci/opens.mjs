// node scripts/ci/opens.mjs <Froggi's program> <its main.log> [option …]
// The build servers start the built Froggi once before it is published. It has two minutes to say "Froggi is open" (electron/start.ts).
import { execFileSync, spawn } from 'child_process';
import fs from 'fs';

const [program, log, ...options] = process.argv.slice(2);
const said = () => (fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '');
fs.rmSync(log, { force: true });
const froggi = spawn(program, options, { stdio: 'inherit', detached: process.platform !== 'win32' });
let over = '';
froggi.on('error', (err) => (over = err.message));
froggi.on('exit', (code) => (over = `it ended (${code})`));

const start = Date.now();
while (!said().includes('Froggi is open') && !over && Date.now() - start < 120_000) await new Promise((r) => setTimeout(r, 500));
const open = said().includes('Froggi is open');
console.log(open ? `Froggi opened after ${((Date.now() - start) / 1000).toFixed(1)} s` : `Froggi didn't open: ${over || 'not within two minutes'}. Its log:\n${said().slice(-6000)}`);
try {
	if (process.platform === 'win32') execFileSync('taskkill', ['/pid', String(froggi.pid), '/T', '/F']);
	else process.kill(-froggi.pid);
} catch {} // it ended by itself
process.exit(open ? 0 : 1);
