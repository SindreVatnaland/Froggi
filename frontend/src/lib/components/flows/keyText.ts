// Relative imports: the tests use this file too.
import type { Flow } from '../../models/types/flow';
import { foundNames, KEY_RE, keyInside, keyOrigins, keysBefore, knownKeyCheck, listShown, ownNames, SAMPLE_TOKENS, TRIGGER_TOKENS, triggersBefore } from '../../utils/flowEngine';
import { inShort, keyInfo } from '../../utils/flowKeys';
import { keyLabel, stateAbout, words } from '../../utils/flowLabels';

/** How a text shows its {{keys}}: the name of each, what it is, and whether anything fills it. */
export interface KeyNames {
	label: (key: string) => string;
	about: (key: string) => string;
	known: (key: string) => boolean;
	/** The key of a name somebody typed: {{Player name}}. */
	keyOf?: (name: string) => string | undefined;
	/** The list of the flow a text is, when it is just that: {{gameList}}. */
	list?: (text: string | undefined) => string | undefined;
}

type WhenCards = Parameters<typeof keyLabel>[1];
const namesOf = (triggers: WhenCards = [], own: string[] = [], found: string[] = []): KeyNames => ({
	label: (key) => (found.includes(key) ? words(key) : keyLabel(key, triggers, own)),
	about: (key) => inShort(keyInfo(key, triggers)) || stateAbout(key) || '',
	known: () => true,
});

/** Outside a flow (an address): no When card says whose "Player name" it is. */
export const PLAIN_NAMES: KeyNames = namesOf();

/** For a text about a whole flow (a problem in it, the result of a test): all its When cards and own values. */
export const wholeFlow = (flow: Pick<Flow, 'nodes'> | undefined): KeyNames =>
	flow ? namesOf(flow.nodes.flatMap((n) => (n.kind === 'trigger' ? [n.data.type] : [])), ownNames(flow), foundNames(flow)) : PLAIN_NAMES;

/** The names as one card of a flow has them: from the When cards before it, and the flow's own values. */
export function flowNames(flow: Pick<Flow, 'nodes' | 'edges'>): (nodeId: string) => KeyNames {
	const own = ownNames(flow), found = foundNames(flow);
	const known = knownKeyCheck(flow);
	const byNode = new Map<string, KeyNames>();
	return (nodeId) => {
		const before = byNode.get(nodeId);
		if (before) return before;
		const plain = namesOf(triggersBefore(flow, nodeId), own, found);
		const card = flow.nodes.find((n) => n.id === nodeId);
		// Secrets only go into web requests. A note fills nothing in.
		const secrets = card?.kind === 'action' && card.data.type === 'httpPost';
		let origins: ReturnType<typeof keyOrigins> | undefined;
		const names: KeyNames = {
			label: plain.label,
			about: (key) => (origins ??= keyOrigins(flow, nodeId))[key]?.meaning ?? plain.about(key),
			known: (key) => card?.kind === 'note' || (key.startsWith('secret.') ? secrets : known(key)),
			list: (text) => listShown(flow, text),
			// As under Insert: all When cards' values while no card leads here.
			keyOf: (name) =>
				[...keysBefore(flow, nodeId), ...triggersBefore(flow, nodeId).flatMap((t) => TRIGGER_TOKENS[t] ?? []), ...Object.keys(SAMPLE_TOKENS).filter((key) => key.startsWith('state.'))].find((key) => plain.label(key).toLowerCase() === name.toLowerCase()),
		};
		byNode.set(nodeId, names);
		return names;
	};
}

/** "Percent", or "Percent, or 0" for {{percent ?? 0}}. */
const nameOf = (names: KeyNames, key: string, other?: string) => names.label(key) + (other === undefined ? '' : `, or ${other.trim() || 'nothing'}`);

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/**
 * A text as HTML, every {{key}} in it as a small label with its name (`.value` in app.css). For {@html …}.
 * `field` = for KeyField: there a label is a button, which every browser treats as one sign, like a picture.
 */
export const keyHtml = (text: string | null | undefined, names: KeyNames = PLAIN_NAMES, field = false): string => {
	const html = String(text ?? '')
		.split(KEY_RE)
		.map((part, i, parts) => {
			if (i % 3 === 0) return escapeHtml(part);
			if (i % 3 === 2) return ''; // what the key before it uses while it is empty
			const secret = part.startsWith('secret.');
			const kind = (secret ? ' value-secret' : '') + (names.known(part) ? '' : ' value-unknown');
			const about = secret ? 'A stored password, token or address' : names.about(part);
			const looks = `class="value${kind}"${about ? ` title="${escapeHtml(about)}"` : ''}`;
			const name = escapeHtml(nameOf(names, part, parts[i + 1]));
			return field ? `<input type="button" tabindex="-1" ${looks} data-key="${escapeHtml(keyInside(part, parts[i + 1]))}" value="${name}">` : `<span ${looks}>${name}</span>`;
		})
		.join('');
	// "Percent%" stays on one line.
	return field ? html : html.replace(/(<span class="value[^<]*<\/span>)([^\s\w<&]{1,3})/g, '<span class="whitespace-nowrap">$1$2</span>');
};

/** The same as plain words, for a message that can't show labels. */
export const keyWords = (text: string, names: KeyNames = PLAIN_NAMES): string => String(text ?? '').replace(KEY_RE, (_, key: string, other?: string) => nameOf(names, key, other));
