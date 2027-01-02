import { hostSetup } from '../../frontend/src/lib/utils/hostSetup';

const NGROK = 'https://abc.ngrok-free.app';
const TAILSCALE = 'https://pc.tail1234.ts.net';
const ngrok = (installed: boolean, authenticated = false, running = false) => ({ installed, authenticated, running });
const tailscale = (installed: boolean, authenticated = false, funnelActive = false) => ({ installed, authenticated, funnelActive });

describe('hosting a minigame online', () => {
	it('ngrok is used first, Tailscale when ngrok has no address', () => {
		expect(hostSetup(ngrok(true, true, true), tailscale(true, true, true), { ngrok: NGROK, tailscale: TAILSCALE })).toEqual({ state: 'ready', via: 'ngrok', url: NGROK });
		expect(hostSetup(ngrok(false), tailscale(true, true, true), { tailscale: TAILSCALE })).toEqual({ state: 'ready', via: 'tailscale', url: TAILSCALE });
	});

	it('Tailscale without Funnel is not ready: friends cannot open that address', () => {
		expect(hostSetup(ngrok(false), tailscale(true, true, false), { tailscale: TAILSCALE })).toEqual({ state: 'missing', ngrok: 'install', tailscale: 'funnel' });
	});

	it('names the next step of each tool', () => {
		expect(hostSetup(ngrok(false), tailscale(false), {})).toEqual({ state: 'missing', ngrok: 'install', tailscale: 'install' });
		expect(hostSetup(ngrok(true), tailscale(true), {})).toEqual({ state: 'missing', ngrok: 'signIn', tailscale: 'signIn' });
		expect(hostSetup(ngrok(true, true), tailscale(false), {})).toEqual({ state: 'missing', ngrok: 'start', tailscale: 'install' });
	});

	it('waits while nothing is detected yet or ngrok is starting', () => {
		expect(hostSetup(undefined, undefined, {})).toEqual({ state: 'waiting' });
		expect(hostSetup(ngrok(false), undefined, {})).toEqual({ state: 'waiting' });
		expect(hostSetup(ngrok(true, true, true), tailscale(false), {})).toEqual({ state: 'waiting' });
	});
});
