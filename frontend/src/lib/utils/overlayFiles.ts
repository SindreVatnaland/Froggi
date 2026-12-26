import { kebabCase } from 'lodash';
import { newId } from './helper';

/** The files an overlay can use, and how big they may be: they travel along when it is shared (.froggi). */
export const OVERLAY_FILES = {
	image: { types: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif'], megabytes: 15 },
	video: { types: ['mp4', 'webm'], megabytes: 50 },
	font: { types: ['ttf', 'otf', 'woff', 'woff2'], megabytes: 5 },
};
export type OverlayFileKind = keyof typeof OVERLAY_FILES;

/** ".png", ".jpg", … */
export const extensionsOf = (...kinds: OverlayFileKind[]) => kinds.flatMap((kind) => OVERLAY_FILES[kind].types.map((type) => `.${type}`));

export const fileKind = (name: string): OverlayFileKind | undefined =>
	(Object.keys(OVERLAY_FILES) as OverlayFileKind[]).find((kind) => extensionsOf(kind).some((ext) => name.toLowerCase().endsWith(ext)));

/** What a file chosen for an element or a scene is saved as. Each its own: a page that is open goes on showing the file it has under a name. */
export const newFileName = (chosenFor: string) => `${kebabCase(chosenFor)}-${newId()}`;
/** Several choosers can be on screen (one per RPS hand, a scene's picture and its font): each takes only its own file. */
export const isFileFor = (chosenFor: string, name: string, types: string[]) =>
	name.replace(/-[^-]+$/, '') === kebabCase(chosenFor) && types.some((type) => name.toLowerCase().endsWith(`.${type}`));

/** Why an overlay can't use this file, in words for the person; null = it can. */
export function fileProblem(name: string, bytes: number): string | null {
	const kind = fileKind(name);
	if (!kind) return `"${name}" can't be used. Froggi takes images, MP4 or WebM videos, and fonts.`;
	const { megabytes } = OVERLAY_FILES[kind];
	if (bytes > megabytes * 1024 * 1024) return `"${name}" is too big: ${kind === 'video' ? 'a video' : kind === 'font' ? 'a font' : 'an image'} can be up to ${megabytes} MB.`;
	return bytes ? null : `"${name}" is empty.`;
}
