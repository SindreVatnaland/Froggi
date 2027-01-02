import type { McpApp } from './mcp';
/** The AIs the chat can use; the person picks one inside the chat. */
export type ChatAi = 'claude' | 'chatgpt' | 'opencode' | 'lm-studio';

/** `program` = what has to be on this computer. `needs` = the account or plan it takes, `elsewhere` = the free way to it outside the chat (Settings,
 *  "Connect an AI app"): the chat says both when the AI is picked. `keyPage` = where an API key is made (LM Studio needs none), `costPage` =
 *  what it cost, `usagePage` = how much of a plan is used. */
export const CHAT_AIS: Record<ChatAi, { name: string; program: string; needs: string; elsewhere?: { text: string; app: McpApp }; installPage: string; keyPage?: string; costPage?: string; usagePage?: string }> = {
	claude: {
		name: 'Claude', program: 'Claude Code', needs: 'Works with a paid Claude plan or an API key.', elsewhere: { text: 'Free account? Connect the MCP to Claude Desktop here', app: 'claude-desktop' }, installPage: 'https://code.claude.com/docs/en/setup',
		keyPage: 'https://platform.claude.com/settings/keys', costPage: 'https://platform.claude.com/cost', usagePage: 'https://claude.ai/settings/usage',
	},
	chatgpt: {
		name: 'ChatGPT', program: 'Codex', needs: 'Works with a free or paid ChatGPT plan, or an API key. A free plan is limited: small things go best.', installPage: 'https://developers.openai.com/codex/cli',
		keyPage: 'https://platform.openai.com/api-keys', costPage: 'https://platform.openai.com/usage', usagePage: 'https://chatgpt.com/settings/usage',
	},
	opencode: {
		name: 'OpenCode', program: 'OpenCode', needs: 'Works with many models, with a key of your own.', elsewhere: { text: 'Free models? Connect the MCP to OpenCode itself here', app: 'opencode' }, installPage: 'https://opencode.ai/docs',
	},
	'lm-studio': { name: 'LM Studio', program: 'LM Studio', needs: 'Free: the model runs on this computer. Small models are limited: small things go best.', installPage: 'https://lmstudio.ai/download' },
};

/** Where OpenCode's models can come from with only a key, pasted in the chat (/connect). `variable` = how OpenCode gets it. What the person
 *  connected in OpenCode itself works beside them. */
export const CHAT_PROVIDERS = {
	openrouter: { name: 'OpenRouter', about: 'Hundreds of models with one key, DeepSeek too. Some are free.', keyPage: 'https://openrouter.ai/settings/keys', variable: 'OPENROUTER_API_KEY' },
	deepseek: { name: 'DeepSeek', about: 'You pay DeepSeek for what you use.', keyPage: 'https://platform.deepseek.com/api_keys', variable: 'DEEPSEEK_API_KEY' },
	google: { name: 'Google Gemini', about: 'With a Google account.', keyPage: 'https://aistudio.google.com/apikey', variable: 'GEMINI_API_KEY' },
};
export type ChatProvider = keyof typeof CHAT_PROVIDERS;

/** What the person has to do before the picked AI can answer. `mcp-off` = AI access is off in Settings. `unsupported` = a version the chat can't keep to Froggi's tools. */
export type ChatSetup = 'checking' | 'ready' | 'not-installed' | 'unsupported' | 'not-signed-in' | 'not-running' | 'no-model' | 'mcp-off';

/** How much an AI thinks before it answers. */
export const CHAT_EFFORTS = {
	off: 'No thinking',
	on: 'Thinking',
	low: 'Low effort',
	medium: 'Medium effort',
	high: 'High effort',
	xhigh: 'Extra high effort',
	max: 'Max effort',
};
export type ChatEffort = keyof typeof CHAT_EFFORTS;

export interface ChatModel {
	id: string;
	name: string;
	/** What can be picked instead of the model's own standard. */
	efforts: ChatEffort[];
	/** Its provider gives it away. */
	free?: boolean;
	/** The person's own default in that program. */
	theirs?: boolean;
	/** It can't see pictures. */
	blind?: true;
}

/** Which AIs' programs can search the web. */
export const canSearch = (ai: ChatAi): boolean => ai !== 'lm-studio';

/** Too small for big tasks, and it is told to say so before it starts (engine.ts): free ones, those on this computer, and the small ones by their names. */
export const isSmallModel = (ai: ChatAi, model: string, free = false): boolean => free || ai === 'lm-studio' || /^(ollama|lmstudio|llama\.cpp)\/|(^|[^a-z])(free|mini|nano|lite|flash|small|haiku)([^a-z]|$)/i.test(model);

export interface ChatStatus {
	ai: ChatAi;
	setup: ChatSetup;
	models: ChatModel[];
	model: string;
	/** '' = the model's own standard. */
	effort: ChatEffort | '';
	/** An answer is being written. */
	busy: boolean;
	waiting: ChatWaiting[];
	/** The browser is open for signing in. */
	signingIn: boolean;
	/** The page to sign in on, for when no browser opened. */
	signInPage?: string;
	/** An API key is stored. The key itself never leaves Electron. */
	hasKey: boolean;
	/** OpenCode: the providers with a key in Froggi. */
	providers?: ChatProvider[];
	/** US dollars this chat has cost so far; null when it isn't paid per use, or the AI doesn't say. */
	cost: number | null;
	/** How much of the person's plan is used; null without a plan, or before its first answer. */
	usage: ChatUsage | null;
	/** Answers cost nothing: a free model, a free plan, or one on this computer. The chat shows it, and that it is limited. */
	free?: boolean;
	/** While the program is missing or too old: its maker's own installer, whether it runs now, and why it didn't work. */
	install?: { command: string; running: boolean; problem: string };
}

