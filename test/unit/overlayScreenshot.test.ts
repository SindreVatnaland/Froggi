import 'reflect-metadata';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { COL } from '../../frontend/src/lib/models/const';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { HUD_REFERENCES } from '../../frontend/src/lib/content/hudReferences';

const mockMeasure = jest.fn();
jest.mock('electron', () => ({}));
jest.mock('../../electron/utils/overlayPicture', () => ({ measureOverlay: mockMeasure, overlayPicture: jest.fn() }));
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { ANOTHER_APP } from '../../electron/services/mcp/mcpTokens';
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
