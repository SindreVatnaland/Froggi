import fs from 'fs';

const START = 0x36, END = 0x39, FRAMED = [0x37, 0x38, 0x3a, 0x3b, 0x3c, 0x3f, 0x40, 0x41]; // events that begin with their frame

/** A replay in which somebody (a port, 1 to 4) quits on frame `to`: the same file with fewer frames and another end. */
export function cutReplay(file: string, to: number, port: number): Buffer {
	const raw = fs.readFileSync(file), at = raw.indexOf('raw[$U#l') + 8, length = raw.readUInt32BE(at), data = raw.subarray(at + 4, at + 4 + length);
	const sizes = new Map([[data[0], data[1]]]), kept: Buffer[] = [];
	for (let i = 2; i < data[1] + 1; i += 3) sizes.set(data[i], data.readUInt16BE(i + 1));
	for (let i = 0; i < data.length; ) {
		const event = Buffer.from(data.subarray(i, (i += 1 + sizes.get(data[i])!)));
		if (event[0] === END) event.set([7, port - 1, 255, 255, 255, 255].slice(0, event.length - 1), 1);
		if (event[0] === START) event.writeUInt32BE(event.readUInt32BE(0x13d) ^ to, 0x13d); // another game: another seed
		if (!FRAMED.includes(event[0]) || event.readInt32BE(1) <= to) kept.push(event);
	}
	const cut = Buffer.concat(kept), size = Buffer.alloc(4);
	size.writeUInt32BE(cut.length);
	return Buffer.concat([raw.subarray(0, at), size, cut, raw.subarray(at + 4 + length)]);
}
