import fs from 'fs';
import path from 'path';
import type { GridContentItem, Overlay } from '../../frontend/src/lib/models/types/overlay';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { COL } from '../../frontend/src/lib/models/const';
import { cloneDeep } from 'lodash';
import { VisibilityOption, VisibilityToggle } from '../../frontend/src/lib/models/types/animationOption';
import { rowsOf, withRows } from '../../frontend/src/lib/utils/overlayRows';
import { layerOverlaps } from '../../frontend/src/lib/utils/overlayWarnings';

const DIR = path.join(__dirname, '../../../demo-overlays');
const demos = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) as Overlay);
const byId = (id: string) => demos.find((d) => d.id === id)!;
const SCENES = Object.values(LiveStatsScene);
const own = (overlay: Overlay, scene: LiveStatsScene) => (overlay[scene]?.layers ?? []).flatMap((l) => l.items);
/** What a scene shows: its own look, or that of the scene it falls back to. A scene the file doesn't have is off and falls back to the menu. */
const shown = (overlay: Overlay, scene: LiveStatsScene, seen: string[] = []): GridContentItem[] => {
	const { active = false, fallback = LiveStatsScene.Menu } = overlay[scene] ?? {};
	return active || seen.includes(scene) ? own(overlay, scene) : shown(overlay, fallback as LiveStatsScene, [...seen, scene]);
};
const box = (item: GridContentItem) => item[COL];
const named = (item: GridContentItem) => CustomElement[item.elementId];
/** One of its conditions asks for exactly this. */
const has = (item: GridContentItem, want: Record<string, number>) => item.data.visibility.selectedOptions.some((group) => Object.entries(want).every(([k, v]) => (group as Record<string, unknown>)[k] === v));

