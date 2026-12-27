import type { ChatNote } from '../../../frontend/src/lib/models/types/chat';
import { mcpContext } from '../mcp/mcpContext';
import type { SqliteChats } from '../sqlite/sqliteChats';

const MOST_NOTES = 50;
const LONGEST = 300;
const MOST_NAMES = 12;
/** Titles can be somebody else's (a shared overlay), so they stay words in quotes. */
const named = (what: string, names: string[]) => names.length && `- ${what}: ${names.slice(0, MOST_NAMES).map((name) => JSON.stringify(name.slice(0, 60))).join(', ')}${names.length > MOST_NAMES ? ` and ${names.length - MOST_NAMES} more` : ''}`;
const orNothing = async <T>(read: () => Promise<T>) => read().catch(() => undefined);

export const MAINS = "SELECT my_character AS name, count(*) AS n, sum(count(*)) OVER () AS every FROM my_games WHERE my_character IS NOT NULL AND kind <> 'warm_up' GROUP BY my_character ORDER BY n DESC";

/** Which characters the person played most, out of the games Froggi has read. */
async function mains(): Promise<string | undefined> {
	const found = (await mcpContext.historyService?.query(MAINS, 3)) as { rows?: { name: string; n: number; every: number }[] } | undefined;
	const rows = found?.rows?.filter(({ n, every }) => n / every > 0.1) ?? [];
	return rows.length ? `- They play ${rows.map(({ name, n, every }) => `${name} (${Math.round((n / every) * 100)} % of their games)`).join(', ')}` : undefined;
}

/** What the chat remembers about the person: short notes the AI wrote down, for every AI the same, until they press Forget. */
export class ChatMemory {
	private notes: ChatNote[] = [];
	private loaded: Promise<void> | null = null;
	private highest = 0; // a number the AI saw never becomes another note's

	constructor(private readonly chats: SqliteChats, private readonly changed: (notes: ChatNote[], forgotten: boolean) => void) {}

	async all(): Promise<ChatNote[]> {
		this.loaded ??= this.chats.notes().then((notes) => void (this.notes = notes));
		await this.loaded.catch(() => (this.loaded = null)); // the next question tries again
		return this.notes;
	}

	/** Throws in words for the AI. */
	async add(text: string): Promise<ChatNote> {
		const words = text.replace(/\s+/g, ' ').trim();
		if (!words || words.length > LONGEST) throw new Error(`One fact in one sentence, up to ${LONGEST} characters`);
		const notes = await this.all();
		const same = notes.find((note) => note.text.toLowerCase() === words.toLowerCase());
		if (same) return same;
		if (notes.length >= MOST_NOTES) throw new Error(`There are ${MOST_NOTES} notes already. Forget one that no longer counts first`);
		this.highest = Math.max(this.highest, ...notes.map(({ id }) => Number(id) || 0)) + 1;
		const note = { id: String(this.highest), text: words, at: Date.now() };
		await this.chats.saveNote(note);
		this.changed((this.notes = [...this.notes, note]), false);
		return note;
	}

	async forget(id: string): Promise<ChatNote | undefined> {
		const note = (await this.all()).find((n) => n.id === id);
		if (!note) return undefined;
		await this.chats.deleteNote(id);
		this.highest = Math.max(this.highest, Number(id) || 0);
		this.changed((this.notes = this.notes.filter((n) => n.id !== id)), true);
		return note;
	}

	private facts: string | null = null;
	/** For the AI's rules: what Froggi can see itself, and the notes as they are now. */
	words(): string | Promise<string> {
		const all = () => [this.facts, ...this.notes.map(({ id, text }) => `- [note ${id}] ${text}`)].filter(Boolean).join('\n');
		return this.facts === null ? this.look().then(all) : all();
	}

	/** Ahead of a question (the chat was opened, an answer is done), so that one doesn't wait for it. */
	async look() {
		const overlays = await orNothing(async () => Object.values((await mcpContext.overlayStore?.getOverlays()) ?? {}).filter((o) => !o.isDemo && !o.deletedAt).map((o) => o.title));
		const flows = await orNothing(async () => (mcpContext.flowService?.getFlows() ?? []).map((f) => f.name));
		const played = await orNothing(mains);
		await this.all();
		this.facts = [played, named('Their overlays', overlays ?? []), named('Their flows', flows ?? [])].filter(Boolean).join('\n');
	}
}