/** One of the AIs and what it has now, for the "Ask AI" cards of flows. */
export type AiAtHand = Pick<ChatStatus, 'ai' | 'setup' | 'models' | 'hasKey'>;

/** A plan's limits, as the AI told them with its last answer. */
export interface ChatUsage {
	/** `used` in percent. `resetsAt` in ms: then it starts again at 0. */
	limits: { name: string; used: number; resetsAt: number }[];
	/** It is a free plan. */
	free?: boolean;
	/** Ms. */
	at: number;
}

/** One piece of an answer, in the order it happened. */
export type ChatPart =
	| { kind: 'text'; text: string }
	/** A short progress note between two tool calls. */
	| { kind: 'note'; text: string }
	/** `about` = what it does it to: an overlay's id, or words (an element's name, a topic, a question). `started` / `ended` in ms. */
	| { kind: 'tool'; id: string; name: string; state: 'running' | 'done' | 'failed'; about?: string; started: number; ended?: number }
	/** A screenshot the AI took (data URL). */
	| { kind: 'image'; src: string }
	/** A live view of an overlay. */
	| { kind: 'preview'; overlayId: string; scene?: string; background?: string }
	/** A file the person attached. `about` = its facts in words. `picture` = what it looks like (data URL). */
	| { kind: 'file'; name: string; about: string; picture?: string }
	/** A step that waits for the person: of an added server, or (`web`) a look at the web, which they can allow for good. `input` = everything it will be given, not saved. */
	| { kind: 'ask'; id: string; server: string; step: string; input: string; state: 'open' | 'yes' | 'no'; web?: true }
	/** Live versions to choose from, not saved. `shape` = width : height. */
	| { kind: 'options'; shape: number; options: { id: string; title: string }[] }
	| { kind: 'error'; text: string };

/** A file on its way into the chat: `path` = where it is on this computer, or `data` = its content (base64) when it has no place, like a copied picture. */
export interface ChatFile {
	name: string;
	about: string;
	/** What it looks like, small (data URL). A replay or a text has none; a phone's is made by Electron. */
	picture?: string;
	/** An image, large enough for a report and upright (data URL): Electron doesn't turn a photo that a phone stored on its side. */
	large?: string;
	path?: string;
	data?: string;
}

/** A message written while the AI works. It goes when the answer is done. */
export interface ChatWaiting {
	id: string;
	text: string;
	/** The names of what is attached. */
	files: string[];
	/** The person is changing it: it doesn't go before they are done. */
	editing?: boolean;
}

export interface ChatMessage {
	from: 'user' | 'ai';
	parts: ChatPart[];
}

/** An MCP server the person added to the chat (/mcp). Its address and keys never leave Electron. */
export interface ChatServer {
	id: string;
	name: string;
	/** Its host, or the program that runs it. */
	where: string;
	/** Ticked: the AI can use it. */
	on: boolean;
	state: 'off' | 'connecting' | 'ready' | 'sign-in' | 'signing-in' | 'failed';
	tools: number;
	/** Why it failed, in words. */
	problem?: string;
}

/** Something the chat remembers about the person, in every chat (/memory). */
export interface ChatNote {
	id: string;
	text: string;
	/** Ms. */
	at: number;
}

/** An earlier chat in the list behind the clock. */
export interface ChatSummary {
	id: string;
	/** The first question, cut short. */
	title: string;
	/** The AI that answered last. */
	ai: ChatAi;
	/** Ms. */
	updatedAt: number;
}

/** A phone that may use the chat, or asks to (`since` = null). For Froggi's own window: `id` only means something in this list. */
export interface ChatDevice {
	id: string;
	name: string;
	/** Ms. */
	since: number | null;
	/** What was switched off for it in Settings. A new phone has everything. */
	without?: PhoneAbility[];
}

/** What a phone can do, each with a switch in Settings: its AI and the buttons of its pages alike (authTopics.ts abilityOf). */
export const PHONE_ABILITIES = {
	build: 'Overlays and flows',
	results: 'Sets and results',
	obs: 'OBS',
	web: 'Web search',
	servers: 'Added servers',
};
export type PhoneAbility = keyof typeof PHONE_ABILITIES;

/** What a phone knows about its own chat. */
export interface ChatPhone {
	/** `no` = somebody at the computer said no. */
	access: 'none' | 'asked' | 'no' | 'yes';
	name: string;
	/** The AIs that can answer now; null = Froggi is still looking. */
	ais: ChatAi[] | null;
	/** AIs may do nothing in Froggi: both switches in Settings are off. */
	off?: boolean;
	without?: PhoneAbility[];
	/** The one that answers this phone; null = none is ready. */
	ai: ChatAi | null;
	/** An answer is being written. */
	busy: boolean;
	waiting: ChatWaiting[];
}
