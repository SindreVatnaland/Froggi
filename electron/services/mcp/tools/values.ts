import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../mcpContext';
import { readyMade } from '../../../../frontend/src/lib/utils/flowLabels';
import { looksSecret, PEAK_KEY, sharedName, typedValue } from '../../../../frontend/src/lib/utils/sharedValues';

const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });
const error = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });

export function registerValueReadTools(server: McpServer) {
	server.registerTool(
		'list_values',
		{
			description:
				'The values every flow and every overlay can use (Stream → Automation → Values), as they are now. yours = the user\'s own, {{shared.<name>}}: a goal, the event, a sponsor, points. They are still there after a restart, and are changed on that page, with set_value, or by a flow: a calculate or setText card with the key "shared.<name>". readyMade = "My stats", kept by Froggi for the signed-in player, {{state.me.…}}: rating, peak rating and rank on Slippi, games won and lost today, win rate today in percent, win streak, best win streak (from the game history; null = not known yet). Both work in every field of a flow and in the text of a Text element (CustomString) on an overlay, live: {"string":"Peak: {{state.me.peakRating}}"}. An unknown or empty one shows nothing; {{shared.Goal ?? none}} says what to show then. Offer one when the same word or number stands in several places, or when something should be counted over days. Everybody with the link of an overlay gets them, so never a password, a token or a private address (ask_for_secret).',
			inputSchema: {},
		},
		async () => {
			const { own, me } = mcpContext.sharedValues!.current();
			return text({
				yours: Object.entries(own).map(([name, value]) => ({ name: sharedName(`shared.${name}`), use: `{{shared.${name}}}`, value })),
				readyMade: readyMade(me).rows.map(({ label, key, value }) => ({ name: label, use: `{{${key}}}`, value })),
				page: '/obs/values',
			});
		},
	);
}

export function registerValueWriteTools(server: McpServer) {
	server.registerTool(
		'set_value',
		{
			description:
				'Adds, changes or deletes one of the user\'s own values (list_values). Whatever uses it changes at once, also on stream. value null deletes it: ask first, a text that uses it is empty then. An empty text keeps the name without a value. The name "peak rating" corrects the one under "My stats": the real peak may be older than Froggi (null = back to what Froggi knows).',
			inputSchema: {
				name: z.string().max(60).describe('What people read, e.g. "Goal" or "Season wins" ({{shared.Season_wins}}). Upper or lower case is the same value.'),
				value: z.union([z.string().max(1000), z.number(), z.null()]),
			},
		},
		async ({ name, value }) => {
			const values = mcpContext.sharedValues!;
			const typed = typeof value === 'string' ? typedValue(value) : value;
			if (typeof typed === 'string' && looksSecret(name, typed)) return error('This looks like a password or a token, and everybody with the link of an overlay gets the values. ask_for_secret keeps it safe.');
			const isPeak = /^((my|your) )?peak.?rating$/i.test(name.trim());
			if (value === null && !isPeak) return values.remove(name) ? text({ deleted: name }) : error(`There is no value called "${name}" (list_values).`);
			const done = values.set(isPeak ? PEAK_KEY : name, typed);
			if ('problem' in done) return error(done.problem);
			return text(isPeak ? { name: 'My peak rating', value: values.me.peakRating } : { name: sharedName(`shared.${done.name}`), use: `{{shared.${done.name}}}`, value: values.own[done.name] });
		},
	);
}
