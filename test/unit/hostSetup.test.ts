import { hostSetup, pickLink } from '../../frontend/src/lib/utils/hostSetup';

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

	it('Tailscale that is only switched off is turned on, not signed in to', () => {
		expect(hostSetup(ngrok(false), { ...tailscale(true), off: true }, {})).toMatchObject({ tailscale: 'turnOn' });
	});

	it('permanent or temporary: the one they chose while both are there, else the other one', () => {
		const both = { ngrok: NGROK, tailscale: TAILSCALE };
		expect(pickLink(both, 'permanent')).toEqual({ url: TAILSCALE, kind: 'permanent', both: true });
		expect(pickLink(both, 'temporary')).toEqual({ url: NGROK, kind: 'temporary', both: true });
		expect(pickLink({ tailscale: TAILSCALE }, 'temporary')).toEqual({ url: TAILSCALE, kind: 'permanent', both: false });
		expect(pickLink({ ngrok: NGROK }, 'permanent')).toEqual({ url: NGROK, kind: 'temporary', both: false });
		expect(pickLink({}, 'temporary')).toMatchObject({ url: '', both: false });
	});

	it('waits while nothing is detected yet or ngrok is starting', () => {
		expect(hostSetup(undefined, undefined, {})).toEqual({ state: 'waiting' });
		expect(hostSetup(ngrok(false), undefined, {})).toEqual({ state: 'waiting' });
		expect(hostSetup(ngrok(true, true, true), tailscale(false), {})).toEqual({ state: 'waiting' });
	});
});
