import fs from 'fs';
import path from 'path';
import type { ChatFile, ChatMessage, ChatPart } from '../../../frontend/src/lib/models/types/chat';
import { attachProblem } from '../../../frontend/src/lib/utils/reportFiles';
import { safeName } from '../../utils/froggiFile';

export type FilePart = Extract<ChatPart, { kind: 'file' }>;

/** A name that no other file has: every photo taken on an iPhone is called "image.jpg". */
export function freeName(name: string, taken: (name: string) => boolean): string {
	const { name: base, ext } = path.parse(safeName(name));
	let free = `${base}${ext}`;
	for (let n = 2; taken(free); n++) free = `${base}-${n}${ext}`;
	return free;
}

/**
 * What the person attached, one folder per chat: the file itself, in `look` the small picture of it that an AI gets
 * to see, and in `large` an image as it goes along with a report. The AI only knows a file's name; the tools that use one
 * take the whole original from here.
 */
export class ChatFiles {
	constructor(private folder: string) {}

	/** Always one chat's own folder, whatever the id: `remove` takes it away with everything in it. */
	private folderOf = (chat: string) => path.join(this.folder, chat.replace(/[^\w-]/g, '_') || '_');

	/** Keeps a copy, so it stays usable when the original is moved or was only copied from somewhere. Throws in words for the person. */
	add(chat: string, { name, about, picture, large, path: from, data }: ChatFile): FilePart {
		const folder = this.folderOf(chat);
		const free = freeName(name, (taken) => fs.existsSync(path.join(folder, taken)));
		const content = from ? null : Buffer.from(data ?? '', 'base64');
		let bytes: number;
		try {
			bytes = content ? content.length : fs.statSync(from!).size;
		} catch {
			throw new Error(`"${name}" isn't there anymore. Attach it again.`);
		}
		const problem = attachProblem(name, bytes);
		if (problem) throw new Error(problem);
		for (const pictures of ['look', 'large']) fs.mkdirSync(path.join(folder, pictures), { recursive: true });
		if (content) fs.writeFileSync(path.join(folder, free), content);
		else fs.copyFileSync(from!, path.join(folder, free));
		if (picture) fs.writeFileSync(path.join(folder, 'look', free), picture);
		if (large) fs.writeFileSync(path.join(folder, 'large', free), large);
		return { kind: 'file', name: free, about, picture };
	}

	/** Where an attached file is. Only by its bare name. */
	find(chat: string, name: string): string | null {
		const file = path.join(this.folderOf(chat), name);
		return name === path.basename(name) && fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
	}

	/** What it looks like (data URL). */
	look(chat: string, name: string, size: 'look' | 'large' = 'look'): string | undefined {
		const look = path.join(this.folderOf(chat), size, name);
		return this.find(chat, name) && fs.existsSync(look) ? fs.readFileSync(look, 'utf8') : undefined;
	}

	/** An older chat with its pictures again: the database only has the names. */
	withPictures(chat: string, messages: ChatMessage[]): ChatMessage[] {
		return messages.map(({ from, parts }) => ({ from, parts: parts.map((part) => (part.kind === 'file' ? { ...part, picture: this.look(chat, part.name) } : part)) }));
	}

	remove(chat: string) {
		fs.rmSync(this.folderOf(chat), { recursive: true, force: true });
	}
}

/** For the AI, in front of the person's words. On a phone nothing is built with them. */
export const attachedLine = (files: FilePart[], phone = false) =>
	files.length ? `[Attached: ${files.map(({ name, about }) => `"${name}" (${about})`).join('; ')}. Look at one with get_attached_file.${phone ? '' : ' To use the original, give its name as filePath.'}]` : '';
