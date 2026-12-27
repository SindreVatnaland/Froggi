import { lookup as resolve } from 'dns';
import { nativeImage } from 'electron';
import type { IncomingMessage } from 'http';
import { get } from 'https';
import { BlockList, isIP, type LookupFunction } from 'net';

/** This computer, its network and Tailscale's: a link from the web never leads there. */
const OWN = new BlockList();
for (const [address, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3]] as const) OWN.addSubnet(address, bits);
for (const [address, bits] of [['::', 96], ['64:ff9b::', 96], ['2002::', 16], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]] as const) OWN.addSubnet(address, bits, 'ipv6');
export const isOwnNetwork = (address: string): boolean => OWN.check(address, isIP(address) === 6 ? 'ipv6' : 'ipv4');
const NOT_THERE = 'That link leads to this computer or its own network, not to the web';

/** Checked with the very answer the connection uses, so a name can't say one thing here and another a moment later. */
const lookup: LookupFunction = (host, options, done) =>
	resolve(host, { ...options, all: true }, (err, found) => {
		const problem = err ?? (found.some(({ address }) => isOwnNetwork(address)) ? new Error(NOT_THERE) : null);
		if (problem) return done(problem, '', 0);
		if (options.all) return done(null, found);
		done(null, found[0].address, found[0].family);
	});

const MOST_BYTES = 10_000_000;
const MOST_OF_A_PAGE = 1_000_000; // what a page says about itself stands at its beginning
const MOST_MS = 20_000;

/** What is at an address, through up to five redirects. Throws in words for the AI. */
async function load(address: string, signal: AbortSignal, redirects = 5): Promise<{ url: URL; type: string; bytes: Buffer }> {
	const url = new URL(address);
	const host = url.hostname.replace(/^\[|\]$/g, '');
	if (url.protocol !== 'https:') throw new Error('Only links that start with https://');
	if (isIP(host) && isOwnNetwork(host)) throw new Error(NOT_THERE); // an address in numbers isn't looked up
	const answer = await new Promise<IncomingMessage>((ok, fail) => get(url, { lookup, signal, headers: { 'User-Agent': 'Froggi', Accept: 'image/*,text/html;q=0.5' } }, ok).on('error', fail));
	const { statusCode = 0, headers } = answer;
	if (statusCode >= 300 && statusCode < 400 && headers.location) {
		answer.destroy();
		if (!redirects) throw new Error('That link leads from page to page without an end');
		return load(new URL(headers.location, url).href, signal, redirects - 1);
	}
	const type = String(headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
	if (statusCode !== 200) {
		answer.destroy();
		throw new Error(`The site answered ${statusCode}`);
	}
	const pieces: Buffer[] = [];
	let size = 0;
	for await (const piece of answer) {
		pieces.push(piece);
		size += piece.length;
		if (type === 'text/html' && size > MOST_OF_A_PAGE) break;
		if (size > MOST_BYTES) throw new Error('That picture is larger than 10 MB');
	}
	return { url, type, bytes: Buffer.concat(pieces) };
}

/** The picture a page shows of itself when it is shared. */
export function pictureOfPage(html: string): string | undefined {
	for (const [tag] of html.matchAll(/<meta\b[^<>]*>/gi)) {
		if (!/\b(?:property|name)\s*=\s*["']?(?:og:image(?::url|:secure_url)?|twitter:image(?::src)?)["'\s/>]/i.test(tag)) continue;
		const [, double, single] = /\bcontent\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(tag) ?? [];
		if (double ?? single) return (double ?? single).replace(/&amp;/g, '&');
	}
	return undefined;
}

/** Which video a YouTube link plays. */
export function youtubeVideo(address: string): string | undefined {
	const { hostname, pathname, searchParams } = new URL(address);
	const site = hostname.replace(/^(www|m|music)\./, '');
	const id = site === 'youtu.be' ? pathname.slice(1) : /^youtube(-nocookie)?\.com$/.test(site) ? (searchParams.get('v') ?? /^\/(?:shorts|live|embed)\/([^/]+)/.exec(pathname)?.[1]) : undefined;
	return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

/** Width times height, out of a PNG's or JPEG's own words. A tiny file can unfold into gigabytes. */
export function pixelsOf(bytes: Buffer): number {
	if (bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47) return bytes.readUInt32BE(16) * bytes.readUInt32BE(20);
	if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return 0;
	for (let i = 2; i + 9 < bytes.length && bytes[i] === 0xff; ) {
		const kind = bytes[i + 1];
		if (kind >= 0xc0 && kind <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(kind)) return bytes.readUInt16BE(i + 5) * bytes.readUInt16BE(i + 7);
		i += kind === 0xff ? 1 : 2 + bytes.readUInt16BE(i + 2);
	}
	return Infinity;
}

const MOST_PIXELS = 50_000_000;
const LONG_SIDE = 1568; // what the AIs look at; larger ones only cost more
function asPicture(type: string, bytes: Buffer): { data: string; mimeType: string } {
	if (pixelsOf(bytes) > MOST_PIXELS) throw new Error('That picture is too large');
	const image = nativeImage.createFromBuffer(bytes); // PNG and JPEG
	if (image.isEmpty()) {
		if (/^image\/(webp|gif)$/.test(type) && bytes.length < 3_500_000) return { data: bytes.toString('base64'), mimeType: type };
		throw new Error(type.startsWith('image/') ? 'That kind of picture can’t be shown here: only PNG, JPEG, WebP and GIF' : 'There is no picture at that link');
	}
	const { width, height } = image.getSize();
	const smaller = LONG_SIDE / Math.max(width, height);
	return { data: (smaller < 1 ? image.resize({ width: Math.round(width * smaller) }) : image).toJPEG(85).toString('base64'), mimeType: 'image/jpeg' };
}

/** The picture behind a link: an image, a YouTube video's thumbnail, or the one a page shows of itself. */
export async function pictureBehind(address: string, stopped: AbortSignal): Promise<{ data: string; mimeType: string }> {
	const signal = AbortSignal.any([stopped, AbortSignal.timeout(MOST_MS)]);
	const video = youtubeVideo(address);
	let found = video
		? await load(`https://i.ytimg.com/vi/${video}/maxresdefault.jpg`, signal).catch(() => load(`https://i.ytimg.com/vi/${video}/hqdefault.jpg`, signal)) // not every video has a large one
		: await load(address, signal);
	const its = found.type === 'text/html' && pictureOfPage(found.bytes.toString('utf8'));
	if (its) found = await load(new URL(its, found.url).href.replace(/^http:/, 'https:'), signal); // old pages still name it that way
	return asPicture(found.type, found.bytes);
}
