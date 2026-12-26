import type { ElectronLog } from 'electron-log';
import { delay, inject, singleton } from 'tsyringe';
import type { App } from 'electron';
import { app as electronApp, nativeImage, type NativeImage } from 'electron';
import type Store from 'electron-store';
import os from 'os';
import fs from 'fs';
import { escapeRegExp } from 'lodash';
import { scopedLog } from '../utils/logger';
import { BUILD_CRASH_WEBHOOK, BUILD_FEATURE_WEBHOOK } from './reportWebhooks';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { MessageHandler } from './messageHandler';
import { NotificationType } from '../../frontend/src/lib/models/enum';
import { MOST_ATTACHED, MOST_ATTACHED_BYTES, reportFileKind } from '../../frontend/src/lib/utils/reportFiles';
import { safeName } from '../utils/froggiFile';
import { looksRandom } from '../../frontend/src/lib/utils/secrets';

/** What goes along with a report: a picture (`name` tells the developer what it shows), or without `type` a file under its own name. */
export interface ReportFile {
	name: string;
	data: Buffer;
	type?: 'png' | 'jpeg';
}

/**
 * Sends unhandled errors and process crashes (plus recent logs) to a Discord channel.
 *
 * Two independent gates must both pass before anything is sent:
 *   1. A webhook must exist — either baked in at build time (BUILD_CRASH_WEBHOOK, set
 *      from the DISCORD_USER_CRASH_REPORT_WEBHOOK secret) or provided via the env var for dev.
 *      Builds without it are completely inert.
 *   2. The user must have consented (settings.froggi.crashReportsEnabled === true),
 *      checked live on every report so toggling the setting takes effect immediately.
 *
 * `scrub` takes out who somebody is before anything is sent.
 */
