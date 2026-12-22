import { inject, singleton } from 'tsyringe';
import type { ChatSummary } from '../../../frontend/src/lib/models/types/chat';
import { ChatEntity } from './entities/chat/chatEntity';
import { SqliteOrm } from './initiSqlite';

/** The chats in Froggi's panel, kept on this computer until the person deletes them. */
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
}
