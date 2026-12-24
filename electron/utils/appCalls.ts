import type { IncomingMessage, ServerResponse } from 'http';
import { sentValues } from '../../frontend/src/lib/utils/appCall';
import type { FlowTokens } from '../../frontend/src/lib/models/types/flow';
import { visitorOf } from './deviceAccess';

const LARGEST = 64 * 1024, PER_SECOND = 5, GUESSES = 30, MINUTE = 60_000;

/** The card an address belongs to. */
export interface CalledCard { isOn: boolean; run: (values: FlowTokens) => void }

/** null = more than a call may have. */
const readBody = (req: IncomingMessage) =>
	new Promise<Buffer | null>((resolve, reject) => {
		const parts: Buffer[] = [];
		let size = 0;
		req.on('data', (part: Buffer) => {
			size += part.length;
			if (size > LARGEST) resolve(null);
			else parts.push(part);
		});
		req.on('end', () => resolve(Buffer.concat(parts)));
		req.on('error', reject);
	});

/** The fields of a form, if it is one. */
async function formOf(body: Buffer, type: string): Promise<Record<string, unknown> | undefined> {
	if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)\b/i.test(type)) return undefined;
	const fields: Record<string, unknown> = {};
	const form = await new Response(new Uint8Array(body), { headers: { 'Content-Type': type } }).formData().catch(() => null);
	form?.forEach((value, name) => typeof value === 'string' && (fields[name] = value));
	return fields;
}

/**
 * /in/<token>: another program starts a flow ("Another app calls"). The port can be on the internet (Tailscale, ngrok), so
 * the token is all that counts: it is never logged, and a wrong one gets the same answer as a page that isn't there.
 * No CORS headers: a website can't read an answer, and it can't know the token.
 */
export class AppCalls {
	private calls = new Map<string, number[]>();
	private wrong = new Map<string, number>();
	private since = 0;

	constructor(private readonly find: (token: string) => CalledCard | null, private readonly now: () => number = Date.now) {}

	/** `req.url` is what comes after /in. */
	async answer(req: IncomingMessage, res: ServerResponse) {
		const say = (status: number, body: object) => {
			if (res.headersSent) return;
			res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(status !== 200 && { Connection: 'close' }), ...(status === 429 && { 'Retry-After': '1' }) });
			res.end(JSON.stringify(body));
		};
		const notFound = () => say(404, { error: 'Not found' });
		const tooMany = () => say(429, { error: 'Too many calls' });
		try {
			const [path, query] = (req.url ?? '').split(/\?(.*)/s);
			const token = path.replace(/^\//, '');
			const { who } = visitorOf(req);
			if (this.now() - this.since > MINUTE) {
				this.since = this.now();
				this.wrong.clear();
				this.calls.clear();
			}
			if ((this.wrong.get(who) ?? 0) >= GUESSES) return tooMany();
			const card = this.find(token);
			if (!card) {
				// Not for this computer: a program with an old address must not shut out the others.
				if (!/^(127\.|::1$)/.test(who)) this.wrong.set(who, (this.wrong.get(who) ?? 0) + 1);
				return notFound();
			}
			if (!card.isOn || !/^(GET|POST)$/.test(req.method ?? '')) return notFound();
			const recent = (this.calls.get(token) ?? []).filter((at) => this.now() - at < 1000);
			if (recent.length >= PER_SECOND) return tooMany();
			this.calls.set(token, [...recent, this.now()]);
			const body = Number(req.headers['content-length'] ?? 0) > LARGEST ? null : await readBody(req);
			if (!body) return say(413, { error: 'More than 64 KB' });
			const type = req.headers['content-type'] ?? '', form = await formOf(body, type);
			card.run(sentValues(/^multipart/i.test(type) ? '' : body.toString('utf8'), form, Object.fromEntries(new URLSearchParams(query))));
			say(200, { ok: true });
		} catch {
			say(400, { error: 'Could not read it' }); // hung up halfway
		}
	}
}
