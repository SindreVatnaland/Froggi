import type { FlowHeader, FlowOAuth } from '../models/types/flow';
import type { WebhookProfile } from '../models/types/webhook';

/**
 * Passwords, tokens and private addresses of web requests. A card or webhook only holds the key {{secret.<name>}}; the
 * value stays in Froggi's main process (services/secretService.ts), encrypted, and only goes to the sites the person uses
 * it for. The window, other devices and AIs see names, so everything here works without values.
 */
export interface SecretInfo {
	name: string;
	/** The only sites it may go to ("https://webhook.homey.app"): the person used it there, or pressed "Allow". */
	sites: string[];
	/** Of a whole address: its own site, where it goes. null = it is no address. Missing = not known (kept since before beta.101 and not used after). */
	own?: string | null;
	/** false = Froggi has no value for it (any more), so it has to be added. */
	added: boolean;
}

/** What the "Add a secret" dialog is opened with: by a card, the Secrets page, or an AI (ask_for_secret). */
export interface SecretAsk {
	/** The name is decided already: a card waits for it, or its value is replaced. */
	name?: string;
	/** Where it will be sent, as far as that is known. "Save" allows it. */
	sites: string[];
	/** Text that was selected in the card. */
	value?: string;
	/** An AI's own words on what it is for. */
	why?: string;
}

/** The parts of a web request that can hold a secret: what a flow's card and a webhook have in common. */
export interface WebRequest {
	url: string;
	headers?: FlowHeader[];
	/** The own text of a body. */
	template?: string;
	bearerToken?: string;
	oauth?: FlowOAuth;
}

/** A webhook with all that is stored in it, also a sign-in it doesn't use right now. */
const wholeWebhook = (p: WebhookProfile) => ({ url: p.url, bearerToken: p.bearerToken, oauth: { tokenUrl: p.loginUrl, clientId: p.clientId, clientSecret: p.clientSecret } });

/**
 * A stored request for `before` (ownSites): with a token beside a sign-in as well, and the own text of a body that isn't
 * sent. What an AI left in a field that is switched off is not the person's own when they switch it on.
 */
export const asStored = (request: WebRequest): WebRequest[] => [request, { ...request, oauth: undefined }];
export const storedWebhook = (p: WebhookProfile): WebRequest[] => asStored(wholeWebhook(p));

export const webhookRequest = (p: WebhookProfile): WebRequest => ({
	url: p.url,
	...(p.authType === 'bearer' && { bearerToken: p.bearerToken }),
	...(p.authType === 'oauth2' && { oauth: { tokenUrl: p.loginUrl, clientId: p.clientId, clientSecret: p.clientSecret } }),
});

/** What a webhook needs before it can be saved. */
export const webhookProblems = (p: WebhookProfile): string[] =>
	[
		!p.name.trim() && 'a name',
		!isAddress(p.url.trim()) && 'an address that starts with http:// or https://',
		p.authType === 'bearer' && !p.bearerToken.trim() && 'the token',
		p.authType === 'oauth2' && !isAddress(p.loginUrl.trim()) && 'a login address that starts with http:// or https://',
		p.authType === 'oauth2' && !(p.clientId.trim() && p.clientSecret.trim()) && 'the client ID and secret',
		!p.events.length && 'an event',
	].filter((problem): problem is string => !!problem);

export const SECRET_NAME = /^[A-Za-z]\w{0,59}$/;
/** Names of headers, address parts and body fields whose value is a secret. */
const SECRET_WORD = /auth(?!ors?\b)|token|key(?!board|word)|secret|cookie|session|password/i;
const SECRET_KEY = /\{\{\s*secret\.(\w+)\s*\}\}/g;

