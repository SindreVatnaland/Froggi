import { gridCheck, inkOf, overlayReport, solidIn, trimmed, type Box, type Drawn, type Moment, type Named } from '../../electron/utils/overlayMeasure';
import { HUD_REFERENCES, regionsFor } from '../../frontend/src/lib/content/hudReferences';

/** A text element whose words fill its box from `inset` in. */
const words = (id: string, says: string, box: Box, inset = 0, when = '', name = 'CustomString'): [Drawn, Named] => [
	{ id, says, box, ink: [box[0] + inset, box[1] + inset, box[2] - 2 * inset, box[3] - 2 * inset], size: Math.min(12, box[3]) },
	{ id, name, kind: 'text', layer: 0, when },
];
const report = (items: [Drawn, Named][], more = {}) => overlayReport(items.map(([d]) => d), items.map(([, n]) => n), more);

describe('measure_overlay', () => {
	it('finds what is seen in a picture, not its soft rim or the dot that tells pictures apart', () => {
		const [w, h] = [64, 36];
		const pixels = new Uint8Array(w * h * 4);
		const dot = (x: number, y: number, solid: number) => (pixels[(y * w + x) * 4 + 3] = solid);
		for (let x = 10; x < 20; x++) for (let y = 9; y < 18; y++) dot(x, y, 255);
		dot(9, 9, 30); // a rim
		dot(1, 1, 255);
		expect(inkOf(pixels, w, h)).toEqual([80, 72, 80, 72]); // in units of the grid: 8 for each pixel
		expect(inkOf(new Uint8Array(w * h * 4), w, h)).toBeNull();
	});

	it('says how a line of text sits: its gaps, its lower edges, how far from the middle', () => {
		const { rows } = report([words('min', '7', [200, 10, 20, 20]), words('sec', '38', [224, 10, 30, 20]), words('ms', '50', [266, 16, 20, 14]), words('far', 'Nova', [10, 200, 60, 20])]);
		expect(rows).toEqual([expect.objectContaining({ ids: ['min', 'sec', 'ms'], says: '7 38 50', gaps: [4, 12], bottoms: [30, 30, 30] })]);
	});

	it('names what is wrong: past an edge, empty, cut off, on top of each other', () => {
		const [nova, name] = words('cut', 'Novanovanova', [10, 100, 40, 20]);
		const { problems } = report([
			words('out', 'A', [500, 10, 40, 20]),
			[{ id: 'none', box: [10, 10, 40, 20], ink: null }, { id: 'none', name: 'Image', layer: 0 }],
			[{ ...nova, clip: [10, 100, 40, 20], text: [10, 100, 72, 20] }, name],
			words('one', 'Tie', [100, 100, 40, 20]), words('two', 'Go!', [110, 100, 40, 20]),
		]);
		expect(problems).toEqual([expect.stringContaining('28 past the right edge'), expect.stringContaining('draws nothing'), expect.stringContaining('cut off: 32 on the right'), expect.stringContaining('one (CustomString "Tie") and two (CustomString "Go!") lie on top of each other (75 %)')]);
	});

	it('is critical of a HUD: on the game’s own, in the fight, unreadable, not the same height on both sides', () => {
		const hud = [words('timer', '7:47', [215, 30, 90, 20]), words('hint', 'tiny', [470, 270, 30, 4]), words('mid', 'hello', [200, 100, 80, 20])];
		const game = [{ name: 'timer', x: 210, y: 32, w: 102, h: 15 }];
		expect(report(hud, { game, playing: true }).problems).toEqual([
			expect.stringMatching(/^On the game's own timer: timer .*"7:47".*move it away/), expect.stringMatching(/^mid .*where they fight/), expect.stringMatching(/^hint .*too small to read/),
		]);
		// Not while the picture isn't a running game, and not for what only sometimes shows.
		expect(report([words('go', 'GO', [200, 100, 80, 20], 0, '["Go"]')], { playing: true }).problems).toEqual([]);
		expect(report([words('mid', 'hello', [200, 100, 80, 20])]).problems).toEqual([]);
		const two = (y: number) => [words('a', '0', [90, 240, 60, 20], 0, undefined, 'InGamePlayer1Percent'), words('b', '0', [362, y, 60, 20], 0, undefined, 'InGamePlayer2Percent')];
		expect(report(two(240)).problems).toEqual([]);
		expect(report(two(200)).problems).toEqual([expect.stringContaining('not at the same height: 240 and 200')]);
	});

	it('a picture over everything hides the game on purpose: that is no mistake', () => {
		const game = [{ name: 'timer', x: 210, y: 32, w: 102, h: 15 }], versus: [Drawn, Named][] = [[{ id: 'back', box: [0, 0, 512, 288], ink: [0, 0, 512, 288] }, { id: 'back', name: 'CustomImage', kind: 'image', layer: 1 }], words('nova', 'Nova', [100, 120, 90, 30])];
		expect(report(versus, { game, playing: true }).problems).toEqual([]);
	});

	// An AI put a plate over the names, and nothing said so (the comparison of 2027-01-01).
	it('says what nobody can see: wholly under another element that lets nothing through', () => {
		const plate = (more = {}, when = '[]'): [Drawn, Named] => [{ id: 'plate', box: [90, 90, 120, 60], ink: [90, 90, 120, 60], solid: true, ...more }, { id: 'plate', name: 'CustomBox', kind: 'box', layer: 0, when }];
		const nova = (when = '[]', layer = 1): [Drawn, Named] => { const [drawn, named] = words('nova', 'Nova', [100, 100, 60, 20], 0, when); return [drawn, { ...named, layer }]; };
		const under = [expect.stringMatching(/^nova \(CustomString "Nova"\).* wholly under plate \(CustomBox\)/)];
		expect(report([plate(), nova()]).problems).toEqual(under);
		expect(report([plate(), nova('["Running"]')]).problems).toEqual(under); // whenever it shows, the plate is there
		expect(report([plate({}, '["Running"]'), nova()], { frozen: true }).problems).toEqual(under); // in this very moment of a game
		// Seen through it, beside it, on top of it, or only covered for a while: on purpose.
		for (const fine of [[plate({ solid: false }), nova()], [plate({ ink: [90, 105, 120, 45] }), nova()], [plate(), nova('[]', 0)], [plate({}, '["Ready"]'), nova()]]) expect(report(fine).problems).toEqual([]);
		// A picture over the whole game at its start hides everything on purpose, one that is always there doesn't.
		const all = { box: [0, 0, 512, 288], ink: [0, 0, 512, 288] };
		expect(report([plate(all, '["Ready"]'), nova()], { frozen: true }).problems).toEqual([]);
		expect(report([plate(all), nova()], { frozen: true }).problems).toEqual(under);
	});

	it('knows whether something shines through a picture', () => {
		const [w, h] = [64, 36], box: Box = [80, 72, 80, 72], picture = (alpha: (x: number, y: number) => number) => { const pixels = new Uint8Array(w * h * 4); for (let x = 10; x < 20; x++) for (let y = 9; y < 18; y++) pixels[(y * w + x) * 4 + 3] = alpha(x, y); return pixels; };
		expect(solidIn(picture(() => 255), w, h, box)).toBe(true);
		expect(solidIn(picture(() => 200), w, h, box)).toBe(false);
		expect(solidIn(picture((x) => (x % 3 ? 255 : 0)), w, h, box)).toBe(false); // letters
	});

	it('knows where they fight when the game stands at a side', () => {
		const [middle, right, left] = ['melee-4x3-no-hud', 'melee-4x3-right-no-hud', 'melee-4x3-left-no-hud'].map((id) => HUD_REFERENCES.find((ref) => ref.id === id)!.regions.find(({ name }) => name === 'game')!);
		const at = (x: number, place?: typeof middle) => report([words('name', 'Nova', [x, 100, 20, 20])], { playing: true, place }).problems;
		for (const place of [undefined, middle]) expect(at(90, place)).toEqual([expect.stringContaining('where they fight (x 81 to 431,')]);
		expect(at(90, right)).toEqual([]);
		expect(at(450, right)).toEqual([expect.stringContaining('where they fight (x 162 to 512,')]);
		expect(at(10, left)).toEqual([expect.stringContaining('where they fight (x 0 to 350,')]);
		// A 73:60 game leaves a wider column than a 4:3 one, and nobody says which it is: in both, this is beside the players.
		for (const [x, place] of [[66, middle], [134, right], [360, left]] as const) expect(at(x, place)).toEqual([]);
	});

	it('knows from the boxes alone how things stand on the grid: what is a little off, not what is far away or in line', () => {
		const at = (id: string, box: Box, more = {}) => ({ id, name: 'CustomString', called: id.toUpperCase(), kind: 'text', box, when: '[]', ...more });
		const grid = (box: Box, ...others: ReturnType<typeof at>[]) => gridCheck([at('a', box), ...others], ['a']);
		const score = at('score', [20, 40, 60, 20]);
		expect(grid([18, 16, 60, 20], score)).toEqual(['A (a) is 2 to the left of SCORE (score).']);
		expect(grid([20, 16, 90, 20], score)).toEqual([]); // the same left edge
		expect(grid([84, 43, 60, 20], score)).toEqual(['A (a) is 3 lower than SCORE (score).']);
		expect(grid([84, 43, 60, 20], at('score', [20, 40, 60, 20], { when: '["Tie"]' }))).toHaveLength(1);
		expect(gridCheck([at('a', [84, 43, 60, 20], { when: '["Go"]' }), at('score', [20, 40, 60, 20], { when: '["Tie"]' })], ['a'])).toEqual([]); // never there together
		expect(grid([300, 200, 60, 20], score)).toEqual([]);
		expect(grid([480, 280, 40, 20])).toEqual(['A (a) goes 8 past the right edge and 12 past the bottom edge.']);
		expect(grid([228, 10, 60, 20])).toEqual(['A (a) is 2 to the right of the middle of the overlay.']);
		expect(grid([13, 10, 60, 20], at('plate', [10, 7, 70, 26], { kind: 'box' }))).toEqual(['A (a) is 2 to the left of the middle of PLATE (plate).']);
		expect(grid([30, 45, 60, 20], score)).toEqual(['A (a) lies on SCORE (score).']);
		const pair = [at('one', [10, 10, 60, 20], { name: 'InGamePlayer1Percent' }), at('two', [440, 12, 60, 20], { name: 'InGamePlayer2Percent' })];
		expect(gridCheck(pair, ['two'])).toEqual(['TWO (two) is not quite the mirror of ONE (one): -2 sideways, 2 down.']);
		// Told once, and never more than a screen full.
		expect(gridCheck([at('a', [18, 16, 60, 20]), score], ['a', 'score'])).toHaveLength(1);
		expect(gridCheck(Array.from({ length: 40 }, (_, i) => at(`n${i}`, [500, i * 7, 20, 6])), Array.from({ length: 40 }, (_, i) => `n${i}`))).toHaveLength(13);
	});

	it('what is never there together isn’t compared, unless the picture is a real moment', () => {
		const both = [words('one', 'Tie', [100, 100, 40, 20], 0, '["Tie"]'), words('two', 'Go!', [100, 100, 40, 20], 0, '["Go"]')];
		expect(report(both).problems).toEqual([]);
		expect(report(both, { frozen: true }).problems).toHaveLength(1);
	});

	it('an animation in words: what moves, what only fades, and a jump', () => {
		const at = (ms: number, x: number, w: number, opacity: number): Moment => [ms, x, 10, w, 20, opacity];
		const way = (id: string, moments: Moment[]) => trimmed({ id, way: 'in', moments })!;
		const { animations } = report([], { ways: [
			way('flies', [at(0, -100, 50, 0), at(100, 50, 50, 0.7), at(200, 100, 50, 1), at(300, 100, 50, 1)]),
			way('fades', [at(0, 0, 50, 0), at(150, 0, 50, 1)]), way('too', [at(0, 90, 50, 0), at(150, 90, 50, 1)]),
			way('jumps', [at(0, 60, 50, 0.6), at(150, 100, 50, 1)]),
		] });
		expect(animations).toMatchObject([{ ids: ['flies'], does: 'moves 200, fades' }, { ids: ['fades', 'too'], does: 'fades' }, { ids: ['jumps'], does: expect.stringContaining('suddenly there') }]);
		expect(trimmed({ id: 'still', way: 'in', moments: [at(0, 0, 50, 1), at(100, 0, 50, 1)] })).toBeNull();
	});

	it('knows where the game’s own HUD is on an overlay of another shape', () => {
		const wide = HUD_REFERENCES.find((ref) => ref.aspectRatio.width / ref.aspectRatio.height > 1.7 && ref.regions.length)!;
		expect(regionsFor(wide)!.regions).toEqual(wide.regions.map((r) => ({ ...r, x: Math.round(r.x), w: Math.round(r.w) })));
		const narrow = regionsFor(wide, { width: 4, height: 3 })!;
		expect(narrow.keep).toBeCloseTo(0.75);
		expect(narrow.regions[0].w).toBe(Math.round(wide.regions[0].w / narrow.keep));
		expect(regionsFor(wide, { width: 32, height: 9 })).toBeNull();
	});

	it('a highlight is empty in every picture: that is no fault of the overlay, an empty name is', () => {
		const names: Named[] = [{ id: 'clip', name: 'PostGameHighlightVideo', layer: 0 }, { id: 'replay', name: 'HighlightReplay', layer: 0 }, { id: 'name', name: 'MatchPlayer1Tag', kind: 'text', layer: 0 }];
		const { problems } = overlayReport(names.map(({ id }, i) => ({ id, box: [10, 10 + i * 60, 80, 40], ink: null })), names);
		expect(problems).toEqual([expect.stringContaining('name (MatchPlayer1Tag) draws nothing')]);
	});

	it('a text for singles and one for doubles in the same place are never there together', () => {
		const text = (id: string, when: object[]): Named => ({ id, name: 'CustomString', kind: 'text', layer: 0, when: JSON.stringify(when) });
		const at = (id: string) => ({ id, box: [10, 10, 80, 20] as Box, ink: [12, 12, 70, 16] as Box, says: id });
		const both = [text('one', [{ 'Doubles Game': 2 }]), text('two', [{ 'Doubles Game': 1 }])];
		expect(overlayReport(both.map(({ id }) => at(id)), both).problems).toEqual([]);
		expect(overlayReport([at('one')], both, { frozen: true }).problems).toEqual([]); // in a real game only one is drawn
		expect(overlayReport(both.map(({ id }) => at(id)), both, { frozen: true }).problems).toHaveLength(1); // both there: that is a fault
	});
});