@singleton()
export class ErrorReporter {
	private readonly webhook: string | undefined;        // crashes + bug reports
	private readonly featureWebhook: string | undefined; // feature requests
	private readonly sentSignatures = new Set<string>();
	private sentCount = 0;
	private readonly maxPerSession = 25;
	private readonly rootLog: ElectronLog; // catchErrors lives on the root logger, not a scoped one

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('App') private app: App,
		@inject('ElectronStore') private store: Store,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
	) {
		this.rootLog = this.log;
		this.log = scopedLog(this.log, 'ErrorReport');
		this.webhook = process.env.DISCORD_USER_CRASH_REPORT_WEBHOOK?.trim() || BUILD_CRASH_WEBHOOK || undefined;
		this.featureWebhook = process.env.DISCORD_USER_FEATURE_REPORT_WEBHOOK?.trim() || BUILD_FEATURE_WEBHOOK || undefined;

		// User-initiated feedback works regardless of crash-report consent (it's an explicit
		// action), so register it even when automatic crash hooks aren't installed.
		this.clientEmitter.on('SubmitFeedback', async ({ id, type, message, includeLogs, files = [], discord }) => {
			// From any device: whatever it sent, it gets an answer.
			const added = [files].flat().slice(0, MOST_ATTACHED).flatMap((file) => {
				const data = Buffer.from(String(file?.data ?? ''), 'base64');
				return reportFile(String(file?.name), data) ?? reportPicture('Added by the person', nativeImage.createFromBuffer(data)) ?? [];
			});
			this.messageHandler.sendMessage('FeedbackSent', await this.submitFeedback(type, message, includeLogs, undefined, added, discord), id);
		});

		// Frontend errors are always logged here; reporting is gated inside report().
		this.clientEmitter.on('FrontendError', (data) => this.handleFrontendError(data));

		if (!this.webhook) {
			this.log.info('Crash reporting unavailable (no webhook baked in or set)');
			return;
		}

		this.log.info('Crash reporting available — reports sent when user consents');
		this.installHooks();
	}

	private hasConsent(): boolean {
		return this.store.get('settings.froggi.crashReportsEnabled') === true;
	}

	private installHooks() {
		// uncaughtException + unhandledRejection, handled safely by electron-log.
		this.rootLog.catchErrors({
			showDialog: false,
			onError: (error: Error) => {
				void this.report(error, 'Uncaught exception');
			},
		});

		// Renderer / GPU / utility process crashes.
		this.app.on('render-process-gone', (_event, _webContents, details) => {
			void this.report(
				new Error(`render-process-gone: reason=${details.reason} exitCode=${details.exitCode}`),
				'Renderer crash',
			);
		});
		this.app.on('child-process-gone', (_event, details) => {
			void this.report(
				new Error(`child-process-gone: type=${details.type} reason=${details.reason} exitCode=${details.exitCode}`),
				'Child process crash',
			);
		});
	}

	/** Public so services can report handled-but-notable errors: errorReporter.report(err, 'Bingo peer'). */
	async report(error: unknown, context: string): Promise<void> {
		if (!this.webhook || !this.hasConsent()) return;

		try {
			const err = error instanceof Error ? error : new Error(String(error));
			const stack = this.scrub(err.stack || err.message || 'Unknown error');
			const signature = `${context}:${stack.split('\n').slice(0, 2).join('|')}`;

			// Dedupe identical errors and cap volume so a crash loop can't flood the channel.
			if (this.sentSignatures.has(signature)) return;
			if (this.sentCount >= this.maxPerSession) return;
			this.sentSignatures.add(signature);
			this.sentCount++;

			const payload = {
				username: 'Froggi Errors',
				embeds: [
					{
						title: `🐛 ${context}`,
						description: '```\n' + stack.slice(0, 1800) + '\n```',
						color: 15158332, // red
						fields: [
							{ name: 'Version', value: this.app.getVersion(), inline: true },
							{ name: 'OS', value: `${process.platform} ${os.release()}`, inline: true },
							{ name: 'Electron', value: process.versions.electron ?? 'n/a', inline: true },
						],
						timestamp: new Date().toISOString(),
					},
				],
			};

			// Attach the recent log tail as a file so the surrounding context comes with the error.
			const logTail = this.readLogTail();
			const form = new FormData();
			form.append('payload_json', JSON.stringify(payload));
			if (logTail) {
				form.append('files[0]', new Blob([logTail], { type: 'text/plain' }), 'froggi-log.txt');
			}

			const res = await fetch(this.webhook, { method: 'POST', body: form });
			if (!res.ok) this.log.warn(`Crash report POST failed: HTTP ${res.status}`);
		} catch (postErr) {
			// Never let the reporter throw — it must not become its own crash source.
			this.log.warn('Failed to send crash report:', postErr);
		}
	}

	/** User-submitted feature request or bug report. Always sends (explicit action) when a webhook exists. `discord` = their name there, only when they gave it for an answer. */
	async submitFeedback(type: 'feature' | 'bug', message: string, includeLogs: boolean, logOverride?: string, files: ReportFile[] = [], discord?: string): Promise<boolean> {
		const text = String(message ?? '').trim();
		if (!text) return false;
		const isBug = type === 'bug';
		const answerTo = String(discord ?? '').replace(/[`\s]+/g, ' ').trim().slice(0, 64);
		// Feature requests go to the feature webhook (falling back to the crash one if unset);
		// bug reports go to the crash/bug webhook.
		const webhook = isBug ? this.webhook : (this.featureWebhook || this.webhook);
		if (!webhook) {
			this.messageHandler.sendMessage('Notification', 'Feedback is unavailable in this build', NotificationType.Warning, 4000);
			return false;
		}
		try {
			const payload = {
				username: 'Froggi Feedback',
				embeds: [
					{
						title: isBug ? '🐛 Bug report' : '💡 Feature request',
						description: text.slice(0, 3500),
						color: isBug ? 15158332 : 3447003, // red / blue
						fields: [
							{ name: 'Version', value: this.app.getVersion(), inline: true },
							{ name: 'OS', value: `${process.platform} ${os.release()}`, inline: true },
							// As code: Discord takes the lines in _nova_ for italics.
							...(answerTo ? [{ name: 'Discord', value: `\`${answerTo}\``, inline: true }] : []),
						],
						timestamp: new Date().toISOString(),
					},
					// Each with what it is: a sketch must not be taken for the real thing.
					...files.flatMap(({ name, type }, i) => (type ? [{ title: name, image: { url: `attachment://picture-${i + 1}.${type}` } }] : [])),
				],
			};

			const form = new FormData();
			form.append('payload_json', JSON.stringify(payload));
			files.forEach(({ name, data, type }, i) => form.append(`files[${i + 1}]`, new Blob([new Uint8Array(data)], type && { type: `image/${type}` }), type ? `picture-${i + 1}.${type}` : name));
			// Logs only attach to bug reports (and only when opted in) — never feature requests.
			if (isBug && includeLogs) {
				const logTail = logOverride ?? this.readLogTail();
				if (logTail) form.append('files[0]', new Blob([logTail], { type: 'text/plain' }), 'froggi-log.txt');
			}

			const res = await fetch(webhook, { method: 'POST', body: form });
			if (res.ok) {
				this.messageHandler.sendMessage('Notification', 'Thanks! Your feedback was sent.', NotificationType.Success, 4000);
				return true;
			} else {
				this.messageHandler.sendMessage('Notification', 'Failed to send feedback', NotificationType.Danger, 4000);
				this.log.warn(`Feedback POST failed: HTTP ${res.status}`);
			}
		} catch (err) {
			this.log.warn('Failed to send feedback:', err);
			this.messageHandler.sendMessage('Notification', 'Failed to send feedback', NotificationType.Danger, 4000);
		}
		return false;
	}

	/** Log a frontend error always; report it only if it looks like a real issue (not noise). */
	private handleFrontendError(data: { message: string; stack?: string; source?: string; kind: string; device: string }) {
		const loc = data.source ? ` @ ${data.source}` : '';
		this.log.error(`Frontend ${data.kind} (${data.device})${loc}: ${data.message}${data.stack ? '\n' + data.stack : ''}`);

		if (!isReportableFrontendError(data.message, data.stack)) return;
		const err = new Error(`[${data.device}] ${data.message}`);
		if (data.stack) err.stack = data.stack;
		void this.report(err, `Frontend ${data.kind}`);
	}

	/** Bounded, scrubbed log tail for the current session. Public so MCP diagnostics tools can reuse it. */
	readLogTail(): string {
		return this.readLogSessions(1);
	}

	/**
	 * The last `count` app sessions (each starts at a "Starting app" line), scrubbed. Reads a bounded
	 * window from the end of the log — plus electron-log's rotated main.old.log when the current file
	 * is short — so older sessions may be cut. Empty string if unavailable.
	 */
	readLogSessions(count: number, maxBytes = count > 1 ? 2 * 1024 * 1024 : 256 * 1024): string {
		try {
			const file = this.rootLog.transports.file.getFile()?.path;
			if (!file || !fs.existsSync(file)) return '';
			let content = this.readTail(file, maxBytes);
			const old = file.replace(/\.log$/, '.old.log');
			if (Buffer.byteLength(content) < maxBytes && old !== file && fs.existsSync(old))
				content = this.readTail(old, maxBytes - Buffer.byteLength(content)) + content;

			// Crop to the last `count` sessions.
			let marker = content.length;
			for (let i = 0; i < count && marker > 0; i++) marker = content.lastIndexOf('Starting app', marker - 1);
			if (marker > 0) content = content.slice(content.lastIndexOf('\n', marker) + 1);
			else if (marker === -1) {
				// Oldest session start is beyond the window — drop the partial first line.
				const nl = content.indexOf('\n');
				if (nl !== -1) content = content.slice(nl + 1);
			}
			return this.scrub(content);
		} catch {
			return '';
		}
	}

	private readTail(file: string, maxBytes: number): string {
		const size = fs.statSync(file).size;
		const start = Math.max(0, size - maxBytes);
		const buf = Buffer.alloc(size - start);
		const fd = fs.openSync(file, 'r');
		try {
			fs.readSync(fd, buf, 0, buf.length, start);
		} finally {
			fs.closeSync(fd);
		}
		return buf.toString('utf8');
	}

	scrub = scrub;
}

