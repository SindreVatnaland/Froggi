import 'reflect-metadata';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { COL } from '../../frontend/src/lib/models/const';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';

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
