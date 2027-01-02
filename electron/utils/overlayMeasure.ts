import { COL, ROW } from '../../frontend/src/lib/models/const';

/**
 * What measure_overlay (mcp/tools/overlayScreenshot.ts) tells an AI about an overlay: numbers instead of a look at a picture, so one that can't see
 * pictures can check its work too. The page is measured by overlayPicture.ts, this makes sentences of it. All in units of the grid (512 × 288).
 */
export type Box = [x: number, y: number, w: number, h: number];
/** An element as the page has it. `ink`: what is really seen of it, without shadows (null: nothing), `solid`: and nothing shines through it. `clip`: what its text can be seen in, `text`: how far that text goes. */
export type Drawn = { id: string; box: Box; ink: Box | null; solid?: boolean; says?: string; size?: number; clip?: Box; text?: Box };
/** Where an element is at a moment of its animation: [ms, x, y, w, h, opacity 0 to 1]. */
export type Moment = [ms: number, x: number, y: number, w: number, h: number, opacity: number];
/** One way in or out. An element that plays its animation again is there twice for a while. */
export type Way = { id: string; way: 'in' | 'out'; moments: Moment[] };
/** `when`: its conditions. Without a real moment everything is drawn at once, also what is never there together: then only the same ones are compared. */
export type Named = { id: string; name: string; kind?: string; layer: number; when?: string; color?: string; plate?: string; align?: string };
export type Region = { name: string; x: number; y: number; w: number; h: number };

/** An element as the grid has it, for gridCheck. `called`: as a person sees it in the editor. */
export type Cell = { id: string; name: string; called: string; kind?: string; box: Box; when?: string };

const round = (n: number) => Math.round(n * 10) / 10;
const whole = (box: Box) => box.map(round) as Box;
const right = ([x, , w]: Box) => x + w;
const bottom = ([, y, , h]: Box) => y + h;
const middle = ([x, , w]: Box) => x + w / 2;
/** How much of `a` lies under `b`, 0 to 1. */
const covered = (a: Box, b: Box) => {
	const w = Math.min(right(a), right(b)) - Math.max(a[0], b[0]);
	const h = Math.min(bottom(a), bottom(b)) - Math.max(a[1], b[1]);
	return w > 0 && h > 0 && a[2] && a[3] ? (w * h) / (a[2] * a[3]) : 0;
};

/** The part of a picture (4 bytes for each pixel, the last one how solid it is) in which something is seen. The dot in the corner (overlayPicture.ts) doesn't count. */
export function inkOf(pixels: Uint8Array, width: number, height: number): Box | null {
	const scale = Math.sqrt(pixels.length / 4 / (width * height)); // a screen with more pixels than points
	const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
	const dot = Math.ceil(4 * scale) + 1;
	let most = 0;
	for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > most && !((i >> 2) % w < dot && (i >> 2) / w < dot)) most = pixels[i];
	if (most < 8) return null;
	// The soft rim of a letter or a glow isn't what the eye takes for its edge.
	const enough = most / 4;
	let [left, top, last, low] = [w, h, -1, -1];
	for (let y = 0, i = 3; y < h; y++)
		for (let x = 0; x < w; x++, i += 4) {
			if (pixels[i] < enough || (x < dot && y < dot)) continue;
			if (x < left) left = x;
			if (x > last) last = x;
			if (y < top) top = y;
			low = y;
		}
	return [(left / w) * COL, (top / h) * ROW, ((last + 1 - left) / w) * COL, ((low + 1 - top) / h) * ROW];
}

/** Nothing shines through what is seen in such a picture: a plate or a photo (its round corners don't count), no letters. */
export function solidIn(pixels: Uint8Array, width: number, height: number, [x, y, w, h]: Box): boolean {
	const scale = Math.sqrt(pixels.length / 4 / (width * height)), across = Math.round(width * scale);
	const [left, last, top, low] = [(x / COL) * width, ((x + w) / COL) * width, (y / ROW) * height, ((y + h) / ROW) * height].map((n) => Math.round(n * scale));
	let solid = 0;
	for (let row = top; row < low; row++) for (let i = row * across + left; i < row * across + last; i++) if (pixels[i * 4 + 3] > 250) solid++;
	return solid > 0.97 * (last - left) * (low - top);
}