const LONGEST_SIDE = 1600;
const BIG_PNG = 1.5 * 1024 * 1024; // four of them and a log still fit into one message

/** Drawn anew and not too large: what else stands in a picture's file (where a photo was taken) stays here. null = not a picture. */
export function reportPicture(name: string, image: NativeImage): ReportFile | null {
	if (image.isEmpty()) return null;
	const { width, height } = image.getSize();
	const fits = Math.max(width, height) <= LONGEST_SIDE ? image : image.resize(width > height ? { width: LONGEST_SIDE } : { height: LONGEST_SIDE });
	const png = fits.toPNG();
	if (!png.length) return null; // a line, not a picture
	return png.length < BIG_PNG ? { name, data: png, type: 'png' } : { name, data: fits.toJPEG(85), type: 'jpeg' };
}

/** A replay, an exported overlay or a text, as it is. null = none of these, empty or too big. */
export const reportFile = (name: string, data: Buffer): ReportFile | null => (reportFileKind(name) && data.length && data.length <= MOST_ATTACHED_BYTES ? { name: safeName(name), data } : null);

/** Takes out what says who somebody is, before anything leaves this computer. A log line must not have a name in its sentence:
 *  only the fields of printed objects are found here. */
export function scrub(text: string): string {
	const home = os.homedir(), user = os.userInfo().username;
	let out = text;
	if (home) out = out.split(home).join('~');
	// Not inside another word: "per" is in "percent". In an encoded address it stands right after %2F.
	if (user) out = out.replace(new RegExp(`(?<=^|[^\\p{L}\\p{N}]|%[\\dA-Fa-f]{2})${escapeRegExp(user)}(?![\\p{L}\\p{N}])`, 'gu'), '<user>');
	return withoutAccess(
		out
			.replace(/(\b(?:displayName|nametag|userId|uid|fbUid|p[12]Name)['"]?\s*:\s*)(?:'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`[^`\n]*`)/g, '$1<name>')
			.replace(/\b[A-Z][A-Z0-9]{0,6}#\d{1,5}\b/gi, '<code>') // Slippi connect codes, e.g. NOVA#123, as people type them too
			.replace(/\b(?!127\.0\.0\.1)\d{1,3}(?:\.\d{1,3}){3}\b/g, '<ip>') // IPv4, loopback stays for context
			.replace(/\b(?=[\da-f:]*::|(?:[\da-f]{1,4}:){5})[\da-f]{1,4}(?::[\da-f]{0,4}){2,7}\b/gi, '<ip>'),
	);
}

/** Takes passwords (older versions logged OBS's), links to this computer and private parts of addresses (older versions logged
 *  Discord's when it said no) out of a log. */
export const withoutAccess = (text: string): string =>
	text
		.replace(/(password['"]?\s*[:=]\s*)(?:'[^'\n]*'|"[^"\n]*"|[^\s,}]+)/gi, '$1<password>')
		.replace(/(\/set\/(?:station|p\/\d)\?)[^\s"'<>]+/g, '$1<private>') // a players' link: who has it can pick for them
		.replace(/[\w.-]+\.(?:ts\.net|ngrok(?:-free)?\.(?:app|dev|io))\b/gi, '<link>')
		.replace(/https?:\/\/[^\s"'<>]+/g, (address) => address.replace(/[^/?&=#]+/g, (part) => (looksRandom(part) ? '<private>' : part)));

/**
 * Filters out benign/expected frontend errors so they're logged but not reported.
 * Network blips, websocket disconnects, dev HMR, and browser noise aren't real bugs.
 */
function isReportableFrontendError(message: string, stack?: string): boolean {
	const m = (message || '').toLowerCase();
	if (!m) return false;
	const ignore = [
		'websocket', 'ws closed', 'connection closed', 'socket',
		'network', 'failed to fetch', 'load failed', 'networkerror',
		'dynamically imported module', // dev HMR
		'resizeobserver loop',          // benign browser warning
		'aborterror', 'the operation was aborted', 'the user aborted',
	];
	if (ignore.some((s) => m.includes(s))) return false;

	const s = stack || '';
	// Browser-extension-injected errors aren't app bugs.
	if (/(chrome|moz|safari)-extension:\/\//.test(s)) return false;
	// Real app errors have a stack referencing a bundled file (http(s):// or file://).
	// Console-typed / eval'd errors only have <anonymous>/eval frames — don't report those.
	if (!/(https?:|file:)\/\//.test(s)) return false;

	return true;
}

/**
 * Standalone reporter for bootstrap failures that happen before the DI container
 * (and the ErrorReporter singleton) exist. Webhook + consent are passed in explicitly.
 */
export function reportStartupError(webhook: string | undefined, consented: boolean, error: unknown): void {
	if (!webhook || !consented) return;
	const err = error instanceof Error ? error : new Error(String(error));
	fetch(webhook, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			username: 'Froggi Errors',
			embeds: [{
				title: '🐛 Startup error',
				description: '```\n' + scrub(err.stack || err.message || 'Unknown').slice(0, 1800) + '\n```',
				color: 15158332,
				fields: [
					{ name: 'Version', value: electronApp?.getVersion?.() ?? 'n/a', inline: true },
					{ name: 'OS', value: `${process.platform} ${os.release()}`, inline: true },
				],
				timestamp: new Date().toISOString(),
			}],
		}),
	}).catch(() => { /* swallow — startup reporter must never throw */ });
}
