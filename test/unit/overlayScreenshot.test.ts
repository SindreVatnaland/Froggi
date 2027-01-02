import 'reflect-metadata';
import fs from 'fs';
import path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { COL } from '../../frontend/src/lib/models/const';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import type { OverallTypeExtended } from '../../frontend/src/lib/models/types/slippiData';
import { HUD_REFERENCES } from '../../frontend/src/lib/content/hudReferences';

const GAMES = path.join(__dirname, '../sample-games/direct-set-1');
const mockMeasure = jest.fn();
const mockPicture = jest.fn();
jest.mock('electron', () => ({}));
jest.mock('../../electron/utils/overlayPicture', () => ({ measureOverlay: mockMeasure, overlayPicture: mockPicture }));
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { ANOTHER_APP } from '../../electron/services/mcp/mcpTokens';
import { getPreviewState } from '../../electron/utils/previewStates';
import { registerOverlayScreenshotTools } from '../../electron/services/mcp/tools/overlayScreenshot';

/** One app measures the same scene after every change of it. */
const measuring = (id: string, askedAt: number) => {
	const item = { id: 'a', elementId: 1, [COL]: { x: 0, y: 0, w: 40, h: 20 }, data: {} };
	const overlay = { id, title: 'Test', aspectRatio: { width: 16, height: 9 }, [LiveStatsScene.InGame]: { active: true, layers: [{ id: 1, items: [item] }] } };
	mcpContext.overlayStore = { getOverlayById: async () => overlay } as never;
	mockMeasure.mockResolvedValue({ drawn: [{ id: 'a', box: [0, 0, 40, 20], ink: [0, 0, 40, 20] }] });
	const server = new McpServer({ name: 'test', version: '0' });
	registerOverlayScreenshotTools(server, { ...ANOTHER_APP, askedAt });
	return async (changed = true) => {
		if (changed) item[COL].x++;
		return JSON.parse((await (server as any)._registeredTools.measure_overlay.handler({ overlayId: id, statsScene: LiveStatsScene.InGame }, {})).content[0].text);
	};
};

describe('measuring again and again', () => {
	afterEach(() => void (jest.useRealTimers(), mockMeasure.mockClear()));

	it('in one request of Froggi\'s chat it is enough after three versions', async () => {
		const again = measuring('one', 1);
		for (let i = 0; i < 3; i++) expect(await again()).toHaveProperty('elements');
		expect(await again()).not.toHaveProperty('elements');
		expect(await again(false)).toMatchObject({ unchanged: expect.any(String), problems: [] });
		expect(mockMeasure).toHaveBeenCalledTimes(4);
	});

	it('of another app nobody knows when a new request begins: it always gets its numbers', async () => {
		jest.useFakeTimers();
		const again = measuring('two', ANOTHER_APP.askedAt), got: boolean[] = [];
		for (let i = 0; i < 12; i++) {
			got.push('elements' in (await again()));
			jest.advanceTimersByTime(60_000);
		}
		expect(got).toEqual(Array(12).fill(true));
		expect(await again(false)).toHaveProperty('elements');
		expect(await again(false)).toHaveProperty('elements'); // a new chat in that app asks the same: it never saw them
	});
});

describe('the game behind an overlay', () => {
	const problems = async (background: string, x: number) => {
		const item = { id: 'a', elementId: CustomElement.CustomString, [COL]: { x, y: 20, w: 50, h: 20 }, data: { string: 'Nova' } };
		mcpContext.overlayStore = { getOverlayById: async () => ({ id: 'game', title: 'Test', aspectRatio: { width: 16, height: 9 }, [LiveStatsScene.InGame]: { active: true, layers: [{ id: 1, items: [item] }] } }) } as never;
		mockMeasure.mockResolvedValue({ drawn: [{ id: 'a', says: 'Nova', box: [x, 20, 50, 20], ink: [x, 20, 50, 20] }] });
		const server = new McpServer({ name: 'test', version: '0' });
		registerOverlayScreenshotTools(server, { ...ANOTHER_APP, askedAt: Date.now() + x });
		const { content } = await (server as any)._registeredTools.measure_overlay.handler({ overlayId: 'game', statsScene: LiveStatsScene.InGame, background }, {});
		return JSON.parse(content[0].text).problems;
	};

	// "On the game's own left-column": said of every name beside the game.
	it('has a HUD of its own only where the picture shows one', async () => {
		for (const background of HUD_REFERENCES.map(({ id }) => id).filter((id) => id.endsWith('no-hud'))) for (const x of [5, 200, 455]) expect([background, x, await problems(background, x)]).toEqual([background, x, []]);
		expect(await problems('melee-16x9-default', 220)).toEqual([expect.stringContaining("On the game's own timer")]);
	});

	it('can stand in the middle or at a side, and every one has its picture', () => {
		expect(HUD_REFERENCES.filter(({ noHud }) => noHud).map(({ id, regions }) => [id, regions.find(({ name }) => name === 'game')!.x])).toEqual([['melee-4x3-no-hud', 64], ['melee-4x3-right-no-hud', 128], ['melee-4x3-left-no-hud', 0]]);
	});
});

// Live numbers stay on stream after a game: a picture of that scene showed them as they were after 30 seconds ("Damage 0%").
it('a scene after the game is seen with the finished game', async () => {
	const file = path.join(GAMES, fs.readdirSync(GAMES).filter((f) => f.endsWith('.slp'))[0]);
	const scene = { active: true, layers: [] };
	mcpContext.overlayStore = { getOverlayById: async () => ({ id: 'o', title: 'Test', aspectRatio: { width: 16, height: 9 }, [LiveStatsScene.InGame]: scene, [LiveStatsScene.PostGame]: scene, [LiveStatsScene.PostSet]: scene }) } as never;
	mcpContext.statsDisplay = { latestReplayFiles: async () => [file] } as never;
	const server = new McpServer({ name: 'test', version: '0' });
	registerOverlayScreenshotTools(server, ANOTHER_APP);
	const seen = async (statsScene: LiveStatsScene, atSeconds?: number) => {
		mockPicture.mockReset().mockResolvedValue({ png: { isEmpty: () => true }, width: 1, height: 1, failed: [] });
		const { content } = await (server as any)._registeredTools.capture_overlay_screenshot.handler({ overlayId: 'o', statsScene, replay: 'latest', atSeconds }, {});
		const state = getPreviewState(new URLSearchParams(String(mockPicture.mock.calls[0][0]).split('?').at(-1)).get('state')!)!;
		return { frame: state.gameFrame!.frame, damage: Object.values(state.fightStats.game).map((p) => Math.round(p.damage)), edgeguards: (state.postGame.postGameStats!.overall as OverallTypeExtended[]).map((o) => o.edgeGuard?.totalAttempts), said: content.map((c: any) => c.text ?? '').join(' ') };
	};
	const whole = await seen(LiveStatsScene.InGame, 480);
	expect(whole.edgeguards).toEqual([expect.any(Number), expect.any(Number)]); // only dashes before
	for (const after of [LiveStatsScene.PostGame, LiveStatsScene.PostSet]) expect(await seen(after)).toEqual({ ...whole, said: expect.stringContaining('at its end') });
	expect(await seen(LiveStatsScene.InGame)).toMatchObject({ frame: 1800, said: expect.stringContaining('at 30s') });
	expect((await seen(LiveStatsScene.PostGame, 30)).frame).toBe(1800);
});