export const secretKey = (name: string) => `{{secret.${name}}}`;
export const secretNames = (text: string | undefined): string[] => [...(text ?? '').matchAll(SECRET_KEY)].map((m) => m[1]);
/** The secret a field holds, when it holds nothing else. */
export const secretIn = (text: string | undefined): string | undefined => text?.match(/^\s*\{\{\s*secret\.(\w+)\s*\}\}\s*$/)?.[1];
/** Only the secrets: for fields whose other {{keys}} aren't filled. */
export const fillSecrets = (text: string | undefined, get: (name: string) => string): string => (text ?? '').replace(SECRET_KEY, (_, name: string) => get(name));

/** Is this secret a part of the address, not all of it? Then a whole new address doesn't fit there. */
export const isPartOf = (address: string, name: string) => secretNames(address).includes(name) && !new RegExp(`^\\s*\\{\\{\\s*secret\\.${name}\\s*\\}\\}`).test(address);

/** A web address, or a secret that is one. */
export const isAddress = (text: string | undefined) => /^(https?:\/\/|\{\{\s*secret\.\w+\s*\}\})/.test(text ?? '');

/**
 * The site of an address ("https://webhook.homey.app"). null when it isn't one, or a key decides where it goes. With
 * `secrets` also of an address that is a secret itself.
 */