const sameAs = (a: Moment, b: Moment) => a.every((v, i) => !i || Math.abs(v - b[i]) < (i === 5 ? 0.01 : 0.2));
/** Only the part of a way in or out in which something changes. null: nothing does. */
export function trimmed({ id, way, moments }: Way): Way | null {
	const first = moments.findIndex((m) => !sameAs(m, moments[0]));
	if (first < 0) return null;
	// The last picture is the one before it was gone: where it was heading then.
	if (way === 'out' && moments.length > 1) {
		const [before, end] = moments.slice(-2);
		moments = [...moments, end.map((v, i) => (i === 5 ? Math.min(1, Math.max(0, 2 * v - before[i])) : 2 * v - before[i])) as Moment];
	}
	const last = moments.length - 1 - [...moments].reverse().findIndex((m) => !sameAs(m, moments[moments.length - 1]));
	const part = moments.slice(first - 1, way === 'in' ? last + 2 : undefined);
	return { id, way, moments: part.map(([ms, ...rest]) => [ms - part[0][0], ...rest] as Moment) };
}

/** Texts that stand beside each other on one line, from left to right: a timer, a name and its score. */
type Seen = Drawn & Named & { ink: Box };
function rowsOf(texts: Seen[], together: (a: Named, b: Named) => boolean) {
	const rows: Seen[][] = [];
	for (const item of [...texts].sort((a, b) => a.ink[0] - b.ink[0])) {
		const row = rows.find((r) => {
			const last = r[r.length - 1].ink;
			const same = Math.min(bottom(last), bottom(item.ink)) - Math.max(last[1], item.ink[1]);
			return together(r[0], item) && same > Math.min(last[3], item.ink[3]) / 2 && item.ink[0] - right(last) < Math.max(last[3], item.ink[3]) * 1.5;
		});
		if (row) row.push(item);
		else rows.push([item]);
	}
	return rows.filter((r) => r.length > 1);
}

/** Player 1's elements with their counterpart of Player 2: the same kind of element, counted from the outside in. */
function pairsOf<T extends { name: string; box: Box }>(items: T[]) {
	const of = (n: number) => {
		const all = new Map<string, T[]>();
		for (const i of items.filter((i) => i.name.includes(`Player${n}`))) all.set(i.name.replace(`Player${n}`, 'Player'), [...(all.get(i.name.replace(`Player${n}`, 'Player')) ?? []), i]);
		return all;
	};
	const [one, two] = [of(1), of(2)];
	return [...one].flatMap(([name, left]) => {
		const other = two.get(name) ?? [];
		if (other.length !== left.length) return [];
		const [a, b] = [[...left].sort((x, y) => x.box[0] - y.box[0]), [...other].sort((x, y) => right(y.box) - right(x.box))];
		return a.map((item, i) => [item, b[i]] as const);
	});
}

/** What stands under each other: rows (a rank and its rating are one), from top to bottom. */
function columnsOf(items: Seen[]) {
	const box = (row: Seen[]): Box => { const [x, y] = [Math.min(...row.map((i) => i.box[0])), Math.min(...row.map((i) => i.box[1]))]; return [x, y, Math.max(...row.map((i) => right(i.box))) - x, Math.max(...row.map((i) => bottom(i.box))) - y]; };
	const shared = (a: Box, b: Box, from: 0 | 1) => (Math.min(a[from] + a[from + 2], b[from] + b[from + 2]) - Math.max(a[from], b[from])) / Math.min(a[from + 2], b[from + 2]);
	const rows: Seen[][] = [];
	for (const i of [...items].sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0])) {
		const row = rows.find((r) => { const b = box(r); return shared(b, i.box, 1) > 0.5 && Math.max(i.box[0] - right(b), b[0] - right(i.box)) < Math.max(b[3], i.box[3]) / 2; });
		if (row) row.push(i);
		else rows.push([i]);
	}
	const columns: Seen[][][] = [];
	for (const row of rows) {
		const under = columns.find((c) => { const [last, now] = [box(c[c.length - 1]), box(row)]; return shared(last, now, 0) > 0.6 && Math.abs(now[1] - bottom(last)) < NEAR; });
		if (under) under.push(row);
		else columns.push([row]);
	}
	return columns.filter((c) => c.length > 2).map((c) => c.map((row) => ({ row, box: box(row) })));
}

