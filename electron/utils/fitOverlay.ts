import type { AspectRatio } from '../../frontend/src/lib/models/types/overlay';

export type Area = { x: number; y: number; width: number; height: number };

/**
 * Where the overlay sits on the game's picture (physical px; x may be negative = overflow, cropped).
 * Always fills the game height and centres horizontally — narrower games (4:3, square, portrait)
 * crop the sides evenly, wider games get side margins. Never crops vertically.
 */
export function fitOverlay(gameWidth: number, gameHeight: number, aspect: AspectRatio): Area {
	const width = Math.round((gameHeight * aspect.width) / aspect.height);
	return { width, height: gameHeight, x: Math.round((gameWidth - width) / 2), y: 0 };
}
