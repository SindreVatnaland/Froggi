/** "ResizeObserver loop…" only says that sizes settled one picture later. The browser reports it like a crash, but nothing is broken. */
export const isCrash = (e: Event) => !/ResizeObserver loop/.test((e as ErrorEvent).message ?? '');

/** A page somebody works on loads again after a crash, once in 30 s: over and over would take it away from them. */
export const loadAgain = (e: Event) => {
	if (!isCrash(e)) return;
	console.error(e);
	const now = Date.now();
	if (now - Number(sessionStorage.getItem('crashedAt')) < 30_000) return;
	sessionStorage.setItem('crashedAt', String(now));
	setTimeout(() => location.reload(), 2000);
};
