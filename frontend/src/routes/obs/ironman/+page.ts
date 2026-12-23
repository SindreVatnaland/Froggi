import { redirect } from '@sveltejs/kit';

// Old address of the minigame's stream view: it can still be in someone's OBS.
export const load = () => {
	throw redirect(307, '/obs/game-preview');
};
