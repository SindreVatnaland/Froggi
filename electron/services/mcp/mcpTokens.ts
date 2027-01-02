import type { OwnChat } from '../chat/web';
import { createHash, randomBytes, randomUUID } from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { inject, singleton } from 'tsyringe';
import type Store from 'electron-store';
import { CHAT_AIS } from '../../../frontend/src/lib/models/types/chat';
import type { McpApp, McpConnection } from '../../../frontend/src/lib/models/types/mcp';

/**
 * Tokens for the MCP server: every connected AI app has its own, made in Settings → AI assistant, revocable there.
 * Only a SHA-256 of the token is stored (it is 256 random bits, so no salt needed): a token is handed over once, when
 * it is made. Kept outside settings.froggi, which is broadcast to every remote client.
 */
type StoredToken = McpConnection & { hash: string };
/** Who asks: the chat in Froggi's window (it also has the added servers, earlier chats and attached files), the chat on a phone
 *  (no files of this computer at all), or a connected AI app. */
export type McpCaller = 'window' | 'phone' | 'app';
export interface Asker {
	caller: McpCaller;
	/** When the person wrote what is being answered (ms): a picture made after that has no yes yet. Infinity = only the other app's own AI knows. */
	askedAt: number;
	/** What they attached to that very chat, by its bare name: the file itself, and what it looks like, small and large (data URLs). */
	attached: (name: string) => { read: () => Buffer; file: () => string; picture?: string; large?: string } | null;
	/** Froggi's own chat it answers in. */
	chat?: OwnChat;
}
/** What the person calls it. */
export const nameOf = ({ chat }: Asker) => (chat ? CHAT_AIS[chat.ai].name : 'Your AI');
export const ANOTHER_APP: Asker = { caller: 'app', askedAt: Infinity, attached: () => null };
const KEY = 'mcp.tokens';
const USED_EVERY_MS = 60_000; // lastUsedAt is saved at most once a minute per app

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const isTokenList = (value: unknown): value is StoredToken[] => Array.isArray(value);

@singleton()
export class McpTokens {
	private temporaryHashes = new Map<string, Asker>();
	/** Told when the list changed (a new / revoked / newly used connection). */
	onChange: () => void = () => {};

	constructor(@inject('ElectronStore') private store: Pick<Store, 'get' | 'set'>) {}

	private read(): StoredToken[] {
		const value = this.store.get(KEY);
		return isTokenList(value) ? value : [];
	}

	private write(tokens: StoredToken[]) {
		this.store.set(KEY, tokens);
		this.onChange();
	}

	list(): McpConnection[] {
		return this.read().map(({ hash: _hash, ...connection }) => connection);
	}

	/** Makes a connection and returns its token: the only time the token exists in readable form. */
	create(app: McpApp): string {
		const token = `frg_${randomBytes(32).toString('base64url')}`;
		this.write([...this.read(), { id: randomUUID(), app, createdAt: new Date().toISOString(), lastUsedAt: null, client: null, hash: hashToken(token) }]);
		return token;
	}

	/** For one answer of a chat inside Froggi: only in memory, never stored or listed, gone after `end`. */
	temporary(caller: 'window' | 'phone' = 'window', attached: Asker['attached'] = () => null, chat?: OwnChat): { token: string; end: () => void } {
		const token = `frg_${randomBytes(32).toString('base64url')}`;
		const hash = hashToken(token);
		this.temporaryHashes.set(hash, { caller, askedAt: Date.now(), attached, chat });
		return { token, end: () => void this.temporaryHashes.delete(hash) };
	}

	askerOf(token: string): Asker {
		return this.temporaryHashes.get(hashToken(token)) ?? ANOTHER_APP;
	}

	/** Works from the app's next request: every request is checked. */
	revoke(id: string) {
		this.write(this.read().filter((t) => t.id !== id));
	}

	/** Is this token valid? Notes when it was used and what the app calls itself. */
	use(token: string, client?: string): boolean {
		const hash = hashToken(token);
		if (this.temporaryHashes.has(hash)) return true;
		const tokens = this.read();
		const found = tokens.find((t) => t.hash === hash);
		if (!found) return false;
		const stale = !found.lastUsedAt || Date.now() - Date.parse(found.lastUsedAt) >= USED_EVERY_MS;
		if (stale || (client && client !== found.client)) {
			found.lastUsedAt = new Date().toISOString();
			if (client) found.client = client;
			this.write(tokens);
		}
		return true;
	}
}

/** JSON-RPC code of a refused request (-32000 and -32001 already mean something else in the MCP SDK). */
export const NO_ACCESS_CODE = -32003;
// The name goes last: Claude Code blanks out words of the address ("froggi") in errors.
export const NO_ACCESS = 'No valid token: this app was revoked, or connected before tokens were needed. Add it again under Settings → AI assistant → "Connect an AI app" in Froggi.';

const clientName = (body: unknown): string | undefined => {
	const message = body as { method?: unknown; params?: { clientInfo?: { name?: unknown } } } | undefined;
	const name = message?.method === 'initialize' ? message.params?.clientInfo?.name : undefined;
	return typeof name === 'string' && name.trim() ? name.trim().slice(0, 40) : undefined;
};

/**
 * Lets a request through only with a valid token: in the address (/froggi/mcp/<token>, works in every app) or as
 * `Authorization: Bearer <token>`. A refusal is a normal JSON-RPC error answering the request's own id, so every app
 * shows its text. As a 401 / 403 it would send people to a login Froggi doesn't have (Claude Code: "Needs
 * authentication"). `res.locals.asker` = who asks (Asker).
 */
export const requireToken = (tokens: McpTokens) => (req: Request, res: Response, next: NextFunction) => {
	const inAddress: unknown = req.params.token;
	const token = typeof inAddress === 'string' ? inAddress : /^Bearer\s+(\S+)$/i.exec(req.headers.authorization ?? '')?.[1];
	if (token && tokens.use(token, clientName(req.body))) {
		res.locals.asker = tokens.askerOf(token);
		return next();
	}
	const id = (req.body as { id?: unknown } | undefined)?.id;
	res.json({ jsonrpc: '2.0', id: typeof id === 'string' || typeof id === 'number' ? id : null, error: { code: NO_ACCESS_CODE, message: NO_ACCESS } });
};

/** The Claude Desktop extension (.mcpb = zip) with this install's own token in its manifest. */
export function extensionWithToken(mcpb: Uint8Array, token: string): Uint8Array {
	const files = unzipSync(mcpb);
	const manifest = JSON.parse(strFromU8(files['manifest.json']));
	manifest.server.mcp_config.env.FROGGI_MCP_TOKEN = token;
	return zipSync({ ...files, 'manifest.json': strToU8(JSON.stringify(manifest, null, 2)) });
}
