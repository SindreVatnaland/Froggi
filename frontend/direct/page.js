import { getRelaySockets, joinRoom } from 'trystero';

// The hidden window behind a short code. It finds the friend through public servers, which see scrambled data only.
// From then on the two computers talk directly. electron/services/directService.ts decides everything, this passes text on.
// One host and one guest: whoever else has the code hears that the place is taken.
const { send, onMessage } = window.froggi;
let room;
let line;
let role;
let friend = null;
let last = Promise.resolve(); // one after the other, so they arrive in order

const tell = (message, peer) => (last = last.then(() => line.send(message, { target: peer })).catch(() => {}));

onMessage(({ start, text, stop }) => {
	if (start) open(start);
	else if (stop) last.then(() => room?.leave());
	else if (friend) tell({ text }, friend);
});

function open({ room: name, password, ...me }) {
	role = me.role;
	room = joinRoom({ appId: 'froggi', password, identity: 'none' }, name);
	line = room.makeAction('line');

	line.onMessage((message, { peerId }) => {
		if (typeof message.text === 'string') return peerId === friend && send({ text: message.text });
		if (message.full && (!friend || friend === peerId)) {
			friend = null;
			return send({ status: 'full' });
		}
		if (!message.hello || message.hello === role) return; // two guests, or somebody else's game with this code
		if (friend && friend !== peerId) return role === 'host' && tell({ full: true }, peerId);
		if (role === 'host') tell({ hello: role }, peerId); // the guest may not have been ready for the first one
		if (friend) return;
		friend = peerId;
		send({ status: 'connected' });
	});
	room.onPeerJoin(({ peerId }) => tell(role === 'host' && friend ? { full: true } : { hello: role }, peerId));
	// A guest who heard "full" asks again: the friend in their place can be themselves, before a restart.
	if (role === 'guest') setInterval(() => friend || Object.keys(room.getPeers()).forEach((peer) => tell({ hello: role }, peer)), 3000);
	room.onPeerLeave(({ peerId }) => {
		if (peerId !== friend) return;
		friend = null;
		send({ status: 'waiting' });
	});
	room.onError(({ code }) => {
		if (friend) return;
		if (code === 'peer-connect-failed') send({ status: 'blocked' });
		if (code !== 'relay-failed') return;
		send({ status: 'offline' });
		// The library says once that no public server answers, and never that one does again.
		const back = setInterval(() => {
			if (!friend && !Object.values(getRelaySockets()).some(({ readyState }) => readyState === 1)) return;
			clearInterval(back);
			if (!friend) send({ status: 'waiting' });
		}, 3000);
	});
}
