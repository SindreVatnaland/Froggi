import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// `class:`, `use:` and `{@const}` are the old spelling of things that work the same in all of Svelte 5.
const OLD_SPELLING = ['class_directive_deprecated', 'action_deprecated', 'const_tag_deprecated'];

// Other devices reach this server too, and Vite opens files in the editor for whoever asks.
const guard = {
	name: 'guard',
	configureServer: (server) => void server.middlewares.use('/__open-in-editor', (req, res, next) => (/^(::1$|(::ffff:)?127\.)/.test(req.socket.remoteAddress ?? '') ? next() : res.writeHead(403).end())),
};

export default defineConfig({
	plugins: [
		guard,
		sveltekit({
			adapter: adapter({ fallback: 'index.html', pages: '../build', assets: '../build' }),
			prerender: { entries: [] },
			version: { pollInterval: 0 }, // Froggi says itself when there is an update
			compilerOptions: { warningFilter: ({ code }) => !OLD_SPELLING.includes(code) },
			inspector: true,
		}),
	],
	resolve: { alias: { $lib: new URL('./src/lib', import.meta.url).pathname } },
	// OBS 30 draws overlays with Chromium 103.
	build: { target: 'chrome103', cssTarget: 'chrome103' },
	server: {
		allowedHosts: true,
		proxy: { '/live-game': 'http://localhost:3200' },
	},
});
