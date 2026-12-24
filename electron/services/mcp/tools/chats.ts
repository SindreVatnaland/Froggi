import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import type { McpCaller } from '../mcpTokens';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });

/** Which file of this computer a tool may take. The bare name of an attached file is found for the chat it is attached to (the window's),
 *  and nobody away from the computer gets a file of it. */
export function fileOf(caller: McpCaller, filePath?: string, picker?: boolean): { filePath?: string; picker?: boolean } | { error: string } {
	if (caller === 'phone' && (filePath || picker)) return { error: "The chat on a phone can't use files of the computer. Use a url, or have it done in the chat at the computer." };
	return { filePath: (caller === 'window' && filePath && mcpContext.chatService?.attachedFile(filePath)?.file) || filePath, picker };
}

/** Only for the chat inside Froggi (mcpServerService): a connected AI app can't read what was said there. */
export function registerChatTools(server: McpServer) {
	server.registerTool(
		'get_attached_file',
		{
			description: 'What a file the user attached to this chat looks like: a small picture of an image, four moments of a video, or the letters of a font. The original is kept whole; use it by giving its name as filePath to add_overlay_image, add_overlay_font or set_asset_pack_slot.',
			inputSchema: { name: z.string().describe('As in the [Attached: …] line') },
		},
		async ({ name }) => {
			const [, mimeType, data] = /^data:(image\/(?:png|jpeg));base64,(.+)$/.exec(mcpContext.chatService!.attachedFile(name)?.picture ?? '') ?? [];
			return data ? { content: [{ type: 'image' as const, data, mimeType }] } : error(`Nothing called "${name}" is attached to this chat`);
		},
	);
	server.registerTool(
		'list_chats',
		{
			description: 'The user\'s other chats in this panel, with any AI, newest first. ONLY when they ask about another chat ("what did we decide yesterday?"), never on your own. Read one with get_chat.',
			inputSchema: { search: z.string().optional().describe('Only chats with these words in them') },
		},
		async ({ search }) => text(await mcpContext.chatService!.otherChats(search)),
	);
	server.registerTool(
		'get_chat',
		{ description: 'What was said in another chat (id from list_chats). ONLY when the user asks about it.', inputSchema: { chatId: z.string() } },
		async ({ chatId }) => {
			const chat = await mcpContext.chatService!.readChat(chatId);
			return chat ? text(chat) : error(`No chat "${chatId}", see list_chats`);
		},
	);
}
