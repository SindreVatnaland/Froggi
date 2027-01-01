import { z } from 'zod';
import crypto from 'crypto';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { Overlay } from '../../../../frontend/src/lib/models/types/overlay';
import { mcpContext } from '../mcpContext';
import { answerInput, withoutKeys } from './featureRequest';
import { attachedFor } from '../reportPictures';
import type { Asker } from '../mcpTokens';
import { attachedInput } from './reportPicture';
import { reportFile, type ReportFile } from '../../errorReporter';
import { MOST_ATTACHED_BYTES } from '../../../../frontend/src/lib/utils/reportFiles';
import { FROGGI_EXT } from '../../../utils/froggiFile';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });

type Verdict = 'local' | 'dev' | 'benign';

/**
 * Known error signatures → verdict + fix. Anything not matched comes back "unclassified" and the
 * assistant judges it. Add an entry whenever a new error turns out to be a known, recurring cause.
 */
const KNOWN_ISSUES: { id: string; match: RegExp; verdict: Verdict; title: string; fix: string }[] = [
	{
		id: 'slippi-replay-folder-missing',
		match: /ENOENT[^\n]*scandir[^\n]*Slippi/i,
		verdict: 'local',
		title: 'Slippi replay folder not found',
		fix: 'Froggi looks for replays in the folder set in Slippi Launcher, and that folder does not exist (post-game stats and rank change will not work). Open Slippi Launcher → Settings → Replays and set the folder your replays are actually saved to (on Windows often OneDrive\\Documents\\Slippi rather than Documents\\Slippi), then restart Froggi.',
	},
	{
		id: 'obs-websocket-disabled',
		match: /OBS Websocket is not enabled/i,
		verdict: 'local',
		title: 'OBS WebSocket server is off',
		fix: 'In OBS: Tools → WebSocket Server Settings → Enable WebSocket server. Or, with write access, call obs_enable_and_connect.',
	},
	{
		id: 'port-in-use',
		match: /EADDRINUSE/,
		verdict: 'local',
		title: 'A port Froggi needs is already in use',
		fix: 'Another Froggi instance (or another app) is using port 3100, 3200 or 3300. Close other Froggi windows/instances (check the tray) and restart Froggi.',
	},
	{
		id: 'tailscale-serve-noop',
		match: /failed to remove web serve: handler does not exist/i,
		verdict: 'benign',
		title: 'Tailscale serve cleanup no-op',
		fix: 'Harmless: Froggi tried to remove a Tailscale serve handler that was never created. Nothing to do.',
	},
	{
		id: 'injection-module-load',
		match: /Failed to load overlay injection module/i,
		verdict: 'dev',
		title: 'Overlay injection native module failed to load',
		fix: 'Only Windows uses it: there this is a packaging problem (or antivirus quarantining the DLL) — report it.',
	},
	{
		id: 'native-abi-mismatch',
		match: /NODE_MODULE_VERSION/,
		verdict: 'dev',
		title: 'Native module built for the wrong runtime',
		fix: 'A packaging problem in this build — report it.',
	},
];

type LogError = {
	id: string;
	level: string;
	message: string;
	count: number;
	firstSeen: string;
	lastSeen: string;
	verdict: Verdict | 'unclassified';
	known?: { id: string; title: string; fix: string };
	context?: string;
	/** Local flag: the user already reported it (via submit_crash_report) or marked it resolved. */
	flag?: { status: 'reported' | 'resolved'; at: string };
};

const ENTRY_RE = /^\[(\d{4}-\d{2}-\d{2} [\d:.]+)\] \[(\w+)\]/;
const CONTEXT_ENTRIES = 12;
const MAX_ENTRY_CHARS = 3000;
const MAX_ERRORS = 15;