/** What a person would see at once in the picture. `NEAR`: this close to even it was meant to be even. */
const NEAR = 12;
const MOST = 25;
/** Where they fight: a HUD stands around it, along the edges. As wide as a 73:60 game: beside one is more room than beside a 4:3 one. */
const FIGHT = { y: 56, w: 350, h: 144 };
/** Where the game is when nobody says it: in the middle of the stream. */
const MIDDLE = { x: 64, w: 384 };
const WHOLE: Box = [0, 0, COL, ROW];
/** The colors of the texts, each with who has it. */
const colorsOf = (items: Named[]) => {
	const all = new Map<string, string[]>();
	for (const i of items) if (i.kind === 'text' && i.color) all.set(i.color, [...(all.get(i.color) ?? []), i.id]);
	return [...all].map(([color, ids]) => ({ color, ids }));
};
/** They play a clip or a highlight once there is one: a picture for an AI has none, so an empty one says nothing about the overlay. */
const PLAYS_LATER = /^(PostGameHighlightVideo|HighlightReplay)$/;
/** Smaller than this (19 pixels on a 1080p stream) nobody can read it. */
const READABLE = 5;
function problemsOf(items: (Drawn & Named)[], frozen: boolean, together: (a: Named, b: Named) => boolean, game: Region[], playing: boolean, { x, w } = MIDDLE): string[] {
	const problems: string[] = [];
	const called = (i: Drawn & Named) => `${i.id} (${i.name}${i.says ? ` "${i.says}"` : ''})`;
	for (const i of items) {
		const out = [
			['left', -i.box[0]], ['top', -i.box[1]], ['right', right(i.box) - COL], ['bottom', bottom(i.box) - ROW],
		].filter(([, by]) => (by as number) > 0.5).map(([side, by]) => `${round(by as number)} past the ${side} edge`);
		if (out.length) problems.push(`${called(i)} goes ${out.join(' and ')} of the picture.`);
		if (!i.ink) {
			if (!PLAYS_LATER.test(i.name)) problems.push(`${called(i)} draws nothing${frozen ? ' at this moment' : ''}: an empty value, a missing file, or fully see-through.`);
			continue;
		}
		if (i.text && i.clip) {
			const cut = [
				['left', i.clip[0] - i.text[0], i.ink[0] - i.clip[0]], ['right', right(i.text) - right(i.clip), right(i.clip) - right(i.ink)],
			].filter(([, over, gap]) => (over as number) > 1 && (gap as number) < 1).map(([side, over]) => `${round(over as number)} on the ${side}`);
			if (cut.length) problems.push(`${called(i)} is cut off: ${cut.join(' and ')}. Give it a wider box.`);
		}
	}
	// What covers the whole picture for a while, a versus screen, is meant to hide things.
	const always = ({ when }: Named) => !when || when === '[]';
	for (const top of items.filter((i) => i.solid)) {
		const under = items.filter((i) => i.ink && i.layer > top.layer && covered(i.ink, top.ink!) > 0.97 && (always(top) || i.when === top.when || (frozen && covered(WHOLE, top.ink!) <= 0.6)));
		if (under.length) problems.push(`${under.map(called).join(', ')}: wholly under ${called(top)}, which isn't see-through, so nobody sees ${under.length > 1 ? 'them' : 'it'}. Take one of them away, or change the order of their layers (0 is on top).`);
	}
	// Without a real moment everything is drawn at once: only what is always there counts then.
	const there = (items.filter((i) => i.ink && (frozen || always(i))) as Seen[]);
	// A picture over everything (a versus screen) is meant to hide the game: nothing of it is in the way then.
	const covers = there.some((i) => covered(WHOLE, i.box) > 0.6);
	if (!covers) for (const { name, x, y, w, h } of game) {
		const on = there.filter((i) => covered([x, y, w, h], i.ink) > 0.1 || covered(i.ink, [x, y, w, h]) > 0.25);
		if (on.length) problems.push(`On the game's own ${name}: ${on.map(called).join(', ')}. Two on top of each other can't be read: move it away. Is the overlay meant to replace the game's HUD? Then leave the game's out of the picture (background "melee-4x3-no-hud") and tell the person to switch it off.`);
	}
	// The same place for both shapes of the game: at a side stays at the side.
	const fight: Box = [Math.round((x / (COL - w)) * (COL - FIGHT.w)), FIGHT.y, FIGHT.w, FIGHT.h];
	if (playing && !covers) for (const i of there) if (covered(i.ink, fight) > 0.3) problems.push(`${called(i)} lies where they fight (x ${fight[0]} to ${right(fight)}, y ${fight[1]} to ${bottom(fight)}) and hides the players: move it to an edge.${x === MIDDLE.x ? ' Or stands the game at a side on their stream? Then take the background "melee-4x3-right-no-hud" or "melee-4x3-left-no-hud".' : ''}`);
	const middleOf = (n: number[]) => [...n].sort((a, b) => a - b)[Math.floor(n.length / 2)];
	for (const column of columnsOf(there)) {
		const names = column.map(({ row }) => row.map((i) => i.id).join(' + '));
		const edges = [column.map((r) => r.box[0]), column.map((r) => right(r.box))].map((all) => { const usual = middleOf(all), by = all.map((n) => Math.abs(n - usual)); return { all, off: by.some((n) => n > 0.5 && n <= NEAR), column: by.every((n) => n <= 2 * NEAR) }; });
		if (edges.every((e) => e.column) && edges.some((e) => e.off)) problems.push(`Under each other but not in line: ${names.join(', ')}. Left edges ${edges[0].all.map(round).join(', ')}, right edges ${edges[1].all.map(round).join(', ')}. Give every row the same x and the same width.`);
		const texts = column.flatMap(({ row }) => (row.length === 1 && row[0].kind === 'text' && row[0].align ? row : []));
		if (new Set(texts.map((i) => i.align)).size > 1) problems.push(`Texts under each other that stand differently in their box: ${texts.map((i) => `${called(i)} ${i.align}`).join(', ')}. Give them the same class.alignment.`);
	}
	for (const n of [1, 2]) {
		// On a box of its own color a text needs another one.
		const colors = colorsOf(there.filter((i) => i.name.includes(`Player${n}`) && !there.some((box) => box.kind === 'box' && covered(i.ink, box.box) > 0.7)));
		// The odd one out: the others share a color.
		if (colors.some(({ ids }) => ids.length > 1) && colors.length > 1) problems.push(`Player ${n}'s texts have ${colors.length} colors: ${colors.map(({ color, ids }) => `${color} (${ids.join(', ')})`).join('; ')}. One for all of them, and one for the other player's.`);
	}
	for (const i of there) if (i.size && i.size < READABLE) problems.push(`${called(i)} is too small to read on a stream: ${round(i.size)}, at least ${READABLE}.`);
	const texts = items.filter((i) => i.kind === 'text' && i.ink) as Seen[];
	texts.forEach((a, n) => {
		for (const b of texts.slice(n + 1).filter((b) => together(a, b))) {
			const share = Math.max(covered(a.ink, b.ink), covered(b.ink, a.ink));
			// The same words in the same place are one text to the eye: its shadow, or one that takes over from the other.
			if (share > 0.2 && !(share > 0.95 && a.says === b.says)) problems.push(`${called(a)} and ${called(b)} lie on top of each other (${Math.round(share * 100)} %).`);
		}
	});
	for (const [a, b] of pairsOf(items)) {
		const off = [
			['sideways', b.box[0] + b.box[2] - (COL - a.box[0])], ['down', b.box[1] - a.box[1]], ['in width', b.box[2] - a.box[2]], ['in height', b.box[3] - a.box[3]],
		].filter(([, by]) => Math.abs(by as number) > 0.5);
		if (off.length && off.every(([, by]) => Math.abs(by as number) <= NEAR)) problems.push(`${called(b)} isn't quite the mirror of ${called(a)}: off by ${off.map(([way, by]) => `${round(by as number)} ${way}`).join(', ')}.`);
		else if (middle(a.box) < COL / 2 && middle(b.box) > COL / 2 && Math.abs(b.box[1] - a.box[1]) > NEAR) problems.push(`${called(a)} and ${called(b)} stand on two sides but not at the same height: ${round(a.box[1])} and ${round(b.box[1])}.`);
	}
	return problems.length > MOST ? [...problems.slice(0, MOST), `And ${problems.length - MOST} more.`] : problems;
}

