import { createHash } from 'crypto';
import path from 'path';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { ANOTHER_APP, type Asker } from '../mcpTokens';
import { LiveStatsScene } from '../../../../frontend/src/lib/models/enum';
import type { Overlay } from '../../../../frontend/src/lib/models/types/overlay';
import { joinLayers } from '../../../utils/overlayHandler';
import { HUD_REFERENCES, regionsFor } from '../../../../frontend/src/lib/content/hudReferences';
import { CustomElement } from '../../../../frontend/src/lib/models/constants/customElement';
import { getElementKind } from '../../../../frontend/src/lib/utils/elementKind';
import { shownScene } from '../../../../frontend/src/lib/utils/overlayAssets';
import { measureOverlay, overlayPicture } from '../../../utils/overlayPicture';
import { overlayReport } from '../../../utils/overlayMeasure';
import { forReport } from '../reportPictures';
import { previewStateFromReplay, storePreviewState } from '../../../utils/previewStates';

const STATS_SCENES = Object.values(LiveStatsScene) as [string, ...string[]];

/** Which scene, and at which moment: the same for the picture and for the numbers. */
const WHAT = {
	overlayId: z.string(),
	statsScene: z.enum(STATS_SCENES).optional(),
	background: z.string().optional().describe('HUD reference id (get_game_hud_reference), with the game where it stands on their stream: "melee-4x3-no-hud" = in the middle, "melee-4x3-right-no-hud" and "melee-4x3-left-no-hud" = at a side'),
	layers: z.array(z.number().int().min(0)).min(1).optional().describe('Only these layers of the scene, e.g. [0]: a clear look at one thing. Leave it out for all'),
	replay: z.union([z.literal('latest'), z.number().int().min(0).max(9)]).optional(),
	atSeconds: z.number().min(-2).optional().describe('Seconds after GO (default 30 in inGame, the end of the game in every other scene; -1 = READY, for what shows before the game; clamped to the game)'),
};
type What = { overlayId: string; layers?: number[]; statsScene?: string; background?: string; replay?: 'latest' | number; atSeconds?: number };
const refuse = (text: string) => ({ isError: true as const, content: [{ type: 'text' as const, text }] });

async function find({ overlayId, statsScene, background, layers, replay, atSeconds }: What) {
	const overlay = await mcpContext.overlayStore!.getOverlayById(overlayId);
	if (!overlay) return refuse(`No overlay with id "${overlayId}"`);
	const reference = HUD_REFERENCES.find((r) => r.id === background);
	if (background && !reference) return refuse(`Unknown background "${background}" — use one of ${HUD_REFERENCES.map((r) => r.id).join(', ')}.`);

	const asked = (statsScene as LiveStatsScene | undefined) ?? LiveStatsScene.InGame;
	const shown = shownScene(overlay, asked); // as on stream
	const scene = shown ?? asked;
	// Live numbers stay on stream after a game: every other scene is seen with the finished one.
	const at = atSeconds ?? (scene === LiveStatsScene.InGame ? 30 : Infinity);

	let stateId = '';
	let note = 'placeholder data';
	if (replay !== undefined) {
		const files = (await mcpContext.statsDisplay?.latestReplayFiles()) ?? [];
		const file = files[replay === 'latest' ? 0 : replay];
		if (!file) return refuse('No replay found at that index — is the Slippi replay folder set in Slippi Launcher?');
		const state = previewStateFromReplay(file, at);
		if (!state) return refuse(`Could not read ${path.basename(file)}`);
		stateId = storePreviewState(state);
		const who = state.currentPlayers.map((p) => p.displayName || p.connectCode || `Port ${p.port}`).join(' vs ');
		note = `replay ${path.basename(file)} (${who}${state.gameSettings.isTeams ? ', doubles' : ''}) at ${at === Infinity ? 'its end' : `${at}s`}`;
	}

	if (!shown) note += `; ${asked} is off and nothing shows on stream then, this is what is in it`;
	else if (scene !== asked) note += `; ${asked} is off, so Froggi shows ${scene}`;
	const params = new URLSearchParams({ scene });
	const wrong = layers?.find((layer) => !overlay[scene]?.layers[layer]);
	if (wrong !== undefined) return refuse(`No layer at index ${wrong} in "${scene}": get_overlay lists them.`);
	if (layers) {
		params.set('layers', layers.map((layer) => overlay[scene].layers[layer].id).join());
		note += `; only layer ${layers.join(', ')}`;
	}
	if (stateId) params.set('state', stateId);
	// READY (-1 s) and what comes before it may cover everything: a versus screen.
	return { overlay, scene, note, layers, reference, params, frozen: !!stateId, playing: !!reference && scene === LiveStatsScene.InGame && (!stateId || at >= 0) };
}