/** Groups error entries (and optionally warnings) from the last `sessions` app sessions by signature. */
export function extractErrors(sessions: number, includeWarnings = false): { sessionsRead: number; errors: LogError[] } {
	const log = mcpContext.errorReporter!.readLogSessions(sessions);
	// An entry is a timestamped line plus its continuation lines (stack traces, JSON).
	const entries: { time: string; level: string; text: string }[] = [];
	for (const line of log.split(/\r?\n/)) {
		const m = ENTRY_RE.exec(line);
		if (m) entries.push({ time: m[1], level: m[2], text: line });
		else if (entries.length) entries[entries.length - 1].text += '\n' + line;
	}

	const byId = new Map<string, LogError>();
	entries.forEach((entry, i) => {
		if (entry.level !== 'error' && !(includeWarnings && entry.level === 'warn')) return;
		const message = entry.text.replace(ENTRY_RE, '').trim();
		const firstLine = message.split('\n')[0].slice(0, 300);
		// ponytail: digit-stripping signature; group by stack frame if distinct errors start colliding.
		const id = crypto.createHash('sha1').update(entry.level + firstLine.replace(/\d+/g, '#')).digest('hex').slice(0, 8);
		const known = KNOWN_ISSUES.find((k) => k.match.test(message));
		const existing = byId.get(id);
		const context = entries
			.slice(Math.max(0, i - CONTEXT_ENTRIES), i + 1)
			.map((e) => e.text.slice(0, MAX_ENTRY_CHARS))
			.join('\n');
		if (existing) {
			existing.count++;
			existing.lastSeen = entry.time;
			existing.context = context; // keep the latest occurrence
			return;
		}
		byId.set(id, {
			id,
			level: entry.level,
			message: firstLine,
			count: 1,
			firstSeen: entry.time,
			lastSeen: entry.time,
			verdict: known?.verdict ?? 'unclassified',
			known: known && { id: known.id, title: known.title, fix: known.fix },
			context,
		});
	});

	const flags = mcpContext.froggiStore?.getErrorFlags() ?? {};
	for (const e of byId.values()) if (flags[e.id]) e.flag = { status: flags[e.id].status, at: flags[e.id].at };

	const sessionsRead = entries.filter((e) => e.text.includes('Starting app')).length;
	const errors = [...byId.values()]
		.sort((a, b) => (a.lastSeen < b.lastSeen ? 1 : -1))
		.slice(0, MAX_ERRORS);
	return { sessionsRead, errors };
}

export function registerCrashDiagnosisReadTools(server: McpServer) {
	server.registerTool(
		'diagnose_errors',
		{
			description:
				'Errors already reported carry flag.status "reported"; ones the user marked solved ("resolved") are hidden unless showResolved:true — never suggest reporting a flagged error again. Reads Froggi\'s log (personal data scrubbed) for the last few app sessions — including the session before a crash/restart — and returns each distinct error with how often/when it happened and the log lines leading up to it. Errors matching a known issue come with a verdict: "local" (the user can fix it — walk them through `known.fix`), "benign" (ignore), or "dev" (a bug — offer to report it). For "unclassified" errors, judge from the message and context: a missing file/folder, a disabled setting, a closed/blocked app, or a port/permission problem is usually local; a TypeError, unhandled rejection in Froggi code, or a crash in a native module usually needs the developer. If it needs the developer, ASK the user whether to send a crash report; only call submit_crash_report after they agree (no such tool = no edit access: point them to Settings → Feedback → Bug report).',
			inputSchema: {
				sessions: z.number().int().min(1).max(10).default(4).describe('How many recent app sessions to read (current = 1).'),
				includeWarnings: z.boolean().default(false),
				showResolved: z.boolean().default(false),
			},
		},
		async ({ sessions, includeWarnings, showResolved }) => {
			const result = extractErrors(sessions, includeWarnings);
			if (!showResolved) result.errors = result.errors.filter((e) => e.flag?.status !== 'resolved');
			if (!result.errors.length) return text(`No errors in the last ${result.sessionsRead || sessions} session(s).`);
			// Known local/benign issues don't need the raw context — keep the payload small.
			for (const e of result.errors) if (e.verdict === 'local' || e.verdict === 'benign' || e.flag) delete e.context;
			const toReport = result.errors.filter((e) => !e.flag && (e.verdict === 'dev' || e.verdict === 'unclassified')).map((e) => e.id);
			return text({ ...result, unreportedDeveloperErrors: toReport });
		},
	);

	server.registerTool(
		'mark_errors',
		{
			description: 'Flag errors from diagnose_errors so they are not raised again: "resolved" when the user says it is fixed / no longer happens / not worth reporting (hidden from future diagnoses), "reported" if they reported it another way (Discord, GitHub, Settings → Feedback), "clear" to remove a flag. Local bookkeeping only — nothing is sent.',
			inputSchema: {
				errorIds: z.array(z.string()).min(1).max(30),
				status: z.enum(['reported', 'resolved', 'clear']),
			},
		},
		async ({ errorIds, status }) => {
			const store = mcpContext.froggiStore!;
			const flags = store.getErrorFlags();
			const known = new Map(extractErrors(10, true).errors.map((e) => [e.id, e.message]));
			for (const id of errorIds) {
				if (status === 'clear') delete flags[id];
				else flags[id] = { status, at: new Date().toISOString(), message: known.get(id) ?? flags[id]?.message ?? '' };
			}
			store.setErrorFlags(flags);
			return text(`Marked ${errorIds.length} error(s) as ${status}.`);
		},
	);
}