export function siteOf(address: string | undefined, secrets: SecretInfo[] = []): string | null {
	const text = address?.trim() ?? '';
	const [name] = /^\{\{\s*secret\./.test(text) ? secretNames(text) : [];
	if (name) {
		const secret = secrets.find((s) => s.name === name);
		return secret?.own !== undefined ? secret.own : secret?.sites.length === 1 ? secret.sites[0] : null;
	}
	if (!/^https?:\/\/[^/?#{}]+([/?#]|$)/i.test(text)) return null;
	try {
		return new URL(text).origin;
	} catch {
		return null;
	}
}

/** Where a secret may go once it has this value: a whole address always goes to its own site, instead of the one before. */
export const sitesWith = (value: string, asked: string[], before?: Pick<SecretInfo, 'sites' | 'own'>): string[] => [
	...new Set([...(before?.sites ?? []).filter((s) => s !== before?.own), ...asked.map((s) => siteOf(s)), siteOf(value)].filter((s): s is string => !!s)),
];

/** Every address a request goes to, with all that is sent there. A login's secrets also count for the address its token is for. */
function destinations(request: WebRequest): { address: string; texts: (string | undefined)[] }[] {
	const { url, headers, template, bearerToken, oauth } = request;
	const login = oauth ? [oauth.tokenUrl, oauth.clientId, oauth.clientSecret, oauth.scope] : [];
	return [
		{ address: url, texts: [url, template, ...(headers ?? []).map((h) => h.value), ...(oauth ? login : [bearerToken])] },
		...(oauth ? [{ address: oauth.tokenUrl, texts: login }] : []),
	];
}

/** The names of the secrets in these requests. */
export const secretsIn = (requests: WebRequest[]): string[] => [...new Set(requests.flatMap(destinations).flatMap((d) => d.texts.flatMap(secretNames)))];

/** A secret, and a site it is sent to. */
export interface SecretSite {
	name: string;
	site: string;
}

/** Every secret in these requests with where it goes. null = a {{key}} decides that when it is sent. */
const sentTo = (requests: WebRequest[], secrets: SecretInfo[]): { name: string; site: string | null }[] =>
	requests.flatMap(destinations).flatMap(({ address, texts }) => texts.flatMap(secretNames).map((name) => ({ name, site: siteOf(address, secrets) })));

/**
 * Where these requests send a secret for the first time, compared with how they were stored (`before`): the person put it
 * there, so Froggi's own window allows it when they save. What an AI, an import or a phone put there was stored before.
 */
export function ownSites(requests: WebRequest[], before: WebRequest[], secrets: SecretInfo[]): SecretSite[] {
	const had = sentTo(before, secrets);
	return sentTo(requests, secrets).filter(
		(s): s is SecretSite => s.site !== null && !secrets.find(({ name }) => name === s.name)?.sites.includes(s.site) && !had.some(({ name, site }) => name === s.name && site === s.site),
	);
}

export interface SecretNeed {
	name: string;
	/** false = it has to be added, true = only `sites` are missing. */
	added: boolean;
	/** Where these requests send it, and it may not go yet. */
	sites: string[];
}

/**
 * What is missing before these requests can run: a secret's value, or a site it may go to. In an editor without what the
 * person's own "Save" allows (`before` = as they were stored). `asked`: sites that were only known when a flow ran.
 */
export function secretNeeds(requests: WebRequest[], secrets: SecretInfo[], { before, asked = [] }: { before?: WebRequest[]; asked?: SecretSite[] } = {}): SecretNeed[] {
	const sent = sentTo(requests, secrets);
	const own = before ? ownSites(requests, before, secrets) : [];
	const late = asked.filter(({ name }) => sent.some((s) => s.name === name && s.site === null));
	const needs = new Map<string, SecretNeed>();
	for (const { name, site } of [...sent, ...late]) {
		const secret = secrets.find((s) => s.name === name);
		// One that has no value yet can't be allowed: its site comes along when it is added.
		const isOwn = !!secret?.added && own.some((o) => o.name === name && o.site === site);
		const isNew = site !== null && !secret?.sites.includes(site) && !isOwn;
		if (secret?.added && !isNew) continue;
		const sites = new Set([...(needs.get(name)?.sites ?? []), ...(isNew ? [site] : [])]);
		needs.set(name, { name, added: !!secret?.added, sites: [...sites] });
	}
	return [...needs.values()];
}

export const needWords = ({ name, added, sites }: SecretNeed) =>
	added ? `The secret "${name}" may not go to ${sites.join(' and ')} yet` : `The secret "${name}" isn't added yet`;

/** What is wrong with a secret somebody types in. null = it can be stored. */
export function secretProblem(name: string, value: string): string | null {
	if (!value.trim()) return 'Paste the value first';
	if (/[\x00-\x1f\x7f]/.test(value.trim())) return 'The value has to be one line';
	if (!name) return 'Give it a name';
	return SECRET_NAME.test(name) ? null : 'The name can have letters, digits and _, and starts with a letter';
}

/** Stores a value for these sites and says under which name. null = it stays where it is. */
export type PutAway = (value: string, sites: string[]) => string | null;

/** What a field holds beside its {{keys}} and the word for the kind of sign-in. */
const typedIn = (text: string | undefined) => text?.replace(/\{\{[^}?]*\}\}/g, '').replace(/^\s*(bearer|basic|token)\b/i, '').trim();

/** Passwords that are typed in a form and not stored yet, for an AI that helps with it: it reads {{secret.filled_in_1}}, never the value. */
export class TypedSecrets {
	private names: Record<string, string>;
	constructor(names: Record<string, string> = {}) {
		this.names = Object.assign(Object.create(null), names);
	}
	readonly hide: PutAway = (value) => {
		const known = Object.keys(this.names).find((name) => this.names[name] === value), name = known ?? `filled_in_${Object.keys(this.names).length + 1}`;
		this.names[name] = value;
		return name;
	};
	/** What the AI gives back, with the values in their places again. `lost`: what stands for one that isn't known (any more). */
	back<T>(data: T, lost?: string): T {
		const fill = (text: string) => text.replace(SECRET_KEY, (key, name: string) => this.names[name] ?? (lost !== undefined && name.startsWith('filled_in_') ? lost : key));
		return JSON.parse(JSON.stringify(data), (_, value) => (typeof value === 'string' ? fill(value) : value));
	}
	all = () => ({ ...this.names });
	/** Does an AI put one where it is read as text? `given` is its version, `hidden` the same as an AI would read it next. */
	shows(given: unknown, hidden: unknown): boolean {
		if (typeof given === 'string') return secretNames(given).some((name) => name.startsWith('filled_in_') && String(hidden).includes(this.names[name] ?? secretKey(name)));
		return !!given && typeof given === 'object' && Object.entries(given).some(([key, value]) => this.shows(value, (hidden as Record<string, unknown> | undefined)?.[key]));
	}
}

/**
 * Typed passwords in an AI's version go where the person sends them (`own`: without what the AI did, `now`: with it).
 * 'moved' = to another site. 'look' = the person gave no site yet, so they look at it before it is used.
 */
export function typedGoes(next: WebRequest[], own: WebRequest[], now: WebRequest[]): 'ok' | 'look' | 'moved' {
	// An address without a site of its own is compared as a whole, and one with a login in it without that.
	const sent = (requests: WebRequest[]) => requests.flatMap(destinations).flatMap(({ address, texts }) => {
		const site = siteOf(address?.replace(/^(https?:\/\/)[^/?#@]*@/i, '$1'));
		return texts.flatMap(secretNames).map((name) => ({ name, site: site ?? address, isOpen: !site }));
	});
	const was = sent(own), known = sent(now);
	const each = sent(next).filter(({ name }) => name.startsWith('filled_in_')).map(({ name, site }) => {
		const mine = was.filter((s) => s.name === name);
		// Not the person's: the AI typed it itself.
		if (!mine.length) return known.some((s) => s.name === name) ? 'ok' : 'moved';
		return mine.some((s) => s.site === site) ? 'ok' : mine.some((s) => s.isOpen) ? 'look' : 'moved';
	});
	return each.find((e) => e === 'moved') ?? each.find((e) => e === 'look') ?? 'ok';
}
export const TYPED_MOVED = 'a password the user typed ({{secret.filled_in_1}}) stays in its field and goes only to the site they chose. Leave both as they are, or ask them to change it';
export const TYPED_LOOK = 'the user has to look at the address their typed password goes to, and press Save themselves';

/** Made by a computer, not typed: 16 or more letters and digits, with a stretch where they keep changing ("5f1a2b3c…", "aB3xK9…"). */
export const looksRandom = (text: string) =>
	text.replace(/[\W_]/g, '').length >= 16 &&
	(text.match(/[A-Za-z0-9]{8,}/g) ?? []).some((part) => (part.match(/[A-Z]?[a-z]+|[A-Z]+|\d+/g) ?? []).length * 3 > part.length);

/**
 * The request with every password, token and private part of an address as a {{secret.name}}. Left as typed: what holds a
 * {{key}} already, and everything when a key decides the site (a secret always belongs to one). `all`: those too, and what is
 * half typed: for an AI that reads a form nobody saved yet.
 */
export function hideSecrets<T extends WebRequest>(request: T, putAway: PutAway, secrets: SecretInfo[] = [], all = false): T {
	const site = siteOf(request.url, secrets);
	const hide = (value: string | undefined, ...sites: (string | null)[]) => {
		if (!value?.trim() || (all ? !typedIn(value) : value.includes('{{') || sites.includes(null))) return value ?? '';
		const name = putAway(value.trim(), [...new Set(sites as string[])]);
		return name ? secretKey(name) : value;
	};
	const inAddress = (address: string) => {
		// Its {{keys}} are set aside: what one uses while it is empty can have a #, / or & ("MANG#0").
		const keys: string[] = [];
		return address
			.replace(/\{\{[^{}]*\}\}/g, (key) => `{{${keys.push(key) - 1}}}`)
			.replace(all ? /^((?:https?:\/\/)?[^/?#]*)([^?#]*)(\?[^#]*)?/i : /^(https?:\/\/[^/?#]+)([^?#]*)(\?[^#]*)?/i, (_, start: string, path: string, query = '') =>
				(all && !start.includes('.') && looksRandom(start) ? hide(start, site) : all ? start.replace(/[^/@]+(?=@)/, (login) => hide(login, site)) : start) +
				path.replace(/[^/]+/g, (part) => (looksRandom(part) ? hide(part, site) : part)) +
				query.replace(/([?&])([^=&]+)=([^&]+)/g, (whole: string, sign: string, name: string, value: string) =>
					(SECRET_WORD.test(name) ? value.length >= 8 : looksRandom(value)) ? `${sign}${name}=${hide(value, site)}` : whole,
				),
			)
			.replace(/\{\{(\d+)\}\}/g, (_, i) => keys[i]);
	};
	return {
		...request,
		url: inAddress(request.url ?? ''),
		...(request.bearerToken && { bearerToken: hide(request.bearerToken, site) }),
		...(request.oauth && { oauth: { ...request.oauth, clientSecret: hide(request.oauth.clientSecret, siteOf(request.oauth.tokenUrl, secrets), site) } }),
		...(request.headers && { headers: request.headers.map((h) => (SECRET_WORD.test(h.name) || (all && (!h.name?.trim() || looksRandom(h.value ?? ''))) ? { ...h, value: hide(h.value, site) } : h)) }),
		// "token": "aB3x…" in a JSON text. Only the random-looking: words are what the person wants to say.
		...(request.template && {
			template: request.template.replace(/("([^"\\]+)"\s*:\s*")([^"\\]+)(?=")/g, (whole: string, start: string, name: string, value: string) =>
				SECRET_WORD.test(name) && looksRandom(value) ? start + hide(value, site) : whole,
			),
		}),
	};
}

/** The webhook with its secrets put away, also those of a sign-in it doesn't use right now. */
export function hideWebhook(p: WebhookProfile, putAway: PutAway, secrets: SecretInfo[] = [], all = false): WebhookProfile {
	const hidden = hideSecrets(wholeWebhook(p), putAway, secrets, all);
	return { ...p, url: hidden.url, bearerToken: hidden.bearerToken, clientSecret: hidden.oauth.clientSecret };
}

/** A request for a file that leaves this computer: names stay, and what couldn't be put away is left out. */
export function withoutValues<T extends WebRequest>(request: T): T {
	// What a {{key ?? text}} has after ?? is typed too.
	const safe = (value: string | undefined) => (typedIn(value) ? '' : value);
	return {
		...request,
		bearerToken: safe(request.bearerToken) || undefined,
		oauth: request.oauth && { ...request.oauth, clientSecret: safe(request.oauth.clientSecret) ?? '' },
		headers: request.headers?.map((h) => (SECRET_WORD.test(h.name) ? { ...h, value: safe(h.value) ?? '' } : h)),
	};
}

const free = (name: string, taken: string[]) => {
	let next = name;
	for (let n = 2; taken.includes(next); n++) next = `${name}_${n}`;
	return next;
};

/** A name for a secret of this site: "https://webhook.homey.app" → "homey". */
export function nameFor(site: string, taken: string[] = []): string {
	const host = new URL(site).hostname;
	const words = /^[\d.]+$|:/.test(host) ? ['local'] : host.split('.');
	if (words.length > 1) words.pop();
	if (words.length > 1 && /^(co|com|org|net|ac|gov|edu)$/.test(words.at(-1)!)) words.pop(); // froggi.co.uk
	const name = words.at(-1)!.replace(/\W/g, '_').slice(0, 36);
	return free(SECRET_NAME.test(name) ? name : `site_${name}`, taken);
}

/** Cards from somebody else (an imported flow) whose secrets get names that nothing here has: they never get one that is already here. */
export function withFreeNames<T>(cards: T, taken: string[]): T {
	// Text by text: in JSON a line break inside the braces is written "\n", which is no space, and the name would stay.
	const texts = (change: (text: string) => string): T => JSON.parse(JSON.stringify(cards), (_, v) => (typeof v === 'string' ? change(v) : v));
	const names = new Set<string>();
	texts((text) => (secretNames(text).forEach((name) => names.add(name)), text));
	const next = new Map<string, string>();
	for (const name of names) next.set(name, free(name, [...taken, ...next.values(), ...[...names].filter((n) => n !== name)]));
	return texts((text) => text.replace(SECRET_KEY, (_, name: string) => secretKey(next.get(name)!)));
}
