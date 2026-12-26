import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { DUMMY_PAYLOADS, THROTTLE_MS } from '../../webhookService';
import { WebhookEvent, type WebhookProfile } from '../../../../frontend/src/lib/models/types/webhook';
import { needWords, secretNeeds, secretsIn, siteOf, webhookProblems, webhookRequest } from '../../../../frontend/src/lib/utils/secrets';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });

/** A webhook without its address: that can have a private part nobody recognised. */
const inShort = (p: WebhookProfile) => {
	const secrets = mcpContext.secretService?.list() ?? [];
	const missing = secretNeeds([webhookRequest(p)], secrets).map(needWords);
	return { webhookId: p.id, name: p.name, enabled: p.enabled, events: p.events, authType: p.authType, site: siteOf(p.url, secrets), secrets: secretsIn([webhookRequest(p)]), ...(missing.length && { missing }) };
};

export function registerWebhookReadTools(server: McpServer) {
	server.registerTool(
		'get_webhook_reference',
		{
			description: 'Outbound webhooks: the exact JSON Froggi POSTs (envelope + a real sample payload for every event, the same body "Test" sends), per-event throttling, and the user\'s webhooks (id, name, enabled, events, auth type, site, names of their secrets; never a full address). Use it to help integrate Homey / Home Assistant / Node-RED / Streamer.bot (lights that follow game state or percent, tournament lighting, triggering things on another device), and pair it with explain_topic "webhooks-smart-home". save_webhook adds or changes one; the user finds them in Froggi → Stream → Automation → Webhooks.',
			inputSchema: {},
		},
		async () => {
			const profiles = mcpContext.webhookStore?.getProfiles() ?? [];
			return text({
				envelope: { eventName: 'GameStart | GameEnd | …', timestamp: 'ISO 8601', payload: '<event payload below>' },
				transport: 'HTTP POST, Content-Type: application/json. Auth per profile: none, Bearer token, or OAuth2 client credentials.',
				events: Object.values(WebhookEvent).map((event) => ({
					event,
					throttleMs: THROTTLE_MS[event] ?? 50,
					samplePayload: DUMMY_PAYLOADS[event],
				})),
				doubles: 'PercentChange and StockChange also have p3 and p4, the partners (p1 + p3 are team 1).',
				alternative: 'Every event is also broadcast live over WebSocket (ws://<host>:3100, read-only needs no auth) — see explain_topic "game-state-websocket".',
				allOn: mcpContext.webhookStore?.getEnabled() ?? true,
				webhooks: profiles.map(inShort),
			});
		},
	);
}

const EMPTY: WebhookProfile = { id: '', name: '', url: '', enabled: false, authType: 'none', bearerToken: '', clientId: '', clientSecret: '', loginUrl: '', events: [] };

export function registerWebhookWriteTools(server: McpServer) {
	server.registerTool(
		'save_webhook',
		{
			description:
				'Adds a webhook (Froggi → Stream → Automation → Webhooks), or changes one: with webhookId only the fields you give change. Froggi then POSTs every chosen event as JSON (get_webhook_reference has the samples) to one address. It is the simple way; for conditions, own texts or another method use a flow (save_flow, httpPost). Say what it will do first. A new one is off unless they want it on. Passwords, tokens and private parts of the address: write {{secret.name}} (list_secrets, ask_for_secret); one that is typed out is stored as a secret by itself.',
			inputSchema: {
				webhookId: z.string().optional(),
				name: z.string().min(1).max(80).optional(),
				url: z.string().optional().describe('e.g. "https://webhook.homey.app/{{secret.homey}}/froggi", or "{{secret.discord}}" when the whole address is private'),
				enabled: z.boolean().optional(),
				events: z.array(z.nativeEnum(WebhookEvent)).optional(),
				authType: z.enum(['none', 'bearer', 'oauth2']).optional(),
				bearerToken: z.string().optional().describe('For "bearer": "{{secret.name}}"'),
				loginUrl: z.string().optional().describe('For "oauth2" (client credentials): the token address'),
				clientId: z.string().optional(),
				clientSecret: z.string().optional().describe('For "oauth2": "{{secret.name}}"'),
			},
		},
		async ({ webhookId, ...changes }) => {
			const store = mcpContext.webhookStore!;
			const current = webhookId ? store.getProfiles().find((p) => p.id === webhookId) : EMPTY;
			if (!current) return error(`No webhook "${webhookId}", see get_webhook_reference`);
			const given = Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined));
			const profile: WebhookProfile = { ...current, ...given };
			const problems = webhookProblems(profile);
			if (problems.length) return error(`Not saved, it needs ${problems.join(', ')}`);
			return text({ ok: true, ...inShort(store.setProfile(profile)), page: '/obs/webhook', note: 'The Test button on that page sends an example of every event.' });
		},
	);
	server.registerTool(
		'delete_webhook',
		{
			description: 'Deletes a webhook permanently. Ask the user to confirm in chat first and pass userConfirmed:true. Its secrets stay.',
			inputSchema: { webhookId: z.string(), userConfirmed: z.literal(true) },
		},
		async ({ webhookId }) => {
			const store = mcpContext.webhookStore!, webhook = store.getProfiles().find((p) => p.id === webhookId);
			if (!webhook) return error(`No webhook "${webhookId}", see get_webhook_reference`);
			store.deleteProfile(webhookId);
			return text({ ok: true, webhook: webhook.name });
		},
	);
}
