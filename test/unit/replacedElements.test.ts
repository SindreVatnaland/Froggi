import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { CHARACTERS, getDefaultElementPayload } from '../../frontend/src/lib/utils/overlayElementDefaults';
import { REPLACED, replaceElement } from '../../frontend/src/lib/utils/replacedElements';
import { fillOverlayDefaults, getNewOverlay, replaceElements } from '../../electron/utils/overlayHandler';
import type { GridContentItem } from '../../frontend/src/lib/models/types/overlay';

const item = (elementId: number, w = 100, h = 60, data = {}) =>
	({ id: 'a', elementId, data: { ...getDefaultElementPayload(), ...data }, 512: { x: 0, y: 0, w, h } }) as unknown as GridContentItem;
const now = (elementId: number, w?: number, h?: number, data?: object) => {
	const it = item(elementId, w, h, data);
	expect(replaceElement(it)).toBe(true);
	return [CustomElement[it.elementId], it.data.assetPack, it.data.image.objectFit, it.data.advancedStyling && it.data.css.customImage];
};

describe('One element for a character: overlays with the old ones look as they did', () => {
	it('every old number is gone, and what took over is a character with all the choices', () => {
		expect(Object.keys(REPLACED)).toHaveLength(33);
		for (const [old, [element]] of Object.entries(REPLACED)) {
			expect(CustomElement[Number(old)]).toBeUndefined();
			expect(CHARACTERS.has(element)).toBe(true);
		}
		// Each of them had two renders, those in the game an icon too.
		expect(new Set(Object.values(REPLACED).map(([element]) => element)).size).toBe(15);
	});

	it('the renders in the game stood in the middle, a narrow box cut off a side', () => {
		expect(now(2003)).toEqual(['InGamePlayer1Character', 'builtin-render-left', 'contain', false]);
		expect(now(2006)).toEqual(['InGamePlayer2Character', 'builtin-render-right', 'contain', false]);
		expect(now(2003, 40, 100)).toEqual(['InGamePlayer1Character', 'builtin-render-left', 'cover', 'object-position: 100% 0;']);
		expect(now(2002, 40, 100)).toEqual(['InGameCurrentPlayerCharacter', 'builtin-render-right', 'cover', 'object-position: 0% 0;']);
	});

	it("those of the set's games stood at the edge", () => {
		expect(now(6113)).toEqual(['CurrentSetGame1Player1Character', 'builtin-render-left', 'contain', 'object-position: 100% 0;']);
		expect(now(6126)).toEqual(['CurrentSetGame2Player2Character', 'builtin-render-right', 'contain', 'object-position: 0% 0;']);
		expect(now(6106, 40, 100)).toEqual(['CurrentSetGameRecentPlayer2Character', 'builtin-render-right', 'cover', 'object-position: 100% 0;']);
	});

	it('an icon stays an icon, own CSS stays, and what is switched off stays off', () => {
		expect(now(6220)).toEqual(['InGamePlayer1Character', 'builtin-stock', 'contain', false]);
		const css = { ...getDefaultElementPayload().css, customImage: 'opacity: 0.5;' };
		expect(now(6113, 100, 60, { css, advancedStyling: true })[3]).toBe('object-position: 100% 0; opacity: 0.5;');
		expect(now(6113, 100, 60, { css })[3]).toBe(false);
	});

	it('a shared overlay gets today\'s elements when it comes in, once', () => {
		const overlay = getNewOverlay();
		overlay.inGame.layers = [{ index: 0, items: [item(2003), item(6225)] }] as never;
		const seen = () => fillOverlayDefaults(overlay).inGame.layers[0].items.map((i) => [i.elementId, i.data.assetPack]);
		expect(seen()).toEqual([[6225, 'builtin-render-left'], [6225, undefined]]);
		expect(seen()).toEqual([[6225, 'builtin-render-left'], [6225, undefined]]);
	});

	// New in beta.113 to 115: after every point the score was gone for a second. Nobody can have chosen that, the editor waits no longer than 580 ms there.
	it('a new score of the last versions pops at once, one that somebody changed stays as it is', () => {
		const overlay = getNewOverlay(), score = (elementId: number, type: string, duration: number, delay: number) => item(elementId, 100, 60, { animationTrigger: { in: { type, options: { delay, duration } } } });
		overlay.inGame.layers = [{ index: 0, items: [score(4200, 'scale', 420, 1000), score(4421, 'fade', 200, 1000), score(4200, 'scale', 300, 700), score(4200, 'fade', 420, 1000), score(1002, 'scale', 420, 1000), item(4200)] }] as never;
		const waits = () => overlay.inGame.layers[0].items.map((i) => i.data.animationTrigger.in.options.delay);
		expect([replaceElements(overlay), waits()]).toEqual([true, [0, 0, 700, 1000, 1000, 1000]]);
		expect([replaceElements(overlay), waits()]).toEqual([false, [0, 0, 700, 1000, 1000, 1000]]);
	});

	it('the radar with the characters is a choice of the one radar', () => {
		const item = { id: 'a', elementId: 3201, data: { css: {}, dotSize: 5 }, 512: { x: 0, y: 0, w: 90, h: 60 } } as any;
		expect([replaceElement(item), item.elementId, item.data.players]).toEqual([true, CustomElement.InGamePlayerRadar, 'characters']);
	});
});
