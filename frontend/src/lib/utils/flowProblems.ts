import { ACTIONS } from '../components/flows/flowOptions';
import { LiveStatsScene } from '../models/enum';
import type { Flow, FlowFailure } from '../models/types/flow';
import { validateFlow, webRequests } from './flowEngine';
import { needWords, secretNeeds, type SecretInfo } from './secrets';

/** What the scenes are called everywhere in the app. */
export const SCENE_NAMES: Record<LiveStatsScene, string> = {
	[LiveStatsScene.WaitingForDolphin]: 'Waiting',
	[LiveStatsScene.Menu]: 'Menu',
	[LiveStatsScene.InGame]: 'In game',
	[LiveStatsScene.PostGame]: 'Post game',
	[LiveStatsScene.PostSet]: 'Post set',
	[LiveStatsScene.RankChange]: 'Rank change',
	[LiveStatsScene.StrikePhase]: 'Stage striking',
};

export interface FlowProblem {
	level: 'warning' | 'error';
	kind: 'scene' | 'invalid' | 'failure';
	message: string;
	flowId?: string;
	scene?: LiveStatsScene;
	at?: string;
}

/**
 * Everything worth a look on Flows → Problems (and MCP get_flow_problems). Generic: Froggi does not know
 * which flow is "the" scene flow — it only checks that every scene can be reached by an enabled
 * "Set Froggi scene" card, that enabled flows are valid and have their secrets, and lists recent action failures.
 */
export function flowProblems(flows: Flow[], failures: FlowFailure[] = [], secrets?: SecretInfo[]): FlowProblem[] {
	const enabled = flows.filter((f) => f.enabled);
	const reached = new Set(
		enabled.flatMap((f) => f.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'setScene' ? [n.data.scene] : []))),
	);
	const scenes: FlowProblem[] = Object.values(LiveStatsScene)
		.filter((scene) => !reached.has(scene))
		.map((scene) => ({
			level: 'warning',
			kind: 'scene',
			scene,
			message: `No flow that is on switches to ${SCENE_NAMES[scene]}`,
		}));
	const invalid: FlowProblem[] = enabled.flatMap((f) => {
		const problems = [...validateFlow(f), ...(secrets ? secretNeeds(webRequests(f), secrets).map(needWords) : [])];
		return problems.length ? [{ level: 'error' as const, kind: 'invalid' as const, flowId: f.id, message: `"${f.name}": ${problems.join('. ')}` }] : [];
	});
	const failed: FlowProblem[] = failures.map((f) => ({ level: 'error', kind: 'failure', flowId: f.flowId, at: f.at, message: `"${f.flowName}": ${ACTIONS.find((a) => a.type === f.action)?.label ?? f.action} failed. ${f.message}` }));
	return [...invalid, ...failed, ...scenes];
}
