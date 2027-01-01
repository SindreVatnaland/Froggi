import type { LiveStatsScene } from '../models/enum';
import type { Overlay, Scene } from '../models/types/overlay';
import { newId } from './helper';
import { ontoNewest } from './sceneMerge';

// An editor sends whole scenes, and an AI changes them at the same time. So each goes with the version it began with (Froggi then does only what
// the person did), and a version that comes in before Froggi got to it is shown with it: what was dragged doesn't jump back.

type Sent = { id: string; overlayId: string; live: LiveStatsScene; place: string; had: Scene; mine: Scene; at: number };
/** No answer is later than this, also with many steps of an AI before it. */
const WAITS = 10_000;
let all: Record<string, Overlay> = {};
let known: Record<string, Scene> = {};
let sent: Sent[] = [];
const placeOf = (overlayId: string, live: LiveStatsScene) => `${overlayId} ${live}`;

/** What came from Froggi with the changes of this page that it hasn't got to yet. */
const withSent = (place: string, scene: Scene) => sent.filter((one) => one.place === place && Date.now() - one.at < WAITS).reduce((now, { had, mine }) => ontoNewest(had, mine, now), scene);

/** All overlays anew. Returns what to show. */
export function heardAll(overlays: Record<string, Overlay>): Record<string, Overlay> {
	known = {};
	all = { ...overlays };
	for (const { overlayId: id, live } of sent) if (all[id]?.[live]) all[id] = { ...all[id], [live]: withSent(placeOf(id, live), overlays[id][live]) };
	return all;
}

/** A scene as Froggi has it now; `answers` = the change of this page that it got to. Returns what to show: with those it hasn't got to yet. */
export function heard(overlayId: string, live: LiveStatsScene, scene: Scene, answers?: string): Scene {
	const place = placeOf(overlayId, live), until = sent.findIndex(({ id }) => id === answers);
	sent = sent.filter((one, i) => i > until || one.place !== place);
	return (known[place] = withSent(place, scene));
}

/** The person's version goes out. What goes with it: the one it began with, and its number. */
export function sending(overlayId: string, live: LiveStatsScene, mine: Scene): [had?: Scene, sent?: string] {
	const place = placeOf(overlayId, live), had = known[place] ?? all[overlayId]?.[live], id = newId();
	known[place] = mine;
	if (!had) return [];
	sent = [...sent.filter(({ at }) => Date.now() - at < WAITS), { id, overlayId, live, place, had, mine, at: Date.now() }];
	return [had, id];
}