/** In numbers and sentences: utils/overlayMeasure.ts. */
async function measure({ overlay, scene, layers, reference, params, frozen, playing }: Exclude<Awaited<ReturnType<typeof find>>, { content: unknown }>, animations?: boolean) {
	const names = (overlay[scene]?.layers ?? []).flatMap((l, layer) => (layers && !layers.includes(layer) ? [] : l.items).map((i) => ({ id: i.id, name: CustomElement[i.elementId] ?? String(i.elementId), kind: getElementKind(i.elementId), layer, when: JSON.stringify(i.data?.visibility?.selectedOptions ?? []), color: i.data?.css?.color?.slice(0, 7).toLowerCase(), align: i.data?.class?.alignment })));
	const { drawn, ways } = await measureOverlay(`${overlay.id}/preview?${params}`, overlay.aspectRatio, animations);
	const places = reference && regionsFor(reference, overlay.aspectRatio), hud = !reference?.noHud && places ? places.regions.filter((r) => r.outsideCrop !== 'fully') : [];
	// An overlay in the shape of the game has nothing beside it: then its edges are as free as ever.
	return overlayReport(drawn, names, { frozen, game: hud, ways, playing, place: places && places.keep > 0.99 ? places.regions.find(({ name }) => name === 'game') : undefined });
}

/**
 * What was checked of a scene since the person last wrote. A weak model measured the same thing thirty times in a row (user, 2026-12-29): the same again is
 * answered from here, and after ENOUGH changed versions it hears what is left and that it is done. A new request begins again; of another app we only see the clock.
 */
type Checks = { askedAt: number; at: number; versions: Set<string>; answers: Map<string, ReturnType<typeof overlayReport>> };
const checks = new Map<string, Checks>();
const ENOUGH = 3;
const FORGET_MS = 10 * 60_000;
function checksOf({ overlay, scene }: { overlay: Overlay; scene: LiveStatsScene }, { askedAt }: Asker) {
	const key = `${overlay.id} ${scene}`, now = Date.now(), last = checks.get(key);
	const mine = last && last.askedAt === askedAt && now - last.at < FORGET_MS ? last : { askedAt, at: now, versions: new Set<string>(), answers: new Map() };
	if (askedAt !== ANOTHER_APP.askedAt) mine.at = now; // of another app nobody knows when its person asks again: it begins anew after a while
	checks.delete(key);
	checks.set(key, mine);
	if (checks.size > 50) checks.delete([...checks.keys()][0]);
	return { ...mine, version: createHash('sha1').update(JSON.stringify([overlay.aspectRatio, overlay[scene]])).digest('hex') };
}
const done = (problems: string[], times: number) => problems.length
	? `You have checked ${times} versions of this, that is enough. What is left stands in the list: tell the person in one plain sentence, and finish. The work is done.`
	: 'Nothing is left to put right. The work is done: answer the person.';

/** Said with every picture: ChatGPT called a HUD done whose timer lay on the game's own (user, 2026-12-28). What the person asked for is no fault (2026-12-29). */
const verdict = (all: string[], times: number) => {
	const problems = all.filter((p) => !p.includes('draws nothing at this moment')); // a name in singles that only doubles have
	if (!problems.length) return '\n\nNothing is off by the numbers. Look at it once as a viewer: in line, alike on both sides, nothing twice, easy to read? Then it is done.';
	return `\n\nMeasured by Froggi, in this picture:\n- ${problems.join('\n- ')}\n${times >= ENOUGH ? done(problems, times) : 'Put these right in one go and look again. Leave what the person asked for as they want it (a picture over the whole game, for example): that is no mistake, so don\'t call it one.'}`;
};

/** Trying out places leaves layers behind that need not be apart: said once it looks at its work. */
const spareLayers = ({ overlay, scene }: { overlay: Overlay; scene: LiveStatsScene }) => {
	const joined = structuredClone(overlay[scene]), now = joined.layers.length;
	joinLayers(joined);
	return overlay.isDemo || joined.layers.length >= now ? '' : `\n\n${now} layers where ${joined.layers.length} are enough: tidy_overlay_layers joins them, the picture stays the same.`;
};

