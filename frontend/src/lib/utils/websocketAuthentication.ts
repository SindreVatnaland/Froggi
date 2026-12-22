import { MessageEvents, TypedEmitter } from "./customEventEmitter";
import { Worker } from 'worker_threads';

export { HOST_DATA_TOPICS, HOST_ONLY_TOPICS, STRIKE_PLAYER_TOPICS, forDevices, isAllowedUnauthenticated } from './authTopics';
import { HOST_ONLY_TOPICS, isAllowedUnauthenticated } from './authTopics';

export let sendAuthenticatedMessage = <K extends keyof MessageEvents>(
    _socketId: string,
    incomingKey: string = "",
    authorizationKey: string = "",
    emitter: TypedEmitter,
    _webSocketWorker: Worker,
    topic: K,
    value: Parameters<MessageEvents[K]>,
) => {
    if (HOST_ONLY_TOPICS.includes(topic)) return;
    // A password MUST be set on the host for remote commands to be allowed — an
    // empty host key no longer means "open" (that was unsafe for public sharing).
    const isAuthorized = Boolean(authorizationKey) && incomingKey === authorizationKey;
    if (isAuthorized || isAllowedUnauthenticated(topic, value)) {
        emitter.emit(topic, ...value as any);
    }
    // Unauthorized commands are dropped silently — no popup on connect. The client's
    // Authorize=false state + Settings → Authorization explain why; active command
    // feedback is handled client-side.
}