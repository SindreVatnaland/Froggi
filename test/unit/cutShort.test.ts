import fs from 'fs';
import path from 'path';
import { SlippiGame } from '@slippi/slippi-js/node';
import { howItEnded, replayTail } from '../../electron/utils/cutShort';
import { nulled } from '../../frontend/src/lib/models/types/slippiTypes';

/** The end of a replay as Slippi writes it: `ahead` = frames without the other one's inputs at the end, `held` = who holds which buttons then. */
function replay({ ahead = 0, held = {} as Record<number, number>, frames = 60, cut = 0 } = {}) {
	const sizes: [number, number][] = [[0x37, 0x40], [0x3c, 8], [0x39, 6]];
	const header = Buffer.concat([Buffer.from('{U\x03raw[$U#l'), Buffer.alloc(4), Buffer.from([0x35, sizes.length * 3 + 1]), ...sizes.map(([event, size]) => Buffer.from([event, size >> 8, size & 255]))]);
	const events: Buffer[] = [];
	for (let frame = 0; frame < frames; frame++) {
		for (const port of [0, 1]) {
			const pre = Buffer.alloc(0x41);
			pre[0] = 0x37; pre.writeInt32BE(frame, 1); pre[5] = port; pre.writeUInt16BE(frame > frames - 5 ? held[port] ?? 0 : 0, 0x31);
			events.push(pre);
		}
		const bookend = Buffer.alloc(9);
		bookend[0] = 0x3c; bookend.writeInt32BE(frame, 1); bookend.writeInt32BE(Math.min(frame, frames - 1 - ahead), 5);
		events.push(bookend);
	}
	const all = Buffer.concat([header, ...events, Buffer.from([0x39, 7, 0, 0, 0, 0, 0])]);
	return all.subarray(0, all.length - cut);
}
const LRA = 0x160, END = (who: number, method = 7) => ({ gameEndMethod: method, lrasInitiatorIndex: who, placements: [] });
const ends = (who: number, recorder: number | undefined, options = {}, method = 7) => howItEnded(END(who, method) as never, replayTail(replay(options)), recorder);

describe('How an online game was cut short', () => {
	it('the recorded games: three were left, by one or the other, and none is asked about', () => {
		const dir = path.join(__dirname, '../sample-games');
		const files = (fs.readdirSync(dir, { recursive: true }) as string[]).filter((file) => file.endsWith('.slp'));
		const how = (recorder?: number) => files.flatMap((file) => {
			const end = nulled(new SlippiGame(path.join(dir, file)).getGameEnd());
			return (end && howItEnded(end as never, replayTail(fs.readFileSync(path.join(dir, file))), recorder)) ?? [];
		});
		expect(files.length).toBeGreaterThan(25);
		expect([how(1), how()]).toEqual([['left', 'left', 'left'], ['left', 'unclear', 'unclear']]); // the host is player 2 in all three. Nobody knows that: who left at the other computer can't be told from a closed game
	});

	it('the connection was lost: Slippi waited for the other one, and wrote the player at this computer', () => {
		expect([ends(0, 0, { ahead: 7 }), ends(0, undefined, { ahead: 7 }), ends(0, 0, { ahead: 9, held: { 0: LRA } })]).toEqual(['lost', 'lost', 'lost']);
	});
	it('the other one left: Slippi only knows that from their own buttons, also when it stood still for a moment', () => {
		expect([ends(1, 0), ends(1, 0, { ahead: 7 })]).toEqual(['left', 'left']);
	});
	it('the player at this computer left, or the other one closed the game: the buttons tell', () => {
		expect([ends(0, 0, { held: { 0: LRA } }), ends(0, 0, { held: { 0: 0x100 } }), ends(0, 0, { held: { 1: LRA } }), ends(0, 0, { ahead: 3 }), ends(0, undefined), ends(0, undefined, { held: { 0: LRA } })]).toEqual(['left', 'unclear', 'unclear', 'unclear', 'unclear', 'left']);
	});
	it('no end at all is a lost connection, a played game is nothing', () => {
		expect([ends(-1, 0), ends(-1, 0, {}, 2), ends(-1, 0, {}, 1)]).toEqual(['lost', undefined, undefined]);
	});
	it('a file that stops in the middle, or is none', () => {
		expect(replayTail(replay({ ahead: 8, cut: 12 }))).toEqual({ stalled: true, leaving: [] });
		expect([replayTail(Buffer.from('nothing')), replayTail(Buffer.alloc(0)), replayTail(replay().subarray(0, 30))]).toEqual([undefined, undefined, expect.anything()]);
	});
});
