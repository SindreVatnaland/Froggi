jest.mock('electron', () => ({ nativeImage: { createFromBuffer: () => ({ isEmpty: () => true }) } }));
import { isOwnNetwork, pictureBehind, pictureOfPage, pixelsOf, youtubeVideo } from '../../electron/utils/webPicture';

describe('the picture behind a link', () => {
	it('never comes from this computer or its network, whatever the address looks like', async () => {
		for (const own of ['127.0.0.1', '10.1.2.3', '192.168.1.1', '172.20.0.5', '169.254.169.254', '100.101.102.103', '0.0.0.0', '::1', '::', 'fe80::1', 'fd00::1', '::ffff:192.168.1.1', '::ffff:7f00:1', '64:ff9b::7f00:1']) expect([own, isOwnNetwork(own)]).toEqual([own, true]);
		for (const web of ['1.1.1.1', '172.15.0.1', '172.32.0.1', '100.63.0.1', '142.250.74.78', '2606:4700:4700::1111']) expect([web, isOwnNetwork(web)]).toEqual([web, false]);
		const { signal } = new AbortController();
		for (const link of ['https://127.0.0.1/a.png', 'https://[::1]/a.png', 'https://2130706433/a.png', 'https://localhost:3200/a.png']) await expect(pictureBehind(link, signal)).rejects.toThrow('not to the web');
		for (const link of ['http://example.com/a.png', 'file:///etc/hosts']) await expect(pictureBehind(link, signal)).rejects.toThrow('https://');
	});

	it('is the one a page shows of itself', () => {
		expect(pictureOfPage('<head><meta charset="utf-8"><meta property="og:title" content="x"><meta property="og:image" content="/a.png?x=1&amp;y=2"></head>')).toBe('/a.png?x=1&y=2');
		expect(pictureOfPage("<META content='https://a.b/c.jpg' name='twitter:image'>")).toBe('https://a.b/c.jpg');
		expect(pictureOfPage('<meta property="og:image:width" content="1200"><p>og:image</p>')).toBeUndefined();
		const began = Date.now();
		expect(pictureOfPage('<meta '.repeat(170_000))).toBeUndefined(); // a page made to keep Froggi busy
		expect(Date.now() - began).toBeLessThan(500);
	});

	it('says how large it is before it is unfolded', () => {
		const png = Buffer.concat([Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), Buffer.from([0, 0, 0x75, 0x30, 0, 0, 0x75, 0x30]), Buffer.alloc(8)]);
		expect(pixelsOf(png)).toBe(900_000_000);
		const size = [0, 17, 8, 0x04, 0x38, 0x07, 0x80, 3, 0, 0, 0, 0]; // 1080 high, 1920 wide
		expect(pixelsOf(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xff, 0xc2, ...size]))).toBe(1920 * 1080);
		expect(pixelsOf(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0]))).toBe(Infinity);
		expect(pixelsOf(Buffer.from('RIFF....WEBP'))).toBe(0);
	});

	it('is the thumbnail of a YouTube video, however its link is written', () => {
		for (const link of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30', 'https://youtu.be/dQw4w9WgXcQ?si=x', 'https://m.youtube.com/shorts/dQw4w9WgXcQ', 'https://youtube.com/live/dQw4w9WgXcQ', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ']) expect(youtubeVideo(link)).toBe('dQw4w9WgXcQ');
		for (const link of ['https://www.youtube.com/@froggi', 'https://notyoutube.com/watch?v=dQw4w9WgXcQ', 'https://youtu.be/../../x']) expect(youtubeVideo(link)).toBeUndefined();
	});
});
