import fs from 'fs';
import path from 'path';
import type { ChatFile, ChatMessage, ChatPart } from '../../../frontend/src/lib/models/types/chat';
import { fileProblem } from '../../../frontend/src/lib/utils/overlayFiles';
import { safeName } from '../../utils/froggiFile';

type FilePart = Extract<ChatPart, { kind: 'file' }>;

/**
 * What the person attached, one folder per chat: the file itself, and in `look` the small picture of it that an AI gets
 * to see. The AI only knows a file's name; the tools that use one take the whole original from here.
 */
export class ChatFiles {
	constructor(private folder: string) {}

	/** Always one chat's own folder, whatever the id: `remove` takes it away with everything in it. */
	private folderOf = (chat: string) => path.join(this.folder, chat.replace(/[^\w-]/g, '_') || '_');

	/** Keeps a copy, so it stays usable when the original is moved or was only copied from somewhere. Throws in words for the person. */
	add(chat: string, { name, about, picture, path: from, data }: ChatFile): FilePart {
		const folder = this.folderOf(chat);
		const { name: base, ext } = path.parse(safeName(name));
		let free = `${base}${ext}`;
		for (let n = 2; fs.existsSync(path.join(folder, free)); n++) free = `${base}-${n}${ext}`;
		const content = from ? null : Buffer.from(data ?? '', 'base64');
		let bytes: number;
		try {
			bytes = content ? content.length : fs.statSync(from!).size;
		} catch {
			throw new Error(`"${name}" isn't there anymore. Attach it again.`);
		}
		const problem = fileProblem(name, bytes);
		if (problem) throw new Error(problem);
		fs.mkdirSync(path.join(folder, 'look'), { recursive: true });
		if (content) fs.writeFileSync(path.join(folder, free), content);
		else fs.copyFileSync(from!, path.join(folder, free));
		fs.writeFileSync(path.join(folder, 'look', free), picture);
		return { kind: 'file', name: free, about, picture };
	}

	/** Where an attached file is. Only by its bare name. */
	find(chat: string, name: string): string | null {
		const file = path.join(this.folderOf(chat), name);
		return name === path.basename(name) && fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
	}

	/** What it looks like (data URL). */
	look(chat: string, name: string): string | undefined {
		return this.find(chat, name) ? fs.readFileSync(path.join(this.folderOf(chat), 'look', name), 'utf8') : undefined;
	}

	/** An older chat with its pictures again: the database only has the names. */
	withPictures(chat: string, messages: ChatMessage[]): ChatMessage[] {
		return messages.map(({ from, parts }) => ({ from, parts: parts.map((part) => (part.kind === 'file' ? { ...part, picture: this.look(chat, part.name) } : part)) }));
	}

	remove(chat: string) {
		fs.rmSync(this.folderOf(chat), { recursive: true, force: true });
	}
}

/** For the AI, in front of the person's words. */
export const attachedLine = (files: FilePart[]) =>
	files.length ? `[Attached: ${files.map(({ name, about }) => `"${name}" (${about})`).join('; ')}. Look at one with get_attached_file. To use the original, give its name as filePath.]` : '';
