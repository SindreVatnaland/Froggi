import { sendAuthenticatedMessage } from '../../frontend/src/lib/utils/websocketAuthentication';

// Anyone with a public link (Tailscale Funnel / ngrok) can connect, so this decides who controls Froggi.
describe('what another device may do', () => {
	const run = (key: string, hostPassword: string, topic: string, value: unknown[]) => {
		const emit = jest.fn();
		sendAuthenticatedMessage('socket', key, hostPassword, { emit } as never, {} as never, topic as never, value as never);
		return emit.mock.calls;
	};

	it('commands need the host password, and one must be set', () => {
		for (const [key, host] of [['', ''], ['', 'secret'], ['wrong', 'secret'], ['anything', '']]) {
			expect(run(key, host, 'AuthorizationKeyUpdate', ['taken-over'])).toEqual([]);
			expect(run(key, host, 'BestOfUpdate', [5])).toEqual([]);
		}
		expect(run('secret', 'secret', 'BestOfUpdate', [5])).toEqual([['BestOfUpdate', 5]]);
	});

	it('watching and striking with the own phone link work without it', () => {
		expect(run('', 'secret', 'Ping', [])).toHaveLength(1);
		expect(run('', 'secret', 'StrikeStage', [1, 'a-long-player-link-token'])).toHaveLength(1);
		expect(run('', 'secret', 'StrikeStage', [1])).toEqual([]);
	});

	it('nothing gives out or takes back AI access, not even with the password', () => {
		for (const topic of ['McpConnect', 'McpConnectionRevoke', 'McpConnectionsRequest']) expect(run('secret', 'secret', topic, ['link'])).toEqual([]);
	});
});
