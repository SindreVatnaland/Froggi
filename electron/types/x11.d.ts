// The X11 package has no types of its own. Only what electron/utils/gameWindow.ts and its tests use.
declare module 'x11' {
	import type { EventEmitter } from 'events';

	export type Answer = (err: Error | null | undefined, reply: unknown) => boolean;
	export interface Client extends EventEmitter {
		atoms: { [name: string]: number };
		stream: { destroy(): void };
		RaiseWindow(id: number): void;
	}
	export interface Display {
		client: Client;
		screen: { root: number }[];
	}
	export function createClient(options: { stream?: unknown; shm?: false; disableBigRequests?: boolean }, done: (err: Error | undefined, display: Display) => void): Client;
}
