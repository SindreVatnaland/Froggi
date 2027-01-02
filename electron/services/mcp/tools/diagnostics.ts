import { gameStatus } from './gamePrograms';
import { z } from 'zod';
import { obsStatus } from '../../../../frontend/src/lib/utils/obsStatus';
import { isObsRunning } from '../../../utils/obsProcess';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { windowPicture } from '../windowPicture';
import { computerName, inGameHelp } from '../computer';
import type { StartggSet, StartggState } from '../../../../frontend/src/lib/models/types/startgg';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });

/** start.gg in short. The token is not part of its state. */
const startggStatus = ({ user, problem, tournaments, tournament, places, follow, sets, playing, link, correcting, broadcasts, spectate }: StartggState) => {
	const about = ({ entrants, event, round, station, stream }: StartggSet) => ({ players: entrants.map((e) => e.name).join(' vs '), event, round, station, stream });
	return {
		connectedAs: user ?? 'not connected (explain_topic startgg)',
		problem,
		tournament: tournaments.find((t) => t.slug === tournament)?.name ?? tournament,
		showsSetsOf: follow ? (places.find((p) => p.value === follow)?.label ?? follow) : 'the whole tournament',
		nextSets: sets?.slice(0, 5).map(about),
		playingOnlineNow: playing && { ...sets?.filter((s) => s.id === playing.id).map(about)[0], sure: playing.sure },
		// through the Slippi Launcher's Spectate Remote Control, when it is there
		broadcastingToThisPerson: sets?.filter((s) => broadcasts.includes(s.id)).map((s) => about(s).players),
		setInFroggi: link && { ...about(link.set), gamesSent: link.sent, resultSent: link.done, ...(spectate && { broadcast: spectate }) },
		...(correcting && { correctionNotThereYet: correcting.words, matchIsOpenOnStartgg: correcting.open }),
	};
};

