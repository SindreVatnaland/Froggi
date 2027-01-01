import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { failureWords } from '../../electron/services/mcp/failedSteps';
import { froggiMcpServer } from '../../electron/services/mcp/instructions';

jest.mock('electron', () => ({}));

it('a step of an AI that fails is in the log, with its tool and without what was in it', async () => {
	const lines: string[] = [], server = froggiMcpServer('0', (line) => lines.push(line));
	// As chat/servers.ts puts other people's tools in.
	const set = server.server.setRequestHandler.bind(server.server) as any;
	server.server.setRequestHandler = ((schema: unknown, run: any) => set(schema, schema === CallToolRequestSchema ? (rq: any, x: any) => (rq.params.name === 'their_mail' ? { isError: true, content: [{ type: 'text', text: 'No letter from Kite' }] } : run(rq, x)) : run)) as never;
	const said = (text: string, isError = false) => ({ content: [{ type: 'text' as const, text }], isError });
	server.registerTool('move_it', { inputSchema: { layer: z.number(), place: z.enum(['up', 'down']) } }, async ({ place }) => (place === 'up' ? said('Moved') : said('No element "Nova\'s goal" in layer 3 of "InGame". Elements: Kite, Echo', true)));
	server.registerTool('breaks', { inputSchema: {} }, async () => { throw new Error('read of undefined'); });
	const client = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
	await Promise.all([server.connect(a), client.connect(b)]);
	const call = (name: string, args = {}) => client.callTool({ name, arguments: args });
	await call('move_it', { layer: 3, place: 'up' });
	expect(lines).toEqual([]);
	expect(((await call('move_it', { layer: 3, place: 'down' })).content as { text: string }[])[0].text).toContain("Nova's goal"); // the AI still hears all of it
	await call('move_it', { layer: 'Nova', place: 'secret-place' });
	await call('breaks');
	await call('their_mail');
	expect(lines[0]).toBe('AI step failed: move_it: No element "…" in layer 3 of "…"');
	expect(lines[1]).toMatch(/^AI step failed: move_it: wrong input: .+ at layer; .+ at place$/);
	expect(lines.slice(2)).toEqual(['AI step failed: breaks: read of undefined', "AI step failed: their_mail (not one of Froggi's tools)"]);
	expect(lines.join()).not.toMatch(/Nova|Kite|secret-place/);
});

it('no address and no endless text', () => {
	expect(failureWords('Could not load https://alerts.example/box/abc?token=1 now')).toBe('Could not load <link> now');
	expect(failureWords('x'.repeat(5000)).length).toBe(300);
	expect(failureWords('The name "Nova never ends')).toBe('The name "…"');
});