/** So many lines in one answer: a list of sixteen names would fill it. */
const LINES = 12;
/**
 * Where elements stand, from their boxes alone, so without drawing anything: an AI hears it in the answer to every add, move and update, and need not
 * measure for it. Facts, no faults ("Nova is 2 to the left of Score"): the person may want it so. Only what is a little off counts, as meant to be even.
 */
export function gridCheck(cells: Cell[], ids: string[]): string[] {
	const lines = new Set<string>();
	const called = (c: Cell) => `${c.called} (${c.id})`;
	const pairs = pairsOf(cells);
	/** The smallest way that two are apart; null = one of their edges or their middles are in line, or they have nothing to do with each other. */
	const apart = (a: Box, b: Box, from: 0 | 1) => {
		const by = [a[from] - b[from], a[from] + a[from + 2] - b[from] - b[from + 2], a[from] + a[from + 2] / 2 - b[from] - b[from + 2] / 2].sort((x, y) => Math.abs(x) - Math.abs(y))[0];
		return Math.abs(by) < 0.5 || Math.abs(by) > NEAR ? null : by;
	};
	const shared = (a: Box, b: Box, from: 0 | 1) => (Math.min(a[from] + a[from + 2], b[from] + b[from + 2]) - Math.max(a[from], b[from])) / Math.min(a[from + 2], b[from + 2]);
	const gap = (a: Box, b: Box, from: 0 | 1) => Math.max(a[from] - b[from] - b[from + 2], b[from] - a[from] - a[from + 2]);
	const side = (by: number, [less, more]: [string, string]) => `${round(Math.abs(by))} ${by < 0 ? less : more}`;
	for (const a of cells.filter((c) => ids.includes(c.id))) {
		const out = [['left', -a.box[0]], ['top', -a.box[1]], ['right', right(a.box) - COL], ['bottom', bottom(a.box) - ROW]].filter(([, by]) => (by as number) > 0);
		if (out.length) lines.add(`${called(a)} goes ${out.map(([edge, by]) => `${by} past the ${edge} edge`).join(' and ')}.`);
		const off = middle(a.box) - COL / 2;
		if (Math.abs(off) >= 0.5 && Math.abs(off) <= NEAR / 3) lines.add(`${called(a)} is ${side(off, ['to the left', 'to the right'])} of the middle of the overlay.`);
		const mirrored = pairs.find((pair) => pair.some((c) => c.id === a.id));
		if (mirrored) {
			const [one, two] = mirrored;
			const by = [['sideways', right(two.box) - (COL - one.box[0])], ['down', two.box[1] - one.box[1]], ['in width', two.box[2] - one.box[2]], ['in height', two.box[3] - one.box[3]]].filter(([, n]) => n) as [string, number][];
			if (by.length && by.every(([, n]) => Math.abs(n) <= NEAR)) lines.add(`${called(two)} is not quite the mirror of ${called(one)}: ${by.map(([way, n]) => `${round(n)} ${way}`).join(', ')}.`);
		}
		for (const b of cells) {
			if (b.id === a.id || mirrored?.some((c) => c.id === b.id) || (a.when !== b.when && a.when !== '[]' && b.when !== '[]')) continue;
			if (ids.includes(b.id) && cells.indexOf(b) < cells.indexOf(a)) continue; // said from its side
			const on = covered(a.box, b.box);
			if (on === 1 || covered(b.box, a.box) === 1) {
				const [inside, plate] = on === 1 ? [a, b] : [b, a];
				if (plate.kind === 'text') continue;
				const by = ([0, 1] as const).map((from) => inside.box[from] + inside.box[from + 2] / 2 - plate.box[from] - plate.box[from + 2] / 2).map((n) => (Math.abs(n) >= 0.5 && Math.abs(n) <= NEAR / 3 ? n : 0));
				const ways = [by[0] && side(by[0], ['to the left', 'to the right']), by[1] && side(by[1], ['above', 'below'])].filter(Boolean);
				if (ways.length) lines.add(`${called(inside)} is ${ways.join(' and ')} of the middle of ${called(plate)}.`.replace(/(above|below) of/, '$1'));
			} else if (on > 0.2 && a.kind === 'text' && b.kind === 'text') lines.add(`${called(a)} lies on ${called(b)}.`);
			else if (!on && shared(a.box, b.box, 0) > 0.6 && gap(a.box, b.box, 1) < NEAR) {
				const by = apart(a.box, b.box, 0);
				if (by) lines.add(`${called(a)} is ${side(by, ['to the left', 'to the right'])} of ${called(b)}.`);
			} else if (!on && shared(a.box, b.box, 1) > 0.5 && gap(a.box, b.box, 0) < NEAR) {
				const by = apart(a.box, b.box, 1);
				if (by) lines.add(`${called(a)} is ${side(by, ['higher', 'lower'])} than ${called(b)}.`);
			}
		}
	}
	const all = [...lines];
	return all.length > LINES ? [...all.slice(0, LINES), `And ${all.length - LINES} more.`] : all;
}

