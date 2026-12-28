import { COL, ROW } from '../models/const';
import { CustomElement as E } from '../models/constants/customElement';
import type { GridContentItem } from '../models/types/overlay';

const [LEFT, RIGHT] = ['builtin-render-left', 'builtin-render-right'];

/** Elements that are gone, by their number: what shows the same today and with which pictures. One element for a character, with all the choices (user, 2026-12-28). */
export const REPLACED: Record<number, [element: E, pack: string]> = {
	6210: [E.InGameCurrentPlayerCharacter, 'builtin-stock'],
	6220: [E.InGamePlayer1Character, 'builtin-stock'],
	6230: [E.InGamePlayer2Character, 'builtin-stock'],
	// The render that looks left; the one that looks right had the next number.
	...Object.fromEntries((
		[
			[2001, E.InGameCurrentPlayerCharacter], [2003, E.InGamePlayer1Character], [2005, E.InGamePlayer2Character],
			[6103, E.CurrentSetGameRecentPlayer1Character], [6105, E.CurrentSetGameRecentPlayer2Character],
			[6113, E.CurrentSetGame1Player1Character], [6115, E.CurrentSetGame1Player2Character],
			[6123, E.CurrentSetGame2Player1Character], [6125, E.CurrentSetGame2Player2Character],
			[6133, E.CurrentSetGame3Player1Character], [6135, E.CurrentSetGame3Player2Character],
			[6143, E.CurrentSetGame4Player1Character], [6145, E.CurrentSetGame4Player2Character],
			[6153, E.CurrentSetGame5Player1Character], [6155, E.CurrentSetGame5Player2Character],
		] as const
	).flatMap(([number, element]) => [[number, [element, LEFT]], [number + 1, [element, RIGHT]]])),
};

/** The radar with the characters: a choice of the one radar today. */
const CHARACTER_RADAR: number = 3201;

/** Turns an element that is gone into today's, so that it looks as it did. Mutates; true = it was one. */
export function replaceElement(item: GridContentItem, shape = { width: 16, height: 9 }): boolean {
	if ((item.elementId as number) === CHARACTER_RADAR) {
		item.elementId = E.InGamePlayerRadar;
		item.data.players = 'characters';
		return true;
	}
	const [element, pack] = REPLACED[item.elementId] ?? [];
	if (!element || !pack) return false;
	const inSet = item.elementId > 6100 && item.elementId < 6200;
	item.elementId = element;
	const { data } = item;
	data.assetPack = pack;
	if (pack !== LEFT && pack !== RIGHT) return true;
	// They were as high as their box: a narrow one cut off a side, and those of the set's games stood at the edge of a wide one.
	const { w, h } = item[COL];
	const narrow = (w / COL) * shape.width < (h / ROW) * shape.height;
	data.image = { ...data.image, objectFit: narrow ? 'cover' : 'contain' };
	// Somebody's own CSS that is switched off stays off.
	if ((!narrow && !inSet) || (!data.advancedStyling && (data.css.customBox || data.css.customImage))) return true;
	data.advancedStyling = true;
	data.css.customImage = `object-position: ${pack === LEFT || (inSet && narrow) ? 100 : 0}% 0; ${data.css.customImage ?? ''}`.trim();
	return true;
}
