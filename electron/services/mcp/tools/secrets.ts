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
				'The stored passwords, tokens and private addresses of flows and webhooks: name, the only sites each may go to (none = not allowed anywhere yet), whether it is a whole address, for the whole url of a card (wholeAddress), whether it has a value (added), who uses it, and what is still missing (missing). Nobody can read a value, not even the user. Use one by writing {{secret.name}} in a web request card or webhook (address, header, token, client secret or own body), never in another card. A secret that isn\'t there yet: ask_for_secret.',
			inputSchema: {},
		},
		async () => {
			const secrets = mcpContext.secretService!.list();
			const senders = webSenders(mcpContext.flowService?.getFlows() ?? [], mcpContext.webhookStore?.getProfiles() ?? [], mcpContext.startggService?.getState().discord.secret);
			return text({
				secrets: secrets.map(({ own, ...s }) => ({ ...s, ...(own && { wholeAddress: true }), usedBy: senders.filter((u) => secretsIn(u.requests).includes(s.name)).map((u) => u.name) })),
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
				'Opens a small window in Froggi where the user types a password, token or private address. You only get to use it by its name, {{secret.name}}: the value never goes through the chat, so never ask for it there. The user has a new value (a changed or renewed token)? Look in list_secrets and use the same name: everything that uses it goes on with the new value. The new value is a whole address (a new Discord webhook), but the secret has no wholeAddress? Then it is only a part of the address in the card: write {{secret.name}} as the whole url there first. Tell the user in a few words where they find it (e.g. "in the Homey app under …"). Returns at once; list_secrets shows when it is added.',
			inputSchema: {
				name: z.string().regex(SECRET_NAME).describe('Short and telling, e.g. "homey" or "discord_alerts".'),
				site: z.string().optional().describe('The site it is sent to, e.g. "https://webhook.homey.app". Give it whenever you know it: the user sees it and allows it with "Save", any other site needs their "Allow". Leave out when the value is a whole private address: then it goes to that address\' own site.'),
				why: z.string().max(200).optional().describe('What it is for, in the user\'s everyday words.'),
				another: z.boolean().optional().describe('true = a second secret for a site that has one already, on purpose (e.g. another Discord channel).'),
			},
		},
		async ({ name, site, why, another }) => {
			const origin = siteOf(site);
			if (site && !origin) return error(`"${site}" is no site: it looks like https://api.example.com`);
			const known = mcpContext.secretService!.list();
			const isThere = known.some((s) => s.name === name);
			const same = known.filter((s) => origin && s.sites.includes(origin)).map((s) => s.name);
			if (isThere && another) return text({ asked: false, note: `"${name}" is taken: a second one needs a name of its own.` });
			// A new value would take the place of the first one, which nobody can read back.
			const own = known.find((s) => s.name === name && s.added);
			if (own && origin && !own.sites.includes(origin))
				return text({
					asked: false,
					note: own.sites.length
						? `"${name}" is the secret for ${own.sites.join(' and ')}. Another value for ${origin}: ask with a name of its own. The same value there too: write {{secret.${name}}} in the card, the user presses "Allow" on it.`
						: `"${name}" has a value already. With {{secret.${name}}} in the card, the user presses "Allow" there. A new value for it: call this again without site.`,
				});
			// A name a saved card already waits for is meant.
			if (!isThere && same.length && !another && !mcpContext.secretService!.takenNames().includes(name))
				return text({ asked: false, note: `Froggi has ${same.map((s) => `"${s}"`).join(' and ')} for this site already. The same value: write {{secret.<that name>}}, nothing to ask. A new value for it: call this again with that name, and everything that uses it goes on. A second one on purpose: another = true.` });
			mcpContext.messageHandler!.sendHostMessage('SecretAsk', { name, sites: origin ? [origin] : [], why });
			const window = mcpContext.mainWindow;
			const isSeen = !!window && !window.isDestroyed() && window.isVisible() && !window.isMinimized();
			return text({ asked: true, ...(isThere && { replaces: name }), use: `{{secret.${name}}}`, note: isSeen ? 'Froggi shows the window now, on the computer it runs on.' : "Froggi's window is hidden: ask the user to open Froggi, the question waits there." });
		},
	);
}
