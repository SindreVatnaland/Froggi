import { nativeImage } from 'electron';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { ANOTHER_APP, type Asker } from '../mcpTokens';
import { fileOf } from './chats';
import { closeUpSheet, ON_A_SHEET, OWN_PACKS_SHOWN, packsSheet } from '../../../utils/closeUpSheet';
import { overlayPicture } from '../../../utils/overlayPicture';
import { asSuggested, BUILTIN_ASSET_PACKS, CROP_RATIO, framedSkin, resolvePack, type Crop } from '../../../../frontend/src/lib/models/types/assetPack';
import { LiveStatsScene } from '../../../../frontend/src/lib/models/enum';
import { MELEE_CHARACTER_SKINS } from '../../../../frontend/src/lib/models/constants/meleeCharacterSkins';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });

/** How Froggi's own close-ups were made (measured on all of them), for the AI to do the same. */
const CLOSE_UP_GUIDE = `How Froggi's own close-ups are made, so that every character looks equally big. Frame the same way, unless the person wants something else:
- The whole face comes first: eyes, nose, mouth, a beak or snout to its tip, the cheeks of round ones. Nothing of it is cut, in any costume. Keep it in the middle 80 % of the frame's width: a high element is narrower and shows only that much.
- The head is high: about 6 % of the frame's height is free above it.
- Side to side the middle of the HEAD is the middle of the frame, not the middle of the body, a tail or a sword.
- The head's height, from its top (hair, ears, crest, hat or crown included) to the chin, in % of the frame's height: Captain Falcon, Ganondorf 33. Link, Sheik 41. Marth, Roy, Zelda, Samus, Young Link 44. Peach, Fox, Dr. Mario 51. Mario, Donkey Kong, Mewtwo 58. Yoshi, Falco, Luigi 61. Bowser 67. A chin that is hidden: the lower edge of the helmet, mask or cheek (Samus: only the helmet, not her shoulders).
- Small ones (Kirby, Jigglypuff, Pikachu, Pichu, Ness, Ice Climbers, Mr. Game & Watch) are nearly whole, with the feet cut: the frame is about 90 % as high as the character, ears and hat included, a tail not. One that leaps or lies is low and wide: about 105 % then.
- No empty room below: the frame's lower edge goes through the body. Somebody who flies or lies can't always do that. Then the face and the size of the head decide.
- What a high element shows follows from the frame by itself: more of the body, or the character larger. Feet may show there.
How to: on the grid read the top of the head, the chin and the middle of the head (it counts from the picture's lower left corner, as the frame does). height = the head's height / its share, bottom = top of the head + 0.06 x height - height, middle = the middle of the head. Suggest them, then look at the picture you get back, compare it with Froggi's own beside it, and correct what is off: a face that is cut, a head that is lower, larger or smaller. One character alone is drawn twice as large: do that for a wide picture with a small head. A character that looks away in the person's picture: frame the head and tell them. One frame counts for all costumes, so choose one that is right for each; if a costume's picture stands somewhere else, tell the person which one to replace. Then take the next characters, until all are done.`;

const FRAME = `A frame is [middle, bottom, height] in the pixels of the picture on the grid (costume 0's, or the person's own first one), measured from its lower left corner; its width is ${CROP_RATIO} x height, and a smaller height = the character bigger. The same frame counts for every costume; only beside a picture of the person's with another size do Froggi's pictures keep Froggi's frame.`;
const frames = <T extends z.ZodTypeAny>(closeUp: T) => z.array(z.object({ characterId: z.number().int().min(0).max(25), closeUp })).min(1).max(ON_A_SHEET);
const frame = z.tuple([z.number(), z.number(), z.number().positive()]);

const photo = async ({ page, width, height }: ReturnType<typeof packsSheet>) => {
	const { png } = await overlayPicture(page, { width, height }, { longSide: Math.max(width, height) });
	return { type: 'image' as const, data: nativeImage.createFromBuffer(png).toJPEG(90).toString('base64'), mimeType: 'image/jpeg' }; // a third of the PNG
};
/** Some of a pack's characters as a picture the AI can look at: as they are, or as it suggests them. */
const sheetOf = (packId: string, characterIds: number[], suggested = false) => {
	const packs = mcpContext.assetPackService!.getPacks();
	return photo(suggested ? closeUpSheet(packs.map(asSuggested), packId, characterIds, 'As you suggest it') : closeUpSheet(packs, packId, characterIds));
};

