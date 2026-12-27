import { inject, singleton } from 'tsyringe';
import type { ChatNote, ChatSummary } from '../../../frontend/src/lib/models/types/chat';
import { ChatEntity } from './entities/chat/chatEntity';
import { ChatNoteEntity } from './entities/chat/chatNoteEntity';
import { SqliteOrm } from './initiSqlite';

/** The chats in Froggi's panel and what it remembers about the person, kept on this computer until the person deletes them. */
@singleton()
export class SqliteChats {
	constructor(@inject(SqliteOrm) private sqlite: SqliteOrm) {}

	private async repo() {
		await this.sqlite.initializing;
		return this.sqlite.getRepository(ChatEntity);
	}

	/** Newest first, without what was said. */
	async list(): Promise<ChatSummary[]> {
		return (await this.repo()).find({ select: { id: true, title: true, ai: true, updatedAt: true }, order: { updatedAt: 'DESC' } });
	}

	/** Newest first, with everything that was said. */
	async all(): Promise<ChatEntity[]> {
		return (await this.repo()).find({ order: { updatedAt: 'DESC' } });
	}

	async get(id: string): Promise<ChatEntity | null> {
		return (await this.repo()).findOneBy({ id });
	}

	async save(chat: ChatEntity) {
		await (await this.repo()).save(chat);
	}

	async delete(id: string) {
		await (await this.repo()).delete({ id });
	}

	private async noteRepo() {
		await this.sqlite.initializing;
		return this.sqlite.getRepository(ChatNoteEntity);
	}

	/** Oldest first. */
	async notes(): Promise<ChatNote[]> {
		return (await this.noteRepo()).find({ order: { at: 'ASC' } });
	}

	async saveNote(note: ChatNote) {
		await (await this.noteRepo()).save(note);
	}

	async deleteNote(id: string) {
		await (await this.noteRepo()).delete({ id });
	}
}
