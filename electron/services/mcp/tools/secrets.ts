import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { webSenders } from '../../../../frontend/src/lib/utils/flowEngine';
import { needWords, SECRET_NAME, secretNeeds, secretsIn, siteOf } from '../../../../frontend/src/lib/utils/secrets';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: typeof value === 'string' ? value : JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });

export function registerSecretReadTools(server: McpServer) {
	server.registerTool(
		'list_secrets',
		{
			description:
				'The stored passwords, tokens and private addresses of flows and webhooks: name, the only sites each is sent to, whether it has a value (added), who uses it, and what is still missing (missing). Nobody can read a value, not even the user. Use one by writing {{secret.name}} in a web request card or webhook (address, header, token, client secret or own body), never in another card. A secret that isn\'t there yet: ask_for_secret.',
			inputSchema: {},
		},
		async () => {
			const secrets = mcpContext.secretService!.list();
			const senders = webSenders(mcpContext.flowService?.getFlows() ?? [], mcpContext.webhookStore?.getProfiles() ?? []);
			return text({
				secrets: secrets.map((s) => ({ ...s, usedBy: senders.filter((u) => secretsIn(u.requests).includes(s.name)).map((u) => u.name) })),
				missing: senders.flatMap((u) => secretNeeds(u.requests, secrets).map((need) => ({ usedBy: u.name, problem: needWords(need) }))),
				page: '/obs/secrets',
			});
		},
	);
}

export function registerSecretWriteTools(server: McpServer) {
	server.registerTool(
		'ask_for_secret',
		{
			description:
				'Opens a small window in Froggi where the user types a password, token or private address. You only get to use it by its name, {{secret.name}}: the value never goes through the chat, so never ask for it there. Also for a new value of one that is there. Tell the user in a few words where they find it (e.g. "in the Homey app under …"). Returns at once; list_secrets shows when it is added.',
			inputSchema: {
				name: z.string().regex(SECRET_NAME).describe('Short and telling, e.g. "homey" or "discord_alerts".'),
				site: z.string().optional().describe('The site it is sent to, e.g. "https://webhook.homey.app". It is never sent anywhere else. Leave out when the value is a whole private address: then it only goes to that address\' own site.'),
				why: z.string().max(200).optional().describe('What it is for, in the user\'s everyday words.'),
			},
		},
		async ({ name, site, why }) => {
			const origin = siteOf(site);
			if (site && !origin) return error(`"${site}" is no site: it looks like https://api.example.com`);
			mcpContext.messageHandler!.sendHostMessage('SecretAsk', { name, sites: origin ? [origin] : [], why });
			const window = mcpContext.mainWindow;
			const isSeen = !!window && !window.isDestroyed() && window.isVisible() && !window.isMinimized();
			return text({ asked: true, use: `{{secret.${name}}}`, note: isSeen ? 'Froggi shows the window now, on the computer it runs on.' : "Froggi's window is hidden: ask the user to open Froggi, the question waits there." });
		},
	);
}