/** Which of the person's overlays show a pack, and how many of their Character elements show the whole picture instead of the close-up. */
const usedIn = async (packId: string) => {
	const overlays = Object.values(await mcpContext.overlayStore!.getOverlays()).filter((o) => !o.isDemo && !o.deletedAt);
	return overlays.flatMap(({ id, title, ...scenes }) => {
		const elements = Object.values(LiveStatsScene).flatMap((scene) => scenes[scene]?.layers ?? []).flatMap((layer) => layer.items).filter((item) => item.data?.assetPack === packId);
		return elements.length ? [{ overlayId: id, title, characterElements: elements.length, showWholePicture: elements.filter((item) => item.data.image?.objectFit !== 'crop').length }] : [];
	});
};

/** Sets frames, or only suggests them, and shows the AI what that looks like. */
const frameThem = async (packId: string, closeUps: { characterId: number; closeUp: Crop | null }[], suggest = false) => {
	for (const { characterId, closeUp } of closeUps) {
		const r = mcpContext.assetPackService!.setCrop(packId, characterId, closeUp, suggest);
		if ('error' in r) return error(r.error);
	}
	// They are there, also when the picture of them fails.
	const picture = await sheetOf(packId, closeUps.map((c) => c.characterId), suggest).catch(() => undefined);
	const done = suggest ? { suggested: closeUps.length, page: `/obs/overlay/assets?pack=${packId}` } : { set: closeUps.length };
	return { content: [...(picture ? [picture] : []), ...text({ ok: true, ...done, usedIn: await usedIn(packId) }).content] };
};

const TOTAL_SLOTS = MELEE_CHARACTER_SKINS.reduce((n, c) => n + c.skins.length, 0);

