import { sveltekit } from '@sveltejs/kit/vite';
import { fileURLToPath } from 'url';
import { mayFetch } from '../electron/utils/devFiles';

const project = fileURLToPath(new URL('..', import.meta.url));

/** Everyone on the network can reach the dev server. First in line, before anything of Vite sees the address. */
const guard = {
	name: 'froggi-guard',
	/** @param {import('vite').ViteDevServer} server */
	configureServer({ middlewares }) {
		middlewares.use((req, res, next) => {
			const isThisComputer = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '');
			if (mayFetch(req.url ?? '', project, isThisComputer)) return next();
			res.statusCode = 403;
			res.end();
		});
	},
};

const config = {
	plugins: [guard, sveltekit()],
	server: {
		allowedHosts: true,
	},
};

export default config;
