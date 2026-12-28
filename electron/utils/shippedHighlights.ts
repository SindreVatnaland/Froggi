import crypto from 'crypto';
import { sortBy } from 'lodash';
import type { Flow } from '../../frontend/src/lib/models/types/flow';

/** The same cards, notes, places and lines give the same text. A number and the same number as text (a card's panel makes
 *  that of it) are one. */
export function fingerprint({ name, nodes, edges }: Pick<Flow, 'name' | 'nodes' | 'edges'>): string {
	const plain = JSON.stringify({ name, nodes: sortBy(nodes, 'id'), edges: sortBy(edges, 'id') }, (_key, value) =>
		typeof value === 'number' ? String(value)
		: value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(sortBy(Object.entries(value), 0))
		: value);
	return crypto.createHash('sha1').update(plain).digest('hex').slice(0, 12);
}

/** Every "Highlights" flow Froggi came with, the one it has now too, as they are once `load` in flowService.ts has read them. */
const SHIPPED = new Set([
	'9445a1e01778', // beta.91 to 94
	'4bff959f9c2c', // beta.95
	'97d4d57bd65a', // beta.96
	'778e6290a101', // beta.97
	'0fdf088a7042', // beta.98 to 100
	'c875d7d3c71a', // beta.101 to 106, 88 cards
	'57819d9eaf83', // beta.107 to 109, 51 cards
	'cb8fda06aeaa', // from the replays, 36 cards
]);

/** Nobody changed it: not a card, a note, a place or its name, and no AI wrote notes on it. */
export const isAsShipped = (flow: Flow) => !flow.aiNote && SHIPPED.has(fingerprint(flow));