export function registerAssetPackReadTools(server: McpServer) {
	server.registerTool(
		'list_asset_packs',
		{
			description: 'Character asset packs: sets of character images (one per Melee character per skin/costume) used by the "Character" overlay elements (InGamePlayer1Character 6225, InGamePlayer2Character 6235, InGameCurrentPlayerCharacter 6215 — set payload.assetPack to a pack id). Built-in packs: stock icons (default), portraits, renders left (for Player 1) and right (for Player 2); nobody can change those, only a copy (create_asset_pack with fromPackId). Custom packs are made on Froggi → Stream → Overlays → Asset packs. Returns a PICTURE of every pack (Froggi\'s and the person\'s first ' + OWN_PACKS_SHOWN + ') with two characters, the whole body (image.objectFit "contain") and the close-up ("crop", what a new Character element starts with) in a wide and in a tall box (Froggi fits it to the box by itself): look at it before you choose for a player plate or a versus screen. And each pack with how many of the ' + TOTAL_SLOTS + ' character/skin slots are filled.',
			inputSchema: {},
		},
		async () => {
			const custom = mcpContext.assetPackService!.getPacks().filter((p) => !p.builtIn), picture = await photo(packsSheet(custom)).catch(() => undefined);
			const list = text([
				...BUILTIN_ASSET_PACKS.map((p) => ({ id: p.id, title: p.title, builtIn: true, filled: TOTAL_SLOTS })),
				...custom.map((p) => ({
					id: p.id,
					title: p.title,
					builtIn: false,
					fallback: p.fallback,
					copy: p.copy,
					filled: Object.values(p.slots).reduce((n, s) => n + Object.keys(s).length, 0),
					of: TOTAL_SLOTS,
				})),
			]);
			return { content: [...(picture ? [picture] : []), ...list.content] };
		},
	);

	server.registerTool(
		'get_asset_pack',
		{
			description: 'One asset pack in detail. For every Melee character (id, name) its costumes as "skin id name" (e.g. Fox "0 Default", "1 Red", the in-game characterColor): `own` = has a picture in this pack, `missing` = an empty slot, `froggis` = in a built-in pack or a copy of one: Froggi\'s picture shows. Skin 0 is required; missing skins fall back to that character\'s skin 0, missing characters to the pack\'s built-in fallback. `closeUp` is only there for characters with a picture or a frame of their own in this pack; all others are framed by Froggi. usedIn = the overlays with this pack; elements that show the whole picture need image.objectFit "crop" for close-ups. Use it to tell the user exactly which slots are still empty and which costume each slot is ("Marth, Blue is skin 2"), and guide them through Froggi → Stream → Overlays → Asset packs → the pack → click the slot to upload (or "Import folder" with <characterId>/<skinId>.png files).',
			inputSchema: {
				packId: z.string(),
				only: z.enum(['own', 'missing']).optional().describe('Only characters with pictures of their own (those to crop), or only those with empty slots'),
			},
		},
		async ({ packId, only }) => {
			const pack = mcpContext.assetPackService!.getPack(packId);
			if (!pack) return error(`No asset pack "${packId}" — see list_asset_packs`);
			const packs = mcpContext.assetPackService!.getPacks(), others = pack.builtIn || pack.copy ? 'froggis' : 'missing';
			const characters = MELEE_CHARACTER_SKINS.map((c) => {
				const costumes = c.skins.map((name, skinId) => ({ costume: `${skinId} ${name}`, own: !!pack.slots[c.id]?.[skinId] })), own = costumes.filter((s) => s.own).map((s) => s.costume);
				const closeUp = own.length || (!pack.builtIn && pack.crops?.[c.id]) ? resolvePack(packs, packId, c.id, framedSkin(pack, c.id)).crop ?? 'none: shown whole' : undefined;
				return { characterId: c.id, character: c.name, own, [others]: costumes.filter((s) => !s.own).map((s) => s.costume), closeUp };
			}).filter((c) => !only || (c as { own?: string[]; missing?: string[] })[only]?.length);
			return text({ id: pack.id, title: pack.title, builtIn: pack.builtIn, copy: pack.copy, fallback: pack.fallback, usedIn: await usedIn(packId), characters });
		},
	);

	server.registerTool(
		'get_asset_pack_close_ups',
		{
			description: `LOOK at up to ${ON_A_SHEET} characters of an asset pack and how overlays crop them. Returns a picture (each character's whole picture on a grid of its pixels with the frame in red, the close-up as overlays show it, in a high element and in every costume with a picture, and Froggi's own beside them as the example) and the instructions for framing them as well as Froggi's own. Use it when the person wants their characters cropped, closer, higher, centered or equally big ("crop my characters so they fit"), then suggest_asset_pack_close_ups. Go through all characters that have a picture of their own (get_asset_pack with only "own"), ${ON_A_SHEET} at a time; one alone is drawn twice as large.`,
			inputSchema: { packId: z.string(), characterIds: z.array(z.number().int().min(0).max(25)).min(1).max(ON_A_SHEET) },
		},
		async ({ packId, characterIds }) => {
			const service = mcpContext.assetPackService!, pack = service.getPack(packId);
			if (!pack) return error(`No asset pack "${packId}" — see list_asset_packs`);
			const now = characterIds.map((id) => ({ characterId: id, character: MELEE_CHARACTER_SKINS.find((c) => c.id === id)?.name, closeUp: resolvePack(service.getPacks(), packId, id, framedSkin(pack, id)).crop ?? 'none: shown whole', suggested: pack.suggested?.[id] }));
			return { content: [await sheetOf(packId, characterIds), ...text(`${CLOSE_UP_GUIDE}\n\n${pack.builtIn ? 'This pack comes with Froggi and never changes: to frame it differently, make a copy first (create_asset_pack with fromPackId).\n\n' : ''}The frames now${now.some((c) => c.suggested) ? ' (suggested = waits for the person\'s answer)' : ''}: ${JSON.stringify(now)}\nOverlays with this pack: ${JSON.stringify(await usedIn(packId))}`).content] };
		},
	);
}