export function registerOverlayScreenshotTools(server: McpServer, asker: Asker = ANOTHER_APP) {
	server.registerTool(
		'capture_overlay_screenshot',
		{
			description:
				'Take a screenshot of an overlay so YOU can see it (returns a PNG image) — use it to check your work after building or changing an overlay, and to compare against a HUD reference. Pick the scene with statsScene (default inGame) and the game state: replay = "latest" or 0–9 (0 = newest of the 10 latest replays in the user\'s Slippi folder) shown at atSeconds after GO — players, characters, percent, stocks, timer, team data and fight stats are that game\'s at that moment; postGame/postSet scenes show its result. Omit replay to see the editor\'s placeholder data (same as the editor). Pass background = a get_game_hud_reference id to see the overlay over the game. layers = only those of the scene. Below it stands what Froggi measured in it. Look once when you are done building, and once more after you put something right: not after every step, the answers of the tools already say how things stand on the grid. Rendered in a hidden window: the user\'s OBS and live overlays are not affected. Takes ~2–5 s.',
			inputSchema: WHAT,
		},
		async (what) => {
			const found = await find(what);
			if ('content' in found) return found;
			const { overlay, scene, params } = found;
			let { note } = found;
			// Without the background: measured is only the overlay.
			const report = await measure(found).catch(() => undefined), seen = checksOf(found, asker);
			if (report) seen.versions.add(seen.version);
			if (what.background) params.set('bg', what.background);
			const { png, width, height, webPage, failed } = await overlayPicture(`${overlay.id}/preview?${params}`, overlay.aspectRatio);
			if (webPage) note += failed.length ? `; did not load: ${failed.join(', ')}` : '; its web pages loaded (a chat stays empty until somebody writes)';
			return {
				content: [
					{ type: 'image' as const, data: png.toString('base64'), mimeType: 'image/png' },
					{ type: 'text' as const, text: `"${overlay.title}" — scene ${scene}, ${note}, ${width}×${height}.${forReport('An overlay', png)}${report ? verdict(report.problems, seen.versions.size) : ''}${spareLayers(found)}` },
				],
			};
		},
	);

	server.registerTool(
		'measure_overlay',
		{
			description:
				'Measure what is really drawn of an overlay: for texts that are cut off, things that draw nothing, and the gaps between what one sees. Once, when everything is in place. Where the boxes stand you already know: every add, move and update answers that on the grid. Nothing changed since the last time? Then you get the same answer at once, and after three versions it says what is left: finish then. '
				+ 'Froggi draws the scene in a hidden window (nothing on stream changes), or only the `layers` you name, and gives, on the grid of 512 × 288 as [x, y, w, h]: '
				+ 'elements = each one\'s box, what is really `drawn` in it (without shadows; a text seldom fills its box), what it says and its text size. '
				+ 'rows = texts beside each other: the gaps between what is drawn, where each ends at the bottom, and how far the row is from the middle. Even gaps and equal bottoms look right. '
				+ 'problems = cut off, outside the picture, empty, text on text, wholly under another element, almost mirrored, on the game\'s own HUD, where they fight, too small to read. '
				+ 'background = a HUD reference id: where the game\'s own HUD is and which of your elements lie on it, to keep clear of it or to cover it exactly. '
				+ 'animations: true = how each element comes and goes, in words and for what moves in five moments [ms, x, y, w, h, opacity]. "Suddenly there" is a jump one sees. '
				+ 'replay + atSeconds as in capture_overlay_screenshot: a real game\'s moment, conditions hold and `hidden` lists what doesn\'t show. Without replay everything shows at once with sample values. Takes 3 to 15 s.',
			inputSchema: { ...WHAT, animations: z.boolean().optional() },
		},
		async ({ animations, ...what }) => {
			const found = await find(what);
			if ('content' in found) return found;
			const seen = checksOf(found, asker), same = `${seen.version} ${found.note} ${what.background} ${!!animations}`;
			const answer = (value: object) => ({ content: [{ type: 'text' as const, text: JSON.stringify({ overlay: found.overlay.title, scene: found.scene, state: found.note, ...value }) }] });
			const last = seen.answers.get(same), another = asker.askedAt === ANOTHER_APP.askedAt;
			// In another app a new chat can ask, which never saw the numbers.
			if (last) return answer({ ...(another && last), unchanged: 'Nothing has changed since you measured this, so the answer is the same. Don\'t measure it again.', problems: last.problems, next: last.problems.length ? 'Put them right in one go, or leave what the person asked for. Then answer the person.' : done([], 1) });
			const report = await measure(found, animations);
			seen.answers.set(same, report);
			seen.versions.add(seen.version);
			const times = seen.versions.size;
			if (times > ENOUGH && !another) return answer({ problems: report.problems, next: done(report.problems, times) });
			return answer({ ...report, next: times === ENOUGH || !report.problems.length ? done(report.problems, times) : 'Put the problems right in one go. What the person asked for stays as they want it: that is no mistake, so don\'t call it one.' });
		},
	);
}