export function registerDiagnosticsTools(server: McpServer) {
	server.registerTool(
		'get_app_status',
		{ description: 'Snapshot of Froggi\'s current state: the computer it runs on, which game was found (Slippi Dolphin, Melee Unlocked or one the person added), the OBS connection and whether it streams or records right now, game state, injected overlays, the Bingo or Iron Man that is played (how far each is in this round, and the rounds of the match against a friend), ngrok/Tailscale remote access (tailscale.off = signed in but switched off: "Turn on" in Settings → Remote access; neither on nor off = signed out, "Sign in" there; step "browser" = they have to finish in their browser), start.gg (connected, tournament, next sets, what was sent, who broadcasts through Slippi), whether a host password is set (hostPasswordSet — remote devices can only control Froggi with it), and what screen the user is on.', inputSchema: {} },
		async () => {
			return text({
				computer: computerName(),
				...(await gameStatus()),
				obsConnection: mcpContext.storeObs!.getConnectionState(),
				// connected / connecting / openNotConnected / closed (set up before) / notSetUp (never connected)
				obsStatus: obsStatus(mcpContext.storeObs!.getConnection(), await isObsRunning()),
				// true = viewers or the recording see a change at once: ask the person before you change what is on stream
				obsLive: mcpContext.storeObs!.getLive(),
				gameState: mcpContext.storeLiveStats!.getGameState(),
				statsScene: mcpContext.storeLiveStats!.getStatsScene(),
				// Scenes change only through flows — false = no enabled flow switches scenes (Flow problems → Restore Froggi's own scene flow)
				sceneSwitchingFlowEnabled: mcpContext.flowService!.getFlows().some((f) => f.enabled && f.nodes.some((n) => n.kind === 'action' && n.data.type === 'setScene')),
				injectedOverlayIds: mcpContext.overlayInjector!.injectedOverlayIds,
				// names, progress and match.score: the user first. See explain_topic minigame-match.
				minigame: mcpContext.storeLiveStats!.getMinigame(),
				ngrok: mcpContext.ngrokService!.getStatus(),
				tailscale: mcpContext.messageHandler!.getTailscaleStatus(),
				startgg: startggStatus(mcpContext.startggService!.getState()),
				// Whether remote devices can control Froggi at all (never the password itself). See explain_topic host-password.
				hostPasswordSet: Boolean(mcpContext.storeSettings!.getAuthorizationKey()),
				twitchName: mcpContext.storeSettings!.getTwitchUsername() || 'not set (Minigames → Bingo → Twitch chat votes)',
				currentScreen: mcpContext.routeStore!.getCurrentRoute(),
			});
		},
	);

	server.registerTool(
		'read_recent_logs',
		{
			description:
				"Froggi's log (scrubbed of personal data — same as crash reports), newest last. Filter instead of reading everything: search (case-insensitive text or /regex/, e.g. \"Slippi\" → which game was found, and whether it connected, \"Flows\" → flow runs, \"OBS\", \"replay\", \"AI step\" → what an AI tried and could not do), level (error / warn = warnings and errors), and sessions (1 = since Froggi last started, up to 5 to look at earlier runs — each run starts with a \"Starting app\" line). Returns the last `lines` matching lines. For grouped, classified errors use diagnose_errors.",
			inputSchema: {
				search: z.string().optional(),
				level: z.enum(['all', 'warn', 'error']).default('all'),
				sessions: z.number().int().min(1).max(5).default(1),
				lines: z.number().int().min(1).max(1000).default(200),
			},
		},
		async ({ search, level, sessions, lines }) => {
			const log = mcpContext.errorReporter!.readLogSessions(sessions);
			if (!log) return text('No logs available.');
			const re = search?.match(/^\/(.+)\/([a-z]*)$/);
			let test: (line: string) => boolean = () => true;
			if (search) {
				try {
					const rx = re ? new RegExp(re[1], re[2].includes('i') ? re[2] : `${re[2]}i`) : null;
					const needle = search.toLowerCase();
					test = rx ? (l) => rx.test(l) : (l) => l.toLowerCase().includes(needle);
				} catch {
					return text(`Invalid regex: ${search}`);
				}
			}
			const levels = level === 'error' ? /\[error\]/ : level === 'warn' ? /\[(warn|error)\]/ : null;
			const all = log.split('\n');
			const matching = all.filter((l) => l.trim() && (!levels || levels.test(l)) && test(l));
			const shown = matching.slice(-lines);
			return text(
				shown.length
					? `${shown.length} of ${matching.length} matching lines (${all.length} lines in ${sessions} session${sessions > 1 ? 's' : ''}):\n${shown.join('\n')}`
					: 'No matching log lines.',
			);
		},
	);

	server.registerTool(
		'get_injection_status',
		{ description: 'Showing things INSIDE the game window (Bingo board, Twitch chat, alerts, any overlay): whether this computer can do it (Windows and Linux), the steps, and what to offer when it can\'t. Also: which game was found, which overlays are switched on for the game, which are in it now, and whether they come back every time.', inputSchema: {} },
		async () => text({
			...inGameHelp(),
			computer: computerName(),
			...(await gameStatus()),
			switchedOn: mcpContext.froggiStore!.getAutoInjectOverlayIds(),
			inTheGameNow: mcpContext.overlayInjector!.injectedOverlayIds,
			comeBackEveryTime: mcpContext.froggiStore!.getAutoInjectEnabled(), // false: only for the one game (set_auto_inject)
		}),
	);

	server.registerTool(
		'get_sqlite_debug',
		{ description: 'SQLite host health for debugging crashes: mode (utilityProcess vs in-process), whether the host is alive, restart/crash counts, the last exit (code + time), pending call count, and the last ~40 DB ops (kind/entity/method). The last op before an exit is the prime suspect for a native abort. Pair with read_recent_logs to see [dbHost stderr] lines.', inputSchema: {} },
		async () => text(mcpContext.sqliteOrm!.getDebugInfo()),
	);

	server.registerTool(
		'get_current_screen',
		{
			description: 'The page the user has open in Froggi\'s window. Use it before you assume which overlay they mean. picture: true also shows you the page as they see it (buttons, settings, warnings, open dialogs): for "why is this…" and "where do I…". Passwords, links to this computer and invite codes are painted over. To look at an overlay use capture_overlay_screenshot instead.',
			inputSchema: { picture: z.boolean().optional() },
		},
		async ({ picture }) => {
			const { open } = mcpContext.flowService?.workedOn() ?? {};
			const route = text({ route: mcpContext.routeStore!.getCurrentRoute(), ...(open && { flow: open.id, selectedCard: open.card }) });
			if (!picture) return route;
			const taken = await windowPicture(mcpContext.mainWindow!);
			if ('error' in taken) return { content: [...route.content, ...text(taken.error).content] };
			return { content: [...route.content, { type: 'image' as const, data: taken.png, mimeType: 'image/png' }] };
		},
	);
}
