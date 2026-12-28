import { writable } from 'svelte/store';
import type { ChatFile } from '../models/types/chat';
import { fileKind } from './overlayFiles';
import { attachProblem, MOST_ATTACHED, MOST_ATTACHED_BYTES, reportFileKind, sizeInWords } from './reportFiles';

/** The longest side of the small picture an AI gets to look at. */
const SIDE = 768;
const LETTERS = ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', 'abcdefghijklm', 'nopqrstuvwxyz', '0123456789 % : . - !'];

const canvas = (width: number, height: number) => {
	const element = document.createElement('canvas');
	[element.width, element.height] = [Math.max(1, Math.round(width)), Math.max(1, Math.round(height))];
	const pen = element.getContext('2d')!;
	return { pen, width: element.width, height: element.height, save: (type: 'image/png' | 'image/jpeg') => element.toDataURL(type, 0.85) };
};
const happened = (target: EventTarget, name: string) =>
	new Promise<void>((resolve, reject) => {
		target.addEventListener(name, () => resolve(), { once: true });
		target.addEventListener('error', () => reject(new Error('unreadable')), { once: true });
	});

async function drawImage(url: string, about: string[], side = SIDE, paper = '') {
	const image = new Image();
	image.src = url;
	await image.decode();
	const [width, height] = [image.naturalWidth || 300, image.naturalHeight || 300]; // an SVG can come without a size
	const small = canvas(width * Math.min(1, side / Math.max(width, height)), height * Math.min(1, side / Math.max(width, height)));
	if (paper) {
		small.pen.fillStyle = paper;
		small.pen.fillRect(0, 0, small.width, small.height);
	}
	small.pen.drawImage(image, 0, 0, small.width, small.height);
	const { data } = small.pen.getImageData(0, 0, small.width, small.height);
	let seeThrough = false;
	for (let i = 3; i < data.length && !seeThrough; i += 4) seeThrough = data[i] < 250;
	about.push(`${width}×${height}`, seeThrough ? 'see-through background' : 'no see-through parts');
	return small.save(seeThrough ? 'image/png' : 'image/jpeg');
}

/** Four moments of a video in one picture, from left to right and top to bottom. */
async function drawVideo(url: string, about: string[]) {
	const video = Object.assign(document.createElement('video'), { muted: true, preload: 'auto', src: url });
	await happened(video, 'loadeddata');
	if (!Number.isFinite(video.duration)) {
		// A recording from a browser doesn't say how long it is until its end was looked for.
		video.currentTime = 1e9;
		await happened(video, 'seeked');
	}
	const [width, height, seconds] = [video.videoWidth, video.videoHeight, Number.isFinite(video.duration) ? video.duration : video.currentTime];
	const scale = Math.min(1, SIDE / 2 / Math.max(width, height));
	const small = canvas(width * scale * 2, height * scale * 2);
	for (let i = 0; i < 4; i++) {
		video.currentTime = seconds * (0.05 + i * 0.3);
		await happened(video, 'seeked');
		small.pen.drawImage(video, ((i % 2) * small.width) / 2, (Math.floor(i / 2) * small.height) / 2, small.width / 2, small.height / 2);
	}
	about.push(`${width}×${height}`, `${seconds.toFixed(1)} s`, 'the picture shows four moments of it');
	video.removeAttribute('src');
	return small.save('image/jpeg');
}

async function drawFont(file: File) {
	const family = `chat-font-${crypto.randomUUID()}`;
	const font = await new FontFace(family, await file.arrayBuffer()).load();
	const fonts = document.fonts as unknown as Set<FontFace>;
	fonts.add(font);
	const small = canvas(SIDE, 60 * LETTERS.length + 20);
	small.pen.fillStyle = 'white';
	small.pen.fillRect(0, 0, small.width, small.height);
	small.pen.fillStyle = 'black';
	small.pen.font = `44px "${family}"`;
	LETTERS.forEach((line, i) => small.pen.fillText(line, 20, 55 + i * 60, small.width - 40));
	fonts.delete(font);
	return small.save('image/png');
}

/** What a file looks like, drawn small, and its facts in words. A replay or a text has nothing to see. Throws when it can't be read. */
export async function lookAt(file: File): Promise<Pick<ChatFile, 'picture' | 'large' | 'about'>> {
	const kind = fileKind(file.name), other = reportFileKind(file.name);
	if (other) {
		await file.slice(0, 1).arrayBuffer(); // may it be read?
		return { about: `${other}, ${sizeInWords(file.size)}` };
	}
	const about = [kind === 'image' && /\.gif$/i.test(file.name) ? 'GIF, may move' : String(kind)];
	const url = URL.createObjectURL(file);
	try {
		const picture = kind === 'font' ? await drawFont(file) : kind === 'video' ? await drawVideo(url, about) : await drawImage(url, about);
		return { picture, large: kind === 'image' ? await pictureOf(file) : undefined, about: [...about, sizeInWords(file.size)].join(', ') };
	} finally {
		URL.revokeObjectURL(url);
	}
}

