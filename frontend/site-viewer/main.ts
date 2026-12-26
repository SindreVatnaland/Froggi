/**
 * The live game viewer on the GitHub Pages site (docs/features/share-live-game.html): the app's own ReplayDemo
 * (a port of SlippiLab, MIT — docs/licenses/slippilab.txt) playing a whole game. Built by `npm run site:viewer`
 * (site-viewer/build.mjs) into docs/viewer/. Mounts on every [data-froggi-viewer] once it is nearly in view:
 * data-start = the frame it begins at, data-only = "from-to", a moment again and again.
 */
import './viewer.css';
import { mount } from 'svelte';
import ReplayDemo from '$lib/components/viewer/ReplayDemo.svelte';
import { setViewerAssetBase } from '$lib/utils/viewer/assetBase';

// The folder of this script (docs/viewer/). Plain string handling — Vite rewrites `new URL('.', import.meta.url)` to
// resolve against the page, which would point at docs/features/.
const base = import.meta.url.replace(/[^/]*$/, '');
setViewerAssetBase(base);
const show = (target: HTMLElement) => {
	const { start, only } = target.dataset;
	mount(ReplayDemo, {
		target,
		props: {
			src: `${base}sample-game.json`, camera: 'live', controls: false,
			...(only ? { only: only.split('-').map(Number) as [number, number], hud: { p1Name: 'Nova', p2Name: 'Kite' } } : { start: Number(start ?? 0), hud: true }),
		},
	});
};
const near = new IntersectionObserver((seen) => seen.forEach(({ isIntersecting, target }) => {
	if (!isIntersecting) return;
	near.unobserve(target);
	show(target as HTMLElement);
}), { rootMargin: '600px' });
document.querySelectorAll('[data-froggi-viewer]').forEach((target) => near.observe(target));
