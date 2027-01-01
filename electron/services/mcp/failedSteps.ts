import { CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

type Answer = { isError?: boolean; content?: { type: string; text?: string }[] };

/**
 * Why a step of an AI failed, for the log: a report to the developer takes that along. Only Froggi's own words: what stands in quotes came
 * from the person or the AI (names, texts, ids), and after the first sentence come lists of what there is.
 */
export function failureWords(said: string): string {
	const wrong = /Invalid arguments for tool \S+: ([\s\S]*)/.exec(said); // what the schema refused: what it wanted, and where
	const why = wrong ? `wrong input: ${wrong[1].split('\n').join('; ')}` : said;
	return why.replace(/(no such \w+): .*/, '$1').replace(/"[^"]*"?|“[^”]*”?|`[^`]*`?/g, '"…"').replace(/\b[a-z]+:\/\/\S+/gi, '<link>').split(/\n|\.\s(?=[A-Z])/)[0].slice(0, 300).trim();
}

/** Writes down every call that failed or was refused, with the tool's name. Before the first `registerTool`. `own` = Froggi's tools: of added servers only the name. `write` scrubs. */
export function logFailedSteps(server: McpServer, own: ReadonlySet<string>, write: (line: string) => void) {
	const set = server.server.setRequestHandler.bind(server.server) as (schema: unknown, handler: (request: any, extra: any) => any) => void;
	server.server.setRequestHandler = ((schema: unknown, handler: (request: any, extra: any) => any) =>
		set(schema, schema !== CallToolRequestSchema ? handler : async (request, extra) => {
			const answer = (await handler(request, extra)) as Answer, name = String(request.params.name).slice(0, 80);
			if (answer?.isError) write(`AI step failed: ${name}${own.has(name) ? `: ${failureWords(answer.content?.[0]?.text ?? '') || 'no reason'}` : ' (not one of Froggi\'s tools)'}`);
			return answer;
		})) as typeof server.server.setRequestHandler;
}
