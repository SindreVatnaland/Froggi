import { breakable, fitText } from '../../frontend/src/lib/utils/fitText';
import { oldZoom, pageScale } from '../../frontend/src/lib/utils/pageZoom';
import { CHALLENGE_DEFINITIONS } from '../../frontend/src/lib/models/constants/bingoChallenges';

const LETTER = 0.58;

describe('text that fits its box', () => {
	it('is as big as it may be when there is room, and shrinks with the box', () => {
		expect(fitText('GG', 200, 200, 20)).toBe(20);
		const big = fitText('Win a game in <90s', 100, 100, 40);
		const small = fitText('Win a game in <90s', 50, 50, 20);
		expect(big).toBeGreaterThan(small);
		expect(small / big).toBeCloseTo(0.5, 1);
	});

	it('never breaks a word and uses the height of a tall box', () => {
		const size = fitText('Extraordinary', 50, 500, 40);
		expect('Extraordinary'.length * LETTER * size).toBeLessThanOrEqual(50.5);
		const label = 'Win: take all stocks w/ same move';
		expect(fitText(label, 52, 140, 20)).toBeGreaterThan(fitText(label, 52, 50, 20));
	});

	it('breaks after a slash and between two real words, not in the name of a move', () => {
		const parts = (text: string) => breakable(text).split(/[ \u200b]/).map((part) => part.replace('\u2060', ''));
		expect(parts('Finish with a spike/meteor')).toEqual(['Finish', 'with', 'a', 'spike/', 'meteor']);
		expect(parts('2 Zero-death')).toEqual(['2', 'Zero-', 'death']);
		for (const word of ['F-Smash', 'Up-Smash', 'Side-B', 'L-cancel', '4-stock']) expect(parts(word)).toEqual([word]);
	});

	it('keeps every Bingo tile readable on a phone (5 x 5, 358 px)', () => {
		const tile = 358 / 5;
		for (const { label } of CHALLENGE_DEFINITIONS) {
			const text = label({ target: 3, percent: 150, direction: 'right', characterName: 'Captain Falcon' });
			expect([text, fitText(breakable(text), tile * 0.8, tile * 0.82, tile * 0.16) >= 8]).toEqual([text, true]);
		}
	});
});

describe('the zoom of a web page element', () => {
	// a box a quarter as wide as a 16:9 overlay, shown at 1080p: 480 x 540 px
	const box = { w: 128, h: 144 };

	it('100 % is the page as in an OBS source of that size, however big the overlay is shown', () => {
		expect(pageScale(480, 540, box, 100)).toBeCloseTo(1);
		expect(pageScale(240, 270, box, 100)).toBeCloseTo(0.5);
		expect(pageScale(480, 540, box, 200)).toBeCloseTo(2);
	});

	it('also for an upright overlay', () => expect(pageScale(270, 960, box, 100)).toBeCloseTo(1));

	it('elements from before the setting keep their look, and the field shows the zoom that looks the same', () => {
		const before = pageScale(480, 540, box, undefined);
		expect(before).toBeCloseTo(480 / 1920);
		expect(pageScale(480, 540, box, oldZoom(box, { width: 16, height: 9 }))).toBeCloseTo(before);
	});
});
