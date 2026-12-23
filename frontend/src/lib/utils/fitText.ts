/** About how wide a bold letter is, and how high a line, in font sizes. */
const LETTER = 0.58;
const LINE = 1.2;
const MAY_BREAK = '\u200b';
const KEEP = '\u2060';

/** Where a short text may break: also after a slash and in "Zero-death", but not in "F-Smash", "Side-B" or "4-stock". */
export const breakable = (text: string) =>
	text
		.replace(/\//g, '/' + MAY_BREAK)
		.replace(/(\w+)-(?=(\w+))/g, (part, before, after) => part + (before.length > 2 && after.length > 2 ? MAY_BREAK : KEEP));

/** The biggest font size (px) at which a `breakable` text fits a box without breaking a word, up to `largest`. */
export const fitText = (text: string, width: number, height: number, largest: number): number => {
	const words = text.split(/[ \u200b]/).map((word) => word.replace(KEEP, '').length);
	const longest = Math.max(1, ...words);
	const lines = (perLine: number) => {
		let count = 1;
		let used = 0;
		for (const length of words) {
			if (used && used + 1 + length > perLine) count++, (used = length);
			else used += (used ? 1 : 0) + length;
		}
		return count;
	};
	let size = Math.min(largest, width / (longest * LETTER));
	while (size > 4 && lines(width / (size * LETTER)) * size * LINE > height) size *= 0.96;
	return Math.round(size * 10) / 10;
};
