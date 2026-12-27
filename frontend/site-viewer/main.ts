/**
 * The live game viewer on the GitHub Pages site (docs/features/share-live-game.html): the app's own ReplayDemo
 * (a port of SlippiLab, MIT — docs/licenses/slippilab.txt) playing a whole game. Built by `npm run site:viewer`
 * (site-viewer/build.mjs) into docs/viewer/. Mounts on every [data-froggi-viewer] once it is nearly in view:
 * data-start = the frame it begins at in the sample game; data-reel = "from-to from-to …", the moments of the highlight
 * reel, one after the other, with a list beside it ([data-film]) that says which one it is and takes it there.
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
	const { start, reel } = target.dataset, moments = [...(target.closest('[data-film]')?.querySelectorAll<HTMLButtonElement>('li button') ?? [])];
	const demo = mount(ReplayDemo, {
		target,
		props: {
			src: `${base}${reel ? 'highlights' : 'sample-game'}.txt`, camera: 'live', controls: false,
			...(reel ? { only: reel.split(' ').map((part) => part.split('-').map(Number) as [number, number]), hud: { p1Name: 'Nova', p2Name: 'Kite', showScore: false } } : { start: Number(start ?? 0), hud: true }),
			onpart: (part, done) => moments.forEach((row, i) => {
				i === part ? row.setAttribute('aria-current', 'step') : row.removeAttribute('aria-current');
				row.style.setProperty('--done', String(i === part ? done : 0));
			}),
		},
	});
	moments.forEach((row, i) => (row.onclick = () => demo.show(i)));
};
const near = new IntersectionObserver((seen) => seen.forEach(({ isIntersecting, target }) => {
	if (!isIntersecting) return;
	near.unobserve(target);
	show(target as HTMLElement);
}), { rootMargin: '600px' });
document.querySelectorAll('[data-froggi-viewer]').forEach((target) => near.observe(target));
