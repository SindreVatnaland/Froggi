/** The code for a game with a friend. Easy to read out: no 0 and O, no 1, I and L. No vowels, so it never spells a word. */
export const CODE_LETTERS = '23456789BCDFGHJKMNPQRSTVWXYZ';
export const CODE_LENGTH = 5;

/** The connection a short code opened, where a web address would stand (`directService.ts`). */
export const DIRECT = 'direct';

/** Bounces to `froggi://join/<code>`, or offers the download. Discord makes no link of a `froggi://` address. */
export const joinLink = (code: string) => `https://sindrevatnaland.github.io/Froggi/join.html?code=${encodeURIComponent(code)}`;

/** The code in what someone typed or pasted (or a link with it). Null: a long code of ngrok or Tailscale, or an address. */
export function shortCode(raw: string): string | null {
	const code = (raw.match(/(?:join\/|code=)([^&/?#\s]+)/)?.[1] ?? raw).trim().toUpperCase();
	return code.length === CODE_LENGTH && [...code].every((letter) => CODE_LETTERS.includes(letter)) ? code : null;
}