/** An overlay for the developer, as Export makes it. Names, codes and private parts of addresses (an alert box) are taken out of its texts. null = too big beside the rest. */
function overlayForReport(overlay: Overlay, room: number): ReportFile | null {
	const { errorReporter, overlayStore } = mcpContext;
	const clean = JSON.parse(JSON.stringify(overlay), (_key, value) => (typeof value === 'string' ? errorReporter!.scrub(value) : value)) as Overlay;
	for (const assets of [true, false]) {
		const data = Buffer.from(overlayStore!.overlayFile(clean, assets));
		if (data.length <= room) return reportFile(`${clean.title || 'overlay'}.${FROGGI_EXT}`, data);
	}
	return null;
}

/** Reports that went out since Froggi started: an AI that tries again and again doesn't fill the developer's channel. */
let reports = 0;
const MOST = 10;

export function registerCrashDiagnosisWriteTools(server: McpServer, asker: Asker) {
	const { caller } = asker;
	server.registerTool(
		'submit_crash_report',
		{
			description:
				`Sends a bug report to Froggi's developer, for an error in the log (errorIds from diagnose_errors) and for anything else that looks or works wrong. Your words go out with the log lines around those errors, without errorIds with this session's recent log (a step of yours that failed stands in it); user names, codes, passwords and addresses are taken out.
1. Can you fix it with them, or is it meant to be like that? Then no report.
2. Something one can see is wrong? A picture shows it at once: ${caller === 'phone' ? '' : 'show_report_picture with "screen" while they have the place open, '}capture_overlay_screenshot for an overlay${caller !== 'app' ? ', or the photo or screenshot they attached' : ''}.${caller !== 'app' ? ' A game was counted or drawn wrong? Its replay (.slp) helps most: ask them to attach it.' : ''}
3. An overlay is wrong, or you couldn't build or change one as they wanted? Give its overlayId: its file goes along, with its texts, notes, pictures and fonts.
4. Show them your text and the pictures, say that log lines go along, and the overlay's file when you give its id, and ask; once also if they want to add their Discord name, so that the developer can answer. Call this ONLY after their yes in this conversation, with exactly that.`,
			inputSchema: {
				summary: z.string().min(10).max(3000).describe('What they were doing, what they expected, what happened instead, and your diagnosis.'),
				errorIds: z.array(z.string()).max(10).default([]),
				sessions: z.number().int().min(1).max(10).default(4).describe('Same value used with diagnose_errors.'),
				overlayId: z.string().optional().describe('The overlay the report is about: its file goes along. Only when they said yes to that too.'),
				...attachedInput(asker),
				...answerInput(asker),
				userConfirmed: z.literal(true).describe('Set only after the user agreed to send the report.'),
			},
		},
		async ({ summary, errorIds, sessions, overlayId, pictures, files, discord }) => {
			const picked = errorIds.length ? extractErrors(sessions, true).errors.filter((e) => errorIds.includes(e.id)) : [];
			if (errorIds.length && !picked.length) return text('None of those error ids were found — call diagnose_errors again and use its ids.');
			if (reports >= MOST) return text(`Nothing was sent: ${MOST} bug reports went out since Froggi started, no AI may send more. The person can: Settings → Feedback → Bug report.`);
			const added = attachedFor(asker, pictures, files);
			if ('error' in added) return { ...text(added.error), isError: true };
			const overlay = overlayId ? await mcpContext.overlayStore!.getOverlayById(overlayId) : undefined;
			if (overlayId && !overlay) return { ...text('Nothing was sent: there is no overlay with that id, see list_overlays.'), isError: true };
			const file = overlay && overlayForReport(overlay, MOST_ATTACHED_BYTES - added.reduce((sum, { data, type }) => sum + (type ? 0 : data.length), 0));
			if (file === null) return { ...text('Nothing was sent: the overlay and the files are up to 10 MB together. Send it without one of them.'), isError: true };
			const reporter = mcpContext.errorReporter!;
			const attachment = picked
				.map((e) => `### ${e.id} ×${e.count} (${e.firstSeen} → ${e.lastSeen})\n${e.message}\n\n${e.context ?? ''}`)
				.join('\n\n');
			const ok = await reporter.submitFeedback('bug', `[via AI assistant]\n${withoutKeys(reporter.scrub(summary))}`, true, attachment || undefined, file ? [...added, file] : added, discord);
			if (ok) {
				reports++;
				const store = mcpContext.froggiStore!;
				const flags = store.getErrorFlags();
				for (const e of picked) flags[e.id] = { status: 'reported', at: new Date().toISOString(), message: e.message };
				store.setErrorFlags(flags);
			}
			return text(ok ? "Bug report sent to Froggi's developer." : 'Sending failed — this build may have no report channel, or the network is down. Suggest the user report it via Settings → Feedback instead.');
		},
	);
}
