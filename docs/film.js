// A feature page's film and its steps: the step it shows is marked in the list, and a click on a step takes the film there.
const ICONS = { play: 'M7 4v16l13-8z', pause: 'M6 4h4v16H6zM14 4h4v16h-4z' };
for (const film of document.querySelectorAll('[data-film]')) {
	const video = film.querySelector('video'), steps = [...film.querySelectorAll('[data-at]')], at = (i) => (i < steps.length ? +steps[i].dataset.at : video.duration);
	const button = document.createElement('button'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	let stopped = calm; // by the person: then it only goes on when they say so
	const draw = () => {
		const word = video.paused ? 'play' : 'pause', now = steps.findLastIndex((_, i) => video.currentTime >= at(i) - 0.05);
		if (button.ariaLabel !== word) { button.ariaLabel = word; button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[word]}" /></svg>`; }
		steps.forEach((s, i) => { i === now ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'); s.style.setProperty('--done', i === now && video.duration ? Math.min(1, (video.currentTime - at(i)) / (at(i + 1) - at(i))) : 0); });
		if (!video.paused) requestAnimationFrame(draw);
	};
	const toggle = () => { stopped = !video.paused; stopped ? video.pause() : video.play(); };
	video.controls = false; button.type = 'button'; video.after(button); button.onclick = video.onclick = toggle;
	for (const [i, s] of steps.entries()) s.onclick = () => { video.currentTime = at(i); stopped = false; video.play(); };
	for (const what of ['play', 'pause', 'seeked', 'loadedmetadata']) video.addEventListener(what, draw);
	new IntersectionObserver(([e]) => (e.isIntersecting && !stopped ? video.play().catch(() => {}) : e.isIntersecting || video.pause()), { threshold: 0.4 }).observe(video);
	draw();
}
