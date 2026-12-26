import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { computerName } from '../computer';
import { hostSetup } from '../../../../frontend/src/lib/utils/hostSetup';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });

// How the user finds and uses the code — explained to the user; the assistant does not hand out or enter codes.
const SHARE_STEPS =
	'Host: in Froggi open Minigames → "Host a game". The page shows a short code ("Copy code", or "Copy link"); send it to the friend (e.g. on Discord), then choose Bingo or Iron Man and Best of 1, 3 or 5 (explain_topic minigame-match). Guest: in Froggi open Minigames and type the code at "Join a game", open the link, or press Join on the host\'s Discord profile. The two computers connect directly, nobody needs ngrok or Tailscale. To show the game on stream, press "Connect OBS" ("Add to OBS" once connected) beside "Game Preview" on the Minigames page. Inside the game itself, or another place they can see it while playing: get_injection_status.';
const LINE = {
	waiting: 'No friend yet: the host waits, the guest looks for the game.',
	nobody: 'The guest finds no game with this code: check the code, and that the friend is hosting. Froggi keeps looking.',
	connected: 'The two are connected.',
	blocked: 'They found each other, but the two networks allow no direct connection. The host presses "Get a long code" at "Your friend can\'t connect?" and sends it (ngrok or Tailscale).',
	full: 'Another friend is already in this game. Froggi keeps trying.',
	offline: 'Froggi reaches none of the servers that help the two find each other: check the internet connection.',
};

// Explain-first: each step names where it is in Froggi; the tool is the "do it for me" option.
function nextStep(s: { installed: boolean; authenticated: boolean; running: boolean; url?: string }): string {
	if (!s.installed) return 'Step 1 — install ngrok: Froggi → Settings → Remote access → "Install ngrok" (runs the package manager or opens ngrok.com/download). Offer ngrok_setup action "install" only if the user wants you to do it.';
	if (!s.authenticated) return 'Step 2 — sign in: create a free account at https://dashboard.ngrok.com/signup, copy the authtoken from https://dashboard.ngrok.com/get-started/your-authtoken, and paste it in Froggi → Settings → Remote access → "Add your authtoken", then Save. The token is a secret — recommend pasting it in Froggi rather than in chat (ngrok_setup "set_authtoken" exists if they insist).';
	if (!s.running) return 'Step 3 — turn on the link: Froggi → Settings → Remote access → ngrok → "Public link" (or ngrok_setup "start" if the user asks you to).';
	if (!s.url) return 'The tunnel is starting — check again in a few seconds.';
	return 'ngrok is ready: the Minigames page shows "Copy long code" under the short code while hosting.';
}

export function registerOnlinePlayReadTools(server: McpServer) {
	server.registerTool(
		'get_online_play_status',
		{
			description: 'Status for playing minigames (Bingo / Iron Man) online with a friend: the direct connection by short code (nothing to set up), who is there, and how to share and enter the code. longCode is the backup for networks that block direct connections: the next setup step for ngrok or Tailscale, needed only on the HOST and only when "connection" says blocked (ngrok is used when it runs, otherwise Tailscale with Funnel on: a permanent address). The long code opens the host\'s whole Froggi to look at (explain_topic public-link), also later with Tailscale: say that it is only for people they trust.. Use it to EXPLAIN the steps to the user; the user finds and shares the code in the Minigames page (you don\'t hand it out or join for them).',
			inputSchema: {},
		},
		async () => {
			const ngrok = mcpContext.ngrokService!.getStatus();
			const tailscale = mcpContext.messageHandler!.getTailscaleStatus();
			const setup = hostSetup(ngrok, tailscale, { ngrok: mcpContext.messageHandler!.getNgrokUrl(), tailscale: mcpContext.messageHandler!.getTailscaleUrl() });
			const direct = mcpContext.directService?.state ?? null;
			const bingoLobby = mcpContext.bingoService?.getLobby?.() ?? null;
			const ironmanLobby = mcpContext.ironmanService?.getLobby?.() ?? null;
			return text({
				computer: computerName(),
				howToShareAndJoin: SHARE_STEPS,
				connection: direct ? { role: direct.role, status: direct.status, meaning: LINE[direct.status] } : 'The user is not hosting or joining by a short code right now.',
				lobby: {
					bingo: bingoLobby && { opponentConnected: bingoLobby.opponentConnected, opponentName: bingoLobby.opponentName },
					ironman: ironmanLobby && { opponentConnected: ironmanLobby.opponentConnected, opponentName: ironmanLobby.opponentName },
				},
				longCode: {
					ready: setup.state === 'ready',
					via: setup.state === 'ready' ? setup.via : undefined,
					ngrok,
					tailscale,
					nextStep: setup.state === 'ready' && setup.via === 'tailscale'
						? 'Tailscale Funnel is on: the Minigames page shows "Copy long code" under the short code while hosting.'
						: `${nextStep(ngrok)}${setup.state === 'missing' ? ' Or use Tailscale instead: install it, sign in and turn on its "Public link" in Froggi → Settings → Remote access.' : ''}`,
				},
				tutorial: 'Froggi has a step-by-step page: Stream → Tutorial → Play minigames online (/obs/tutorial/minigames-online).',
			});
		},
	);
}

export function registerOnlinePlayWriteTools(server: McpServer) {
	server.registerTool(
		'ngrok_setup',
		{
			description: 'Set up ngrok: a public link for one session that opens the whole Froggi to look at (explain_topic public-link; only for people the user trusts), or the long code for a minigame when a network blocks the short code — explain the steps first (Settings → Remote access in Froggi does the same) and only run this when the user asks you to. Actions: "install" (package manager install, or opens the download page), "set_authtoken" (save the user\'s ngrok authtoken — only if they chose to give it to you; otherwise they paste it in Froggi Settings → Remote access), "start" / "stop" the tunnel. Each action is async — call get_online_play_status afterwards (a few seconds later for install/start) to see the result.',
			inputSchema: {
				action: z.enum(['install', 'set_authtoken', 'start', 'stop']),
				authtoken: z.string().min(10).max(200).optional().describe('Required for set_authtoken'),
			},
		},
		async ({ action, authtoken }) => {
			const emitter = mcpContext.clientEmitter!;
			if (action === 'install') emitter.emit('NgrokInstall');
			if (action === 'set_authtoken') {
				if (!authtoken || !/^[A-Za-z0-9_-]+$/.test(authtoken)) return error('Provide the authtoken exactly as shown on the ngrok dashboard (letters, digits, _ and - only).');
				emitter.emit('NgrokSetAuthtoken', authtoken);
			}
			if (action === 'start') emitter.emit('NgrokStart');
			if (action === 'stop') emitter.emit('NgrokStop');
			return text(`ngrok ${action} requested. Check get_online_play_status in a few seconds.`);
		},
	);
}
