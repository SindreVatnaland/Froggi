const MOST = 300;

/** The colour of a percent: from `startColor` at 0 to `endColor` at 300 and above. */
export function percentColor({ startColor, endColor }: { startColor: string; endColor: string }, percent: number): string {
	const at = Math.min(percent, MOST) / MOST;
	// '#fd0' and '#ffdd00ff' are colors too: an AI writes them
	const [from, to] = [startColor, endColor].map(([, ...hex]) => parseInt((hex.length < 6 ? hex.flatMap((c) => [c, c]) : hex).slice(0, 6).join(''), 16));
	const part = (shift: number) => {
		const start = (from >> shift) & 255;
		return Math.trunc(start + (((to >> shift) & 255) - start) * at) << shift;
	};
	return `#${(part(16) | part(8) | part(0)).toString(16).padStart(6, '0')}`;
}
