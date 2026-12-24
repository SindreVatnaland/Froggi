import { nativeImage } from 'electron';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MOST_ATTACHED } from '../../../../frontend/src/lib/utils/reportFiles';
import { sketchPicture } from '../../../utils/sketchPicture';
import { mcpContext } from '../mcpContext';
import type { Asker } from '../mcpTokens';
import { keepPicture } from '../reportPictures';
import { windowPicture } from '../windowPicture';

const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });

/** For the tools that send a report. Another app has no files that were attached here. */
export const attachedInput = ({ caller }: Asker) => ({
	pictures: z.array(z.string()).max(MOST_ATTACHED).optional().describe('Ids of pictures they have seen in this conversation (show_report_picture, a screenshot tool).'),
	...(caller !== 'app' && {
		files: z.array(z.string()).max(MOST_ATTACHED).optional().describe('Names of other files they attached to this chat, as in the [Attached: …] line: a replay (.slp) of a game that was counted wrong, an exported overlay (.froggi), a text. They go out as they are, with the names and codes in them: say so when you ask.'),
	}),
});

/** What an AI draws on: Froggi's own paper and ink. Also around a body with a margin, or it would be see-through there. */
const PAPER = `<!doctype html><meta charset="utf-8"><style>html { display: flow-root; min-height: 100vh; background: #fbf0e5; } body { margin: 0; padding: 24px; min-height: 100vh; box-sizing: border-box; color: #450d21; font: 16px/1.4 system-ui, sans-serif; }</style>`;

const HOW = {
	sketch: `"sketch": you draw how their wish could look, so that Froggi's developer sees what they mean. html = HTML or SVG with inline styles and a <style> (colors and sizes on body, not on :root); scripts, links, addresses and web fonts do nothing, CSS animations are shown at their end. A page of Froggi has the background #fbf0e5, text #450d21, thin lines #c4acaa, #f9c22e for what stands out, small corners, no shadows. Draw something for an overlay on a dark picture of a game. Simple and readable, made-up names (Nova, Kite). Look at the result and correct it before you ask them.`,
	screen: `"screen": Froggi's window as they have it open now, for something that looks or works wrong. Passwords and links are painted over, names are not: tell them when there are any.`,
	attached: `"attached": a photo or an image they attached to this chat, by its name.`,
};

export function registerReportPictureTools(server: McpServer, { caller, attached }: Asker) {
	// On a phone nobody sees the computer's window, and another app has no files that were attached here.
	const ways = (caller === 'window' ? ['sketch', 'screen', 'attached'] : caller === 'app' ? ['sketch', 'screen'] : ['sketch', 'attached']) as [keyof typeof HOW, ...(keyof typeof HOW)[]];
	server.registerTool(
		'show_report_picture',
		{
			description: `A picture for a feature request or a bug report. Shows it to them and gives you its id for submit_feature_request or submit_crash_report. Nothing is sent by it.\n${ways.map((way) => `- ${HOW[way]}`).join('\n')}\nAn overlay as it is now: capture_overlay_screenshot. Its answer has such an id too.`,
			inputSchema: {
				from: z.enum(ways),
				html: z.string().max(60_000).optional().describe('Only for "sketch".'),
				width: z.number().int().min(320).max(1600).default(960).describe('Of the sketch, in px.'),
				height: z.number().int().min(200).max(1600).default(600),
				...(caller !== 'app' && { name: z.string().optional().describe('Only for "attached": as in the [Attached: …] line.') }),
			},
		},
		async ({ from, html, width, height, name }) => {
			let kept: ReturnType<typeof keepPicture>;
			if (from === 'sketch') {
				if (!html?.trim()) return error('Give the drawing as html.');
				kept = keepPicture('Sketch by the AI', await sketchPicture(PAPER + html, width, height));
			} else if (from === 'screen') {
				const taken = await windowPicture(mcpContext.mainWindow!);
				if ('error' in taken) return error(taken.error);
				kept = keepPicture("Froggi's window", Buffer.from(taken.png, 'base64'));
			} else {
				const found = attached(String(name));
				if (!found) return error(`Nothing called "${name}" is attached to this chat.`);
				// As the page drew it: upright, and also a GIF, WebP or SVG. A phone sends it like that; a file from before there was a large one is taken as it is.
				const drawn = (url = '') => keepPicture('Attached by the person', nativeImage.createFromDataURL(url));
				kept = drawn(found.large) ?? keepPicture('Attached by the person', nativeImage.createFromBuffer(found.read())) ?? drawn(found.picture);
			}
			if (!kept) return error('That is no picture Froggi can send. A replay, an exported overlay or a text goes along by its name (files).');
			return {
				content: [
					{ type: 'image' as const, data: kept.data.toString('base64'), mimeType: `image/${kept.type}` },
					{ type: 'text' as const, text: `${caller === 'app' ? "Not every app shows people a tool's pictures: ask whether they see it, else say in words what is in it before you ask for their yes." : 'They see this picture now.'} Its id: ${kept.id}. Nothing is sent yet.` },
				],
			};
		},
	);
}