export function registerAssetPackWriteTools(server: McpServer, asker: Asker = ANOTHER_APP) {
	server.registerTool(
		'create_asset_pack',
		{
			description: 'Create an empty custom asset pack (or duplicate an existing/built-in pack with fromPackId: the copy looks the same, and only what is changed in it differs from then on). Built-in packs never change, so to alter one, make a copy and set it (payload.assetPack) on the Character elements. Adding images is mostly a human job on Froggi → Stream → Overlays → Asset packs; you can add single images with set_asset_pack_slot.',
			inputSchema: {
				title: z.string().min(1).max(80).optional(),
				fromPackId: z.string().optional().describe('Duplicate this pack instead of starting empty'),
				fallback: z.enum(BUILTIN_ASSET_PACKS.map((p) => p.id) as [string, ...string[]]).optional().describe('Built-in pack used for characters missing from this pack'),
			},
		},
		async ({ title, fromPackId, fallback }) => {
			const service = mcpContext.assetPackService!;
			if (fromPackId) {
				const copy = service.duplicatePack(fromPackId);
				if ('error' in copy) return error(copy.error);
				if (title || fallback) service.updatePack(copy.id, { title, fallback });
				return text({ ok: true, packId: copy.id });
			}
			const pack = service.createPack(title ?? 'My character pack', fallback);
			return text({ ok: true, packId: pack.id });
		},
	);

	server.registerTool(
		'suggest_asset_pack_close_ups',
		{
			description: `Crop up to ${ON_A_SHEET} characters of a custom pack: suggest the frames of their close-ups. This is the way to do it, unless the person told you not to ask: nothing changes until they say yes. Froggi shows each one before and after on the pack's page, where they use it, drop it or ask you for something else. Call get_asset_pack_close_ups first: it shows the pictures and says how a good frame looks. ${FRAME} Suggest only what gets better. Returns a picture with your frames: look at it, and correct what is off by suggesting that character again, the new frame takes the old one's place. Then say in a sentence what changes, and link the page you get back. A yes in the chat: set_asset_pack_close_up with the same frames. The pictures themselves never change, and neither do the built-in packs: for those make a copy first (create_asset_pack with fromPackId) and set the copy on the overlays' Character elements.`,
			inputSchema: { packId: z.string(), closeUps: frames(frame) },
		},
		({ packId, closeUps }) => frameThem(packId, closeUps, true),
	);

	server.registerTool(
		'set_asset_pack_close_up',
		{
			description: `Set the frames of up to ${ON_A_SHEET} characters of a custom pack: after a yes to what you suggested (suggest_asset_pack_close_ups), or when the person told you not to ask. ${FRAME} A new picture of another size (set_asset_pack_slot) ends it, so frame that character again. closeUp: null takes the frame back: a picture from Froggi has Froggi's own again, one of the person's is shown whole. Returns a picture of them as they are now: look at it, and correct what is off. usedIn = the overlays that show it from now on: name them when you tell the person. Where showWholePicture isn't 0, that many of their Character elements don't show close-ups: offer to set image.objectFit "crop" there ("Show: Close-up" in the editor).`,
			inputSchema: { packId: z.string(), closeUps: frames(frame.nullable()) },
		},
		({ packId, closeUps }) => frameThem(packId, closeUps),
	);

	server.registerTool(
		'set_asset_pack_slot',
		{
			description: 'Put an image into one character/skin slot of a custom pack. Pass exactly one source: url, filePath (a local file), base64, or picker:true (Froggi opens a file dialog for the user). Images over 1024px are downsampled; GIF and WebP are kept as-is. PNG is best: only there can Froggi see where the character ends, so nobody floats in a high element when the picture has empty room below. Look up characterId/skinId with get_asset_pack (skin = costume, e.g. Falco 0 Default, 1 Red, 2 Blue, 3 Green).',
			inputSchema: {
				packId: z.string(),
				characterId: z.number().int().min(0).max(25),
				skinId: z.number().int().min(0).max(5),
				url: z.string().url().optional(),
				filePath: z.string().optional(),
				base64: z.string().optional(),
				picker: z.boolean().optional(),
			},
		},
		async ({ packId, characterId, skinId, url, filePath, base64, picker }) => {
			const sources = [url, filePath, base64, picker || undefined].filter((v) => v !== undefined);
			if (sources.length !== 1) return error('Pass exactly one of url, filePath, base64, picker:true.');
			const file = fileOf(asker, filePath, picker);
			if ('error' in file) return error(file.error);
			const r = await mcpContext.assetPackService!.setSlot(packId, characterId, skinId, { url, base64, ...file });
			if ('error' in r) return error(r.error);
			if ('canceled' in r) return text('The user closed the file picker.');
			return text({ ok: true, fileName: r.fileName });
		},
	);
}
