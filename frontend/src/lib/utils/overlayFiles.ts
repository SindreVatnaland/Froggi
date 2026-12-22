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

/** Why an overlay can't use this file, in words for the person; null = it can. */
export function fileProblem(name: string, bytes: number): string | null {
	const kind = fileKind(name);
	if (!kind) return `"${name}" can't be used. Froggi takes images, MP4 or WebM videos, and fonts.`;
	const { megabytes } = OVERLAY_FILES[kind];
	if (bytes > megabytes * 1024 * 1024) return `"${name}" is too big: ${kind === 'video' ? 'a video' : kind === 'font' ? 'a font' : 'an image'} can be up to ${megabytes} MB.`;
	return bytes ? null : `"${name}" is empty.`;
}