describe('the overlays Froggi ships', () => {
	it('keep their ids: people have them in OBS', () => {
		expect(demos.map((d) => d.id).sort()).toEqual(['current-player-controller', 'doubles', 'doubles-73-60', 'game-stats', 'highlights', 'hud', 'minigames', 'minigames-73-60', 'player1-controller', 'player2-controller', 'rank-change-card-inject', 'rank-change-inject', 'rank-preview', 'scoreboard', 'session-win-loss', 'stage-striking', 'startgg', 'top-8']);
		expect(new Set(demos.map((d) => d.title)).size).toBe(demos.length);
	});

	it('every element stands on whole steps of the grid, inside the picture', () => {
		const off = demos.flatMap((d) => SCENES.flatMap((s) => own(d, s).filter((i) => {
			const { x, y, w, h } = box(i);
			return ![x, y, w, h].every(Number.isInteger) || x < 0 || y < 0 || w < 1 || h < 1 || x + w > 512 || y + h > 288;
		}).map((i) => [d.id, s, named(i), box(i).x, box(i).y])));
		expect(off).toEqual([]);
	});

	it('beside a game in the middle nothing lies on it, 4:3 or 73:60; the HUD lies on it in both', () => {
		for (const id of ['scoreboard', 'startgg'])
			expect(shown(byId(id), LiveStatsScene.InGame).filter((i) => box(i).x < 448 && box(i).x + box(i).w > 64)).toEqual([]);
		expect(shown(byId('hud'), LiveStatsScene.InGame).filter((i) => box(i).x < 81 || box(i).x + box(i).w > 431)).toEqual([]);
	});

	it('the top 8 leaves the picture to the game while they play, and is there before and after the set', () => {
		const lines = (scene: LiveStatsScene) => [scene, shown(byId('top-8'), scene).filter((i) => named(i) === 'TournamentStandingsName').length, shown(byId('top-8'), scene).length > 0];
		expect([LiveStatsScene.InGame, LiveStatsScene.PostGame].map(lines)).toEqual([[LiveStatsScene.InGame, 0, false], [LiveStatsScene.PostGame, 0, false]]);
		expect([LiveStatsScene.Menu, LiveStatsScene.PostSet].map(lines)).toEqual([[LiveStatsScene.Menu, 8, true], [LiveStatsScene.PostSet, 8, true]]);
	});

	it('doubles: the characters, names and scores stay left of the game', () => {
		for (const [id, edge] of [['doubles', 128], ['doubles-73-60', 162]] as const) {
			const over = shown(byId(id), LiveStatsScene.InGame).filter((i) => box(i).x + box(i).w > edge && box(i).y < 200);
			expect([id, over.map(named)]).toEqual([id, []]);
		}
	});

	it('minigames: in every scene only the column right of the game, and nothing without a minigame', () => {
		for (const [id, edge] of [['minigames', 384], ['minigames-73-60', 350]] as const)
			for (const scene of SCENES) {
				const items = shown(byId(id), scene);
				expect([id, scene, items.length > 40, items.filter((i) => box(i).x < edge).map(named)]).toEqual([id, scene, true, []]);
				// One of the groups that must hold is only about a minigame that runs.
				const always = items.filter((i) => !i.data.visibility.selectedOptions.some((group) => Object.entries(group).filter(([, v]) => v).every(([k, v]) => v === VisibilityToggle.True && /^(Bingo Active|Iron Man Active|Minigame )/.test(k))));
				expect([id, scene, always.map(named)]).toEqual([id, scene, []]);
			}
	});

	it('big characters are close-ups that look at each other', () => {
		const people = demos.flatMap((d) => SCENES.flatMap((s) => own(d, s))).filter((i) => i.data.assetPack?.startsWith('builtin-render'));
		expect(people.length).toBeGreaterThan(20);
		expect(people.filter((i) => i.data.image.objectFit !== 'crop').map(named)).toEqual([]);
		for (const id of ['minigames', 'minigames-73-60']) {
			const [one, two] = [1, 2].map((p) => shown(byId(id), LiveStatsScene.InGame).find((i) => named(i) === `InGamePlayer${p}Character`)!);
			expect([id, one.data.assetPack, two.data.assetPack, box(one).x < box(two).x]).toEqual([id, 'builtin-render-left', 'builtin-render-right', true]);
		}
		for (const id of ['game-stats', 'highlights', 'scoreboard', 'startgg', 'stage-striking'])
			for (const i of SCENES.flatMap((s) => own(byId(id), s)).filter((one) => one.data.assetPack?.startsWith('builtin-render')))
				expect([id, i.data.assetPack]).toEqual([id, `builtin-render-${box(i).x < 256 ? 'left' : 'right'}`]);
	});

	it('game stats: each game shows its stage and one icon of who won it, two in doubles', () => {
		for (const scene of [LiveStatsScene.PostGame, LiveStatsScene.PostSet])
			for (let game = 1; game <= 5; game++)
				for (const p of [1, 2])
					for (const [doubles, slots] of [[2, [`t${p}p1`]], [1, [`t${p}p1`, `t${p}p2`]]] as const) {
						// With all five games played: the other rows are for fewer games.
						const icons = shown(byId('game-stats'), scene).filter((i) => named(i) === `CurrentSetGame${game}Player${p}CharacterIcon`
							&& has(i, { 'Post Game 5 Summary Completed': 1 }) && has(i, { [`Post Game ${game} Summary Player ${p} Win`]: 1 }) && has(i, { 'Doubles Game': doubles }));
						expect(icons.map((i) => i.data.playerSlot)).toEqual(slots);
					}
	});

	it('the rank is always there; both rank change overlays only at that moment', () => {
		for (const scene of SCENES) {
			expect([scene, shown(byId('rank-preview'), scene).length > 0]).toEqual([scene, true]);
			for (const id of ['rank-change-inject', 'rank-change-card-inject']) expect([id, scene, shown(byId(id), scene).length > 0]).toEqual([id, scene, scene === LiveStatsScene.RankChange]);
		}
	});

	it('stage striking has a place for how many stages are left to strike or ban, and for the timer', () => {
		const names = shown(byId('stage-striking'), LiveStatsScene.StrikePhase).map(named);
		expect(names).toEqual(expect.arrayContaining(['StrikeBansRemaining', 'StrikeTimerSeconds']));
	});

	it('a new name comes in again, so that a longer one is fitted into its box', () => {
		const names = demos.filter((d) => d.id !== 'rank-change-inject').flatMap((d) => SCENES.flatMap((s) => own(d, s).map((i) => ({ i, d })))).filter(({ i }) => /(Player\dTag|Player\dName|Team\dName|ConnectCode)$/.test(named(i) ?? ''));
		expect(names.length).toBeGreaterThan(20);
		expect(names.filter(({ i }) => i.data.animationTrigger.in.type === 'none' || !i.data.animationTrigger.elementTriggers?.some((t) => t.source === 'self' && t.when === 'change')).map(({ i, d }) => [d.id, named(i)])).toEqual([]);
	});

	it('standings: a line has a plate only while somebody stands in it, and start.gg is named wherever its data is', () => {
		const lists = ['startgg', 'top-8'].flatMap((id) => SCENES.filter((s) => own(byId(id), s).some((i) => named(i)?.startsWith('TournamentStandings'))).map((s) => ({ id, s, items: own(byId(id), s) })));
		expect(lists.map(({ id, s }) => [id, s])).toEqual([['startgg', LiveStatsScene.Menu], ['top-8', LiveStatsScene.Menu]]);
		for (const { id, s, items } of lists) {
			const names = items.filter((i) => named(i) === 'TournamentStandingsName');
			expect([id, s, names.map((i) => i.data.row)]).toEqual([id, s, [1, 2, 3, 4, 5, 6, 7, 8]]);
			const loose = items.filter((i) => named(i) === 'CustomBox' && !i.data.row && names.some((n) => box(i).y >= box(n).y - 30 && box(i).y + box(i).h <= box(n).y + box(n).h + 30));
			expect([id, s, loose.length]).toEqual([id, s, 0]);
			// Whatever is no data of start.gg's waits for it.
			expect(items.filter((i) => !named(i)?.startsWith('Tournament') && !i.data.visibility.selectedOptions.some((group) => group[i.data.row ? VisibilityOption.StartggRowFilled : VisibilityOption.StartggStandings] === VisibilityToggle.True)).map(named)).toEqual([]);
			expect(items.filter((i) => i.data.string === 'start.gg')).toHaveLength(1);
		}
	});

	it('a top 16 and a top 4 fit in the place of the top 8', () => {
		for (const count of [4, 16]) {
			let n = 0;
			const layers = withRows(byId('top-8')[LiveStatsScene.Menu].layers, '1 is the best', count, undefined, (i) => ({ ...cloneDeep(i), id: `copy${++n}` }));
			expect([rowsOf(layers, '1 is the best'), layerOverlaps({ layers } as never).size]).toEqual([{ rows: count, columns: 2 }, 0]);
			expect(layers.flatMap((l) => l.items).filter((i) => box(i).x < 0 || box(i).y < 0 || box(i).x + box(i).w > 512 || box(i).y + box(i).h > 288).map(named)).toEqual([]);
		}
	});

	it('nobody is called an upset', () => expect(demos.filter((d) => /upset/i.test(JSON.stringify(d))).map((d) => d.id)).toEqual([]));
});