/** An image large enough to read what is in it, for a report. Drawn anew on Froggi's paper: where and when a photo was taken stays in its file, and it is always a small JPEG. Throws when it can't be read. `seeThrough` = for an overlay: without the paper, a PNG when it needs one. */
export async function pictureOf(file: File, seeThrough = false): Promise<string> {
	const url = URL.createObjectURL(file);
	try {
		return await drawImage(url, [], 1600, seeThrough ? '' : '#fbf0e5');
	} finally {
		URL.revokeObjectURL(url);
	}
}

/** The files somebody pasted, none when they pasted words: text from Word and the like brings a picture of itself along. A copied file brings its name as text. */
export const pastedFiles = (e: ClipboardEvent): File[] => {
	const pasted = Array.from(e.clipboardData?.files ?? []);
	const words = e.clipboardData?.getData('text/plain');
	return words && !pasted.some((file) => words.includes(file.name)) ? [] : pasted;
};

/** For a file that has no place on this computer, like a copied picture. */
export const contentOf = async (file: File): Promise<string> => {
	const reader = new FileReader();
	reader.readAsDataURL(file);
	await happened(reader, 'load');
	return String(reader.result).split(',')[1];
};

export interface Attached {
	name: string;
	/** base64 */
	data: string;
	/** A photo as it goes out (data URL). */
	picture?: string;
}

async function attach(file: File, seeThrough: boolean): Promise<Attached> {
	if (reportFileKind(file.name)) {
		const problem = attachProblem(file.name, file.size);
		if (problem) throw new Error(problem);
		const data = await contentOf(file).catch(() => {
			throw new Error(`"${file.name}" can't be read.`);
		});
		return { name: file.name, data };
	}
	const picture = await pictureOf(file, seeThrough).catch(() => {
		throw new Error(`"${file.name}" can't be used. Froggi takes photos, pictures, replays, exported overlays and text files.`);
	});
	// Its name says what it is now: an overlay goes by that.
	return { name: file.name.replace(/(\.\w+)?$/, picture.startsWith('data:image/png') ? '.png' : '.jpg'), data: picture.split(',')[1], picture };
}

/**
 * What goes along with a report or with a message from a phone, until it went out: photos drawn anew, other files as they are.
 * The inputs for it have no `accept`: with one for pictures an Android phone leaves out its camera, and an iPhone doesn't let
 * you choose a file it has no name for (.slp). What can't be used is said here instead. `seeThrough` = a picture can go into an overlay.
 */
export function attachments(seeThrough = false) {
	const { subscribe, update } = writable({ files: [] as Attached[], reading: 0, problem: '' });
	const say = (problem: string) => update((now) => ({ ...now, problem }));
	const add = async (files: File[]) => {
		say('');
		for (const file of files) {
			let full = false;
			update((now) => ((full = now.files.length + now.reading >= MOST_ATTACHED) ? now : { ...now, reading: now.reading + 1 }));
			if (full) return say(`Up to ${MOST_ATTACHED} files.`);
			const ready = await attach(file, seeThrough).catch((err: Error) => err.message);
			update((now) => {
				const left = { ...now, reading: now.reading - 1 };
				if (typeof ready === 'string') return { ...left, problem: ready };
				const next = [...now.files, ready]; // after the waiting: another one can have come in meanwhile
				return next.reduce((sum, { data }) => sum + data.length * 0.75, 0) > MOST_ATTACHED_BYTES ? { ...left, problem: 'Up to 10 MB together.' } : { ...left, files: next };
			});
		}
	};
	return {
		subscribe, add, say,
		takeAway: (...gone: Attached[]) => update((now) => ({ ...now, files: now.files.filter((file) => !gone.includes(file)), problem: '' })),
		pick: ({ currentTarget: input }: Event & { currentTarget: HTMLInputElement }) => {
			void add(Array.from(input.files ?? []));
			input.value = ''; // the same one can be picked again
		},
		paste: (e: ClipboardEvent) => {
			const files = pastedFiles(e);
			if (!files.length) return;
			e.preventDefault();
			void add(files);
		},
	};
}
