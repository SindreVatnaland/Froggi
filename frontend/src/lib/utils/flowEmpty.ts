import type { Flow, FlowTrigger } from '../models/types/flow';
import { cardsBefore } from './askAi';
import { ownNames } from './flowEngine';
import { isWaiting } from './flowRun';

/** Why a value can't have anything when the flow starts, and the When card that has it. */
export interface AlwaysEmpty {
	why: string;
	works: string;
}
type Row = AlwaysEmpty & { key: RegExp; when: (d: FlowTrigger) => boolean };

/** One of these events of stage striking. "Any player choice" can be each of them, and a change (a result) comes during a game too. */
const strikes = (...events: string[]) => (d: FlowTrigger) => d.type === 'strikeAction' && events.includes(d.event ?? 'any');
const NO_GAME = { key: /^state\.((players|teams)\.\d\.(percent|stocks)|odds\.(game\.\d|secondsLeft))$/, why: 'no game runs then', works: 'Takes damage' };
/** Only what Froggi really knows: a value, and the When cards at which it is never there. */
const ALWAYS_EMPTY: Row[] = [
	{ ...NO_GAME, when: strikes('any', 'rps', 'order', 'strike', 'ban', 'pick', 'character', 'agreement') }, // players choose between games
	{ ...NO_GAME, when: (d) => d.type === 'dolphinConnection' && d.connected === true },
	{ key: /^character$/, when: strikes('rps', 'order', 'strike', 'ban', 'pick', 'agreement', 'change'), why: 'nobody picks one then', works: 'Character picked' },
	{ key: /^rps$/, when: strikes('order', 'strike', 'ban', 'pick', 'character', 'agreement', 'change'), why: 'nobody plays it then', works: 'RPS picked' },
	{ key: /^stage$/, when: strikes('rps', 'order', 'character', 'change'), why: 'nobody chooses one then', works: 'Stage picked' },
	{ key: /^(path|fileName)$/, when: (d) => d.type === 'obsRecord' && d.active, why: 'it comes at the end', works: 'Recording stops' },
];

/** A value of a card that has nothing whatever happens: at every When card that leads there, and nothing on the way that takes time. */
export function alwaysEmpty(flow: Pick<Flow, 'nodes' | 'edges'>, nodeId: string, key: string): AlwaysEmpty | undefined {
	const before = cardsBefore(flow.edges, nodeId), cards = flow.nodes.filter((n) => before.has(n.id)), self = flow.nodes.find((n) => n.id === nodeId)?.data;
	if (cards.some((n) => n.kind === 'action' && isWaiting(n.data.type)) || (self?.type === 'setText' && self.isLive) || ownNames(flow).includes(key)) return;
	const found = cards.flatMap((n) => (n.kind === 'trigger' ? [ALWAYS_EMPTY.find((row) => row.key.test(key) && row.when(n.data))] : []));
	return found.length && found.every(Boolean) ? { why: found[0]!.why, works: found[0]!.works } : undefined;
}