/** Overlay, scene and state in numbers and sentences. `game`: where the game's own HUD is (hudReferences.ts, for this overlay's shape), `place`: where the game itself stands. */
export function overlayReport(drawn: Drawn[], names: Named[], { frozen = false, game = [] as Region[], ways = undefined as Way[] | undefined, playing = false, place = undefined as Region | undefined } = {}) {
	const at = new Map(drawn.map((d) => [d.id, d]));
	const items = names.flatMap((n) => (at.has(n.id) ? [{ ...at.get(n.id)!, ...n }] : []));
	const seen = items.filter((i) => i.ink) as Seen[];
	const together = (a: Named, b: Named) => frozen || a.when === b.when;
	return {
		elements: items.map((i) => ({
			id: i.id, name: i.name, layer: i.layer, box: whole(i.box), drawn: i.ink && whole(i.ink),
			...(i.says && { says: i.says }), ...(i.size && { textSize: round(i.size) }),
		})),
		...(names.length > items.length && { hidden: names.filter((n) => !at.has(n.id)).map((n) => `${n.id} (${n.name})`) }),
		rows: rowsOf(seen.filter((i) => i.kind === 'text'), together).map((row) => {
			const all: Box = [row[0].ink[0], Math.min(...row.map((r) => r.ink[1])), right(row[row.length - 1].ink) - row[0].ink[0], 0];
			const off = round(middle(all) - COL / 2);
			return {
				ids: row.map((r) => r.id), says: row.map((r) => r.says ?? '').join(' '),
				gaps: row.slice(1).map((r, n) => round(r.ink[0] - right(row[n].ink))), bottoms: row.map((r) => round(bottom(r.ink))),
				...(Math.abs(off) <= NEAR && { fromTheMiddle: off }),
			};
		}),
		...(game.length && {
			game: game.map(({ name, x, y, w, h }) => ({
				name, box: whole([x, y, w, h]),
				under: seen.flatMap((i) => { const share = covered([x, y, w, h], i.ink); return share > 0.05 ? [`${i.id} (${i.name}): ${Math.round(share * 100)} %`] : []; }),
			})),
		}),
		problems: problemsOf(items, frozen, together, game, playing, place),
		...(ways && { animations: waysReport(ways) }),
	};
}

