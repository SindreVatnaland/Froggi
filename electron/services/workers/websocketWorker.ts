import WebSocket, { WebSocketServer } from 'ws';
import { WEBSOCKET_PORT } from '../../../frontend/src/lib/models/const';
import type { MessageEvents } from '../../../frontend/src/lib/utils/customEventEmitter';
import { parentPort } from 'worker_threads';
import { newId } from '../../utils/functions';
import { MAX_MESSAGE, MAX_WAITING, isForeign, visitorOf } from '../../utils/deviceAccess';
import { NotificationType } from '../../../frontend/src/lib/models/enum';

const webSocketServer = new WebSocketServer({ port: WEBSOCKET_PORT, perMessageDeflate: true, maxPayload: MAX_MESSAGE });
const connections: Connection[] = [];

// Devices on the same network get a roomier limit than remote viewers: too many still degrades the host.
// Pages on this computer have none (OBS browser sources), else a phone finds no place beside ten of them.
const MAX_LOCAL_CLIENTS = 10;
/** New ones from one address in a second: each gets everything Froggi knows, and a loop of them would stop it. */
const MAX_NEW = 25;
let second = 0, came = new Map<string, number>();

interface Connection {
    socket: WebSocket,
    id: string,
    /** A page on this computer: OBS sources, and the hidden page a picture is taken of (utils/overlayPicture.ts). Not counted. */
    here: boolean,
}

webSocketServer.on('connection', (socket: WebSocket, request) => {
    socket.on('error', (err) => console.log('WebSocket error:', err.message)); // without a listener the end of Froggi
    const visitor = visitorOf(request);
    if (isForeign(request, visitor)) return socket.close(1008, 'Not a page of Froggi');
    const here = visitor.link && !visitor.away;
    const now = Math.floor(Date.now() / 1000);
    if (now !== second) [second, came] = [now, new Map()];
    came.set(visitor.who, (came.get(visitor.who) ?? 0) + 1);
    if (!here && (came.get(visitor.who)! > MAX_NEW || connections.filter((connection) => !connection.here).length >= MAX_LOCAL_CLIENTS)) {
        console.log('Local WS rejected — connection limit reached');
        try {
            socket.send(JSON.stringify({ Notification: [`Froggi is at its local connection limit (${MAX_LOCAL_CLIENTS}).`, NotificationType.Warning] }));
        } catch { /* ignore */ }
        socket.close(1013, 'Connection limit');
        return;
    }
    console.log('New WebSocket Connection');
    const connection: Connection = { socket: socket, id: newId(), here };
    (socket as WebSocket & { isAlive?: boolean }).isAlive = true;
    socket.on('pong', () => { (socket as WebSocket & { isAlive?: boolean }).isAlive = true; });
    connections.push(connection);
    parentPort?.postMessage({ opened: connection.id, visitor });
    initSocket(socket);
    console.log("Websocket connections:", connections.length);

});

// Heartbeat: a device that drops without a clean close frame (sleep, network change)
// would otherwise leak a slot and fill the local cap. Ping each; terminate dead ones
// (terminate fires 'close' → the connection is spliced out).
setInterval(() => {
    for (const conn of [...connections]) {
        const s = conn.socket as WebSocket & { isAlive?: boolean };
        if (s.isAlive === false) { conn.socket.terminate(); continue; }
        s.isAlive = false;
        try { conn.socket.ping(); } catch { /* ignore */ }
    }
}, 30000);

const initSocket = (socket: WebSocket) => {
    socket.addEventListener("message", (message: WebSocket.MessageEvent) => {
        const from = connections.find(conn => conn.socket === message.target)?.id;
        if (from) parentPort?.postMessage({ from, said: String(message.data) });
    });

    socket.addEventListener('close', () => {
        const connection: Connection | undefined = connections.find(conn => conn.socket === socket);
        if (!connection) return;
        const index = connections.indexOf(connection)
        if (index > -1) {
            connections.splice(index, 1);
            parentPort?.postMessage({ closed: connection.id });
            console.log('Connection removed');
            console.log("Websocket connections:", connections.length);
        }
        console.log('WebSocket closed:', connections.length);
    });
}

/** A page that doesn't read what it gets is cut off, before all of it is in Froggi's memory. */
const sendTo = (socket: WebSocket | undefined, message: string) => {
    if (socket && socket.bufferedAmount > MAX_WAITING) socket.terminate();
    else socket?.send(message);
}

parentPort?.on("message", <J extends keyof MessageEvents>(message: string) => {
    const parse = JSON.parse(message);
    const socketId = parse["socketId"];
    delete parse["socketId"];
    for (const [topic, payload] of Object.entries(parse) as [topic: J, payload: Parameters<MessageEvents[J]>]) {
        if (!socketId) {
            const message = JSON.stringify({
                [`${topic}`]: payload,
            });
            connections.forEach(({ socket }) => sendTo(socket, message));
        } else {
            sendTo(connections.find(conn => conn.id === socketId)?.socket, message);
        }
    }
})
