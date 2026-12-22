import type { FlowHeader, FlowOAuth } from '../models/types/flow';
import type { WebhookProfile } from '../models/types/webhook';

/**
 * Passwords, tokens and private addresses of web requests. A card or webhook only holds the key {{secret.<name>}}; the
 * value stays in Froggi's main process (services/secretService.ts), encrypted, and only goes to the sites it was added
 * for. The window, other devices and AIs see names, so everything here works without values.
 */
export interface SecretInfo {
	name: string;
	/** The only sites it is sent to ("https://webhook.homey.app"). */
	sites: string[];
	/** false = Froggi has no value for it (any more), so it has to be added. */
	added: boolean;
}

/** What the "Add a secret" dialog is opened with: by a card, the Secrets page, or an AI (ask_for_secret). */
export interface SecretAsk {
	/** The name is decided already: a card waits for it, or its value is replaced. */
	name?: string;
	/** Where it will be sent. Empty = the value is a whole address, or the person says it. */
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

/** A web address, or a secret that is one. */
export const isAddress = (text: string | undefined) => /^(https?:\/\/|\{\{\s*secret\.\w+\s*\}\})/.test(text ?? '');

/**
 * The site of an address ("https://webhook.homey.app"). null when it isn't one, or a key decides where it goes. With
 * `secrets` also of an address that is a secret itself: the one site that secret goes to.
 */
export function siteOf(address: string | undefined, secrets: SecretInfo[] = []): string | null {
	const text = address?.trim() ?? '';
	const [name] = /^\{\{\s*secret\./.test(text) ? secretNames(text) : [];
	if (name) {
		const sites = secrets.find((s) => s.name === name)?.sites ?? [];
		return sites.length === 1 ? sites[0] : null;
	}
	if (!/^https?:\/\/[^/?#{}]+([/?#]|$)/i.test(text)) return null;
	try {
		return new URL(text).origin;
	} catch {
		return null;
	}
}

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

export interface SecretNeed {
	name: string;
	/** false = it has to be added, true = only `sites` are missing. */
	added: boolean;
	/** Where these requests send it, and it may not go yet. */
	sites: string[];
}

/** What is missing before these requests can run: a secret's value, or a site it may go to. */
export function secretNeeds(requests: WebRequest[], secrets: SecretInfo[]): SecretNeed[] {
	const needs = new Map<string, SecretNeed>();
	for (const { address, texts } of requests.flatMap(destinations)) {
		const site = siteOf(address, secrets);
		for (const name of texts.flatMap(secretNames)) {
			const secret = secrets.find((s) => s.name === name);
			const isNew = site !== null && !secret?.sites.includes(site);
			if (secret?.added && !isNew) continue;
			const sites = new Set([...(needs.get(name)?.sites ?? []), ...(isNew ? [site] : [])]);
			needs.set(name, { name, added: !!secret?.added, sites: [...sites] });
		}
	}
	return [...needs.values()];
}

export const needWords = ({ name, added, sites }: SecretNeed) =>
	added ? `The secret "${name}" may not go to ${sites.join(' and ')} yet` : `The secret "${name}" isn't added yet`;

/** What is wrong with a secret somebody types in. null = it can be stored. */
export function secretProblem(name: string, value: string, sites: string[], secrets: SecretInfo[]): string | null {
	if (!value.trim()) return 'Paste the value first';
	if (/[\x00-\x1f\x7f]/.test(value.trim())) return 'The value has to be one line';
	const known = [...sites, value].some((s) => siteOf(s)) || !!secrets.find((s) => s.name === name)?.sites.length;
	if (!known) return 'Which site is it for? For example https://api.example.com';
	return SECRET_NAME.test(name) ? null : 'The name can have letters, digits and _, and starts with a letter';
}

/** Stores a value for these sites and says under which name. null = it stays where it is. */
export type PutAway = (value: string, sites: string[]) => string | null;

/** Made by a computer, not typed: 16 or more letters and digits, with a stretch where they keep changing ("5f1a2b3c…", "aB3xK9…"). */
export const looksRandom = (text: string) =>
	text.replace(/[\W_]/g, '').length >= 16 &&
	(text.match(/[A-Za-z0-9]{8,}/g) ?? []).some((part) => (part.match(/[A-Z]?[a-z]+|[A-Z]+|\d+/g) ?? []).length * 3 > part.length);

/**
 * The request with every password, token and private part of an address as a {{secret.name}}. Left as typed: what holds a
 * {{key}} already, and everything when a key decides the site (a secret always belongs to one).
 */
export function hideSecrets<T extends WebRequest>(request: T, putAway: PutAway, secrets: SecretInfo[] = []): T {
	const site = siteOf(request.url, secrets);
	const hide = (value: string | undefined, ...sites: (string | null)[]) => {
		if (!value?.trim() || value.includes('{{') || sites.includes(null)) return value ?? '';
		const name = putAway(value.trim(), [...new Set(sites as string[])]);
		return name ? secretKey(name) : value;
	};
	const inAddress = (address: string) =>
		address.replace(/^(https?:\/\/[^/?#]+)([^?#]*)(\?[^#]*)?/i, (_, start: string, path: string, query = '') =>
			start +
			path.replace(/[^/]+/g, (part) => (looksRandom(part) ? hide(part, site) : part)) +
			query.replace(/([?&])([^=&]+)=([^&]+)/g, (all: string, sign: string, name: string, value: string) =>
				(SECRET_WORD.test(name) ? value.length >= 8 : looksRandom(value)) ? `${sign}${name}=${hide(value, site)}` : all,
			),
		);
	return {
		...request,
		url: inAddress(request.url ?? ''),
		...(request.bearerToken && { bearerToken: hide(request.bearerToken, site) }),
		...(request.oauth && { oauth: { ...request.oauth, clientSecret: hide(request.oauth.clientSecret, siteOf(request.oauth.tokenUrl, secrets), site) } }),
		...(request.headers && { headers: request.headers.map((h) => (SECRET_WORD.test(h.name) ? { ...h, value: hide(h.value, site) } : h)) }),
		// "token": "aB3x…" in a JSON text. Only the random-looking: words are what the person wants to say.
		...(request.template && {
			template: request.template.replace(/("([^"\\]+)"\s*:\s*")([^"\\]+)(?=")/g, (all: string, start: string, name: string, value: string) =>
				SECRET_WORD.test(name) && looksRandom(value) ? start + hide(value, site) : all,
			),
		}),
	};
}

/** The webhook with its secrets put away, also those of a sign-in it doesn't use right now. */
export function hideWebhook(p: WebhookProfile, putAway: PutAway, secrets: SecretInfo[] = []): WebhookProfile {
	const oauth = { tokenUrl: p.loginUrl, clientId: p.clientId, clientSecret: p.clientSecret };
	const hidden = hideSecrets({ url: p.url, bearerToken: p.bearerToken, oauth }, putAway, secrets);
	return { ...p, url: hidden.url, bearerToken: hidden.bearerToken, clientSecret: hidden.oauth.clientSecret };
}

/** A request for a file that leaves this computer: names stay, and what couldn't be put away is left out. */
export function withoutValues<T extends WebRequest>(request: T): T {
	const safe = (value: string | undefined) => (value?.replace(/\{\{[^}]*\}\}/g, '').replace(/^\s*(bearer|basic|token)\b/i, '').trim() ? '' : value);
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

/** Text from somebody else (an imported flow) whose secrets get names that nothing here has: it never gets one that is already here. */
export function withFreeNames(text: string, taken: string[]): string {
	const names = [...new Set(secretNames(text))];
	const next = new Map<string, string>();
	for (const name of names) next.set(name, free(name, [...taken, ...next.values(), ...names.filter((n) => n !== name)]));
	return text.replace(SECRET_KEY, (_, name: string) => secretKey(next.get(name)!));
}