/** What happens in a sentence, and five moments of it if something moves. Many elements that only fade alike are one line. */
function waysReport(ways: Way[]) {
	const lines: { ids: string[]; way: string; ms: number; does: string; moments?: number[][] }[] = [];
	for (const { id, way, moments } of ways) {
		const [first, last] = [moments[0], moments[moments.length - 1]];
		const [away, home] = way === 'in' ? [first, last] : [last, first];
		// It grows out of its middle or an edge: whatever stays where it is, it doesn't move.
		const moved = Math.min(...[0, 0.5, 1].flatMap((i) => [0, 0.5, 1].map((j) => Math.hypot(away[1] + away[3] * i - home[1] - home[3] * i, away[2] + away[4] * j - home[2] - home[4] * j))));
		const sized = Math.abs(away[3] - home[3]) > 1 || Math.abs(away[4] - home[4]) > 1;
		const outside = away[1] + away[3] <= 0.5 || away[1] >= COL - 0.5 || away[2] + away[4] <= 0.5 || away[2] >= ROW - 0.5;
		const does = [
			moved > 2 && `moves ${round(moved)}`,
			sized && `its size goes ${way === 'in' ? 'from' : 'to'} ${round(away[3])} × ${round(away[4])}`,
			Math.abs(away[5] - home[5]) > 0.05 && 'fades',
		].filter(Boolean).join(', ') || 'nothing that is seen';
		const sudden = outside || away[5] < 0.15 || away[3] < 1 || away[4] < 1 ? '' : `. It is suddenly ${way === 'in' ? 'there' : 'gone'}: still in the picture and ${Math.round(away[5] * 100)} % visible at that end`;
		const ms = Math.round(last[0]);
		const same = moved > 2 || sized ? undefined : lines.find((l) => !l.moments && l.way === way && l.does === does + sudden && Math.abs(l.ms - ms) < 40);
		if (same) same.ids.push(id);
		else lines.push({
			ids: [id], way, ms, does: does + sudden,
			...((moved > 2 || sized) && { moments: [0, 0.25, 0.5, 0.75, 1].map((part) => moments[Math.round(part * (moments.length - 1))]).map((m) => [Math.round(m[0]), ...m.slice(1, 5).map(round), Math.round(m[5] * 100) / 100]) }),
		});
	}
	return lines;
}
