import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { openPrograms } from '../../../utils/gamePrograms';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });

const STATES = {
	connected: 'connected: its score, stats and flows work',
	open: 'open, not connected yet (Dolphin connects when Melee is started in it)',
	noData: 'open, but it shares no data: no score, stats or flows from it. On Windows and Linux overlays without live values can be shown in it',
};
/** For get_app_status and get_injection_status: the game that was found. None: what is open that looks like Melee, and what to do. */
export const gameStatus = async () => {
	const { storeDolphin } = mcpContext;
	const game = Object.fromEntries((storeDolphin!.programs ?? []).map(({ label, state }) => [label, state ? STATES[state] : 'not running']));
	if (!storeDolphin!.programs || storeDolphin!.programs.some((p) => p.state)) return { game };
	const couldBeTheGame = (await openPrograms(storeDolphin!.getAddedGames())).filter((p) => p.likely).map((p) => p.name);
	return couldBeTheGame.length
		? { game, couldBeTheGame, next: 'Ask the person if this is the Melee they play. Yes: set_game_program. More: explain_topic "melee-not-found".' }
		: { game, next: 'No Melee is open. When theirs runs and is not found: explain_topic "melee-not-found".' };
};

export function registerGameProgramReadTools(server: McpServer) {
	server.registerTool(
		'list_open_programs',
		{
			description: 'For "my Melee isn\'t found": the programs that are open on this computer right now and could be added as a game, likely ones first, with the title of their window. Froggi finds Slippi Dolphin and Melee Unlocked by itself, and browsers, OBS and the system\'s own programs are left out. Window titles are private: only use this to find the game, and name only the ones that could be it.',
			inputSchema: {},
		},
		async () => text({ ...(await gameStatus()), open: await openPrograms(mcpContext.storeDolphin!.getAddedGames()) }),
	);
}

export function registerGameProgramWriteTools(server: McpServer) {
	server.registerTool(
		'set_game_program',
		{
			description: 'Add a program that is open as the person\'s game (add: true), or take an added one out again (false). The same as Settings → Game → Add a game. Froggi then looks for it every time, connects if it shares its data, and on Windows and Linux shows overlays in it. Ask the person first which program is their game, and only add that one, never a guess. Not for games with anti-cheat: to show an overlay in a game Froggi loads something into it. The name comes from list_open_programs.',
			inputSchema: { name: z.string().max(200), add: z.boolean() },
		},
		async ({ name, add }) => {
			const { slippi, storeDolphin } = mcpContext;
			if (!add && !storeDolphin!.getAddedGames().includes(name)) return { ...text({ ok: false, problem: 'That one is not in the list', added: storeDolphin!.getAddedGames() }), isError: true };
			const problem = add ? await slippi!.addGame(name) : slippi!.removeGame(name);
			if (problem) return { ...text({ ok: false, problem }), isError: true };
			// Whether it shares its data shows after 5 seconds.
			if (add) await new Promise((done) => setTimeout(done, 6000));
			return text({ ok: true, ...(await gameStatus()) });
		},
	);
}
