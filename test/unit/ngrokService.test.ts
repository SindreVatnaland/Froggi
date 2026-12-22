import 'reflect-metadata';
import { EventEmitter } from 'events';

const mockAppEvents: Record<string, () => void> = {};
jest.mock('electron', () => ({ app: { on: (event: string, fn: () => void) => (mockAppEvents[event] = fn) } }));
const mockTunnel = Object.assign(new EventEmitter(), { pid: 4242, kill: jest.fn() });
jest.mock('child_process', () => ({
	exec: (_cmd: string, _opts: unknown, done: (err: null) => void) => done(null),
	execFile: jest.fn(),
	spawn: jest.fn(() => mockTunnel),
}));

import { spawn } from 'child_process';
import { NgrokService } from '../../electron/services/ngrokService';
import { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';

describe('ngrok', () => {
	beforeAll(() => jest.useFakeTimers());
	afterAll(() => jest.useRealTimers());

	it('the tunnel Froggi started ends when Froggi quits', async () => {
		const emitter = new TypedEmitter();
		const log = { info: () => {}, error: () => {}, warn: () => {} };
		new NgrokService(log as never, emitter);
		for (let i = 0; i < 50; i++) await Promise.resolve(); // finding the ngrok program
		emitter.emit('NgrokStart');
		expect(spawn).toHaveBeenCalledWith('ngrok', ['http', '3200'], { stdio: 'ignore' });
		mockAppEvents['will-quit']();
		expect(mockTunnel.kill).toHaveBeenCalled();
	});
});
