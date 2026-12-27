import { COL, ROW } from '../../frontend/src/lib/models/const';

/**
 * What measure_overlay (mcp/tools/overlayScreenshot.ts) tells an AI about an overlay: numbers instead of a look at a picture, so one that can't see
 * pictures can check its work too. The page is measured by overlayPicture.ts, this makes sentences of it. All in units of the grid (512 × 288).
 */
export type Box = [x: number, y: number, w: number, h: number];
/** An element as the page has it. `ink`: what is really seen of it, without shadows (null: nothing). `clip`: what its text can be seen in, `text`: how far that text goes. */
export type Drawn = { id: string; box: Box; ink: Box | null; says?: string; size?: number; clip?: Box; text?: Box };
/** Where an element is at a moment of its animation: [ms, x, y, w, h, opacity 0 to 1]. */
export type Moment = [ms: number, x: number, y: number, w: number, h: number, opacity: number];
/** One way in or out. An element that plays its animation again is there twice for a while. */
export type Way = { id: string; way: 'in' | 'out'; moments: Moment[] };
/** `when`: its conditions. Without a real moment everything is drawn at once, also what is never there together: then only the same ones are compared. */
export type Named = { id: string; name: string; kind?: string; layer: number; when?: string };
export type Region = { name: string; x: number; y: number; w: number; h: number };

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
function pairsOf(items: (Drawn & Named)[]) {
	const of = (n: number) => {
		const all = new Map<string, (Drawn & Named)[]>();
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

/** What a person would see at once in the picture. `NEAR`: this close to even it was meant to be even. */
const NEAR = 12;
const MOST = 25;
function problemsOf(items: (Drawn & Named)[], frozen: boolean, together: (a: Named, b: Named) => boolean): string[] {
	const problems: string[] = [];
	const called = (i: Drawn & Named) => `${i.id} (${i.name}${i.says ? ` "${i.says}"` : ''})`;
	for (const i of items) {
		const out = [
			['left', -i.box[0]], ['top', -i.box[1]], ['right', right(i.box) - COL], ['bottom', bottom(i.box) - ROW],
		].filter(([, by]) => (by as number) > 0.5).map(([side, by]) => `${round(by as number)} past the ${side} edge`);
		if (out.length) problems.push(`${called(i)} goes ${out.join(' and ')} of the picture.`);
		if (!i.ink) {
			problems.push(`${called(i)} draws nothing${frozen ? ' at this moment' : ''}: an empty value, a missing file, or fully see-through.`);
			continue;
		}
		if (i.text && i.clip) {
			const cut = [
				['left', i.clip[0] - i.text[0], i.ink[0] - i.clip[0]], ['right', right(i.text) - right(i.clip), right(i.clip) - right(i.ink)],
			].filter(([, over, gap]) => (over as number) > 1 && (gap as number) < 1).map(([side, over]) => `${round(over as number)} on the ${side}`);
			if (cut.length) problems.push(`${called(i)} is cut off: ${cut.join(' and ')}. Give it a wider box.`);
		}
	}
	const texts = items.filter((i) => i.kind === 'text' && i.ink) as Seen[];
	texts.forEach((a, n) => {
		for (const b of texts.slice(n + 1).filter((b) => together(a, b))) {
			const share = Math.max(covered(a.ink, b.ink), covered(b.ink, a.ink));
			if (share > 0.1) problems.push(`${called(a)} and ${called(b)} lie on top of each other (${Math.round(share * 100)} %).`);
		}
	});
	for (const [a, b] of pairsOf(items)) {
		const off = [
			['sideways', b.box[0] + b.box[2] - (COL - a.box[0])], ['down', b.box[1] - a.box[1]], ['in width', b.box[2] - a.box[2]], ['in height', b.box[3] - a.box[3]],
		].filter(([, by]) => Math.abs(by as number) > 0.5);
		if (off.length && off.every(([, by]) => Math.abs(by as number) <= NEAR)) problems.push(`${called(b)} isn't quite the mirror of ${called(a)}: off by ${off.map(([way, by]) => `${round(by as number)} ${way}`).join(', ')}.`);
	}
	return problems.length > MOST ? [...problems.slice(0, MOST), `And ${problems.length - MOST} more.`] : problems;
}

/** Overlay, scene and state in numbers and sentences. `game`: where the game's own HUD is (hudReferences.ts, for this overlay's shape). */
export function overlayReport(drawn: Drawn[], names: Named[], { frozen = false, game = [] as Region[], ways = undefined as Way[] | undefined } = {}) {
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
		problems: problemsOf(items, frozen, together),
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
