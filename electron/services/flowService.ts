import { delay, inject, singleton } from 'tsyringe';
import Store from 'electron-store';
import { debounce, isEqual, isPlainObject, mapValues, omit, omitBy, uniq } from 'lodash';
import type { ElectronLog } from 'electron-log';
import type { Repository } from 'typeorm';
import { scopedLog } from '../utils/logger';
import { MessageEvents, TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import { SqliteOrm } from './sqlite/initiSqlite';
import { FlowEntity } from './sqlite/entities/flow/flowEntity';
import { MessageHandler } from './messageHandler';
import { ElectronLiveStatsStore } from './store/storeLiveStats';
import { ElectronPlayersStore } from './store/storePlayers';
import { ElectronSettingsStore } from './store/storeSettings';
import { ElectronStrikeStore } from './store/storeStrike';
import { ElectronCommandStore } from './store/storeCommands';
import { CHARACTER_NAMES_BY_ID, STAGE_NAMES_BY_ID, WebhookService } from './webhookService';
import { ElectronGamesStore } from './store/storeGames';
import { ElectronHighlightStore } from './store/storeHighlights';
import type { HighlightLibrary } from './highlightLibrary';
import { ElectronObsStore } from './store/storeObs';
import { ElectronOverlayStore } from './store/storeOverlay';
import { ObsWebSocket } from './obs';
import { NotAllowed, SecretService } from './secretService';
import { StartggService } from './startggService';
import { withoutAccess } from './errorReporter';
import { mcpContext } from './mcp/mcpContext';
import { pathInHistory } from './history/historyDb';
import { CommandType } from '../../frontend/src/lib/models/types/commandTypes';
import { ConnectionState, LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { isSetComplete } from '../../frontend/src/lib/utils/gamePredicates';
import { rememberStocks, secondsLeft, stockPace, stockPercent, winChances } from '../../frontend/src/lib/utils/winProbability';
import { matchChances } from '../../frontend/src/lib/utils/minigame';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import { asInformation, asksAnHour, cardsBefore, fieldsOf, mostInAnHour } from '../../frontend/src/lib/utils/askAi';
import { keyLabel, showValue, words } from '../../frontend/src/lib/utils/flowLabels';
import { SCENE_NAMES } from '../../frontend/src/lib/utils/flowProblems';
import { evaluateFormula } from '../../frontend/src/lib/utils/formula';
import { applyListOp, fieldValue, itemTokens, listTokens, withList, namesIn, yesNoField, type ListItem, type ListValue } from '../../frontend/src/lib/utils/flowList';
import { answerLists, answerTokens, answerValues, readAnswer, type Answer } from '../../frontend/src/lib/utils/flowAnswer';
import { isPrivate, withoutPrivate, calledExample } from '../../frontend/src/lib/utils/flowWhole';
import { MEDIA_ID, replayItems, textKey } from '../../frontend/src/lib/utils/highlightReel';
import { strikeFlowState } from '../../frontend/src/lib/utils/strikeFlowState';
import { SequenceTracker, type ComboHit, type PlayerSnapshot, type SequenceEvent } from '../utils/sequenceTracker';
import { SCENE_SWITCHING_FLOW, upgradeSceneFlow } from '../../frontend/src/lib/content/sceneFlow';
import { HIGHLIGHTS_FLOW, upgradeHighlightsFlow } from '../../frontend/src/lib/content/highlightsFlow';
import { isAsShipped } from '../utils/shippedHighlights';
import { WebhookEvent } from '../../frontend/src/lib/models/types/webhook';
import type { GameStartTypeExtended } from '../../frontend/src/lib/models/types/slippiData';
import type { GameEndPayload, GameStartPayload, PlayerStatChangePayload, RankChangePayload, StockChangePayload } from '../../frontend/src/lib/models/types/webhook';
import { type Flow, type FlowAction, type FlowContext, type FlowEvent, FlowEventWithTokens, FlowFailure, FlowGameMode, type FlowRun, FlowTokens, type FlowTrigger } from '../../frontend/src/lib/models/types/flow';
import { answerNames, exampleOf, nodeTexts, TRIGGER_TOKENS, wayAfter, wayToRun, waitsForResult, type FlowOutcome, type FlowPassed, type FlowStep, type FlowWay, fillBody, fillSql, fillTemplate, hasNoBody, listShown, listsOf, templateKeys, flowForImport, flowForSharing, gameStartTokens, hideFlow, isJson, knownKeyCheck, migrateFlow, ownFilesOnly, SAMPLE_TOKENS, triggerMatches, validateFlow, webRequests } from '../../frontend/src/lib/utils/flowEngine';
import { flattenState, minigameFlowState, NOBODY, TEAM_COLORS, timeOf, type FlowGameState, type FlowStatePlayer, type FlowStateTeam } from '../../frontend/src/lib/utils/flowState';
import { isWaiting, timeText, withRun, withTime, type FlowRunStep, type FlowTiming, type RecordedRun, type TokensUsed } from '../../frontend/src/lib/utils/flowRun';
import { whyNot } from '../../frontend/src/lib/components/flows/flowOptions';
import { partsOf, SENT_KEY, WAIT_FOR_CALL_MS, type CallLink } from '../../frontend/src/lib/utils/appCall';
import { aiChange, flowText, mergeFlow, withoutAi, type FlowDraft } from '../../frontend/src/lib/utils/flowDraft';
import { secretsIn, siteOf, TYPED_LOOK, TYPED_MOVED, typedGoes, TypedSecrets, type SecretSite } from '../../frontend/src/lib/utils/secrets';
import { isShared, sharedName, typedValue, type SharedValue } from '../../frontend/src/lib/utils/sharedValues';
import { playerKey } from '../../frontend/src/lib/utils/teams';
import type { FightStats } from '../../frontend/src/lib/utils/fightStats';
import type { StrikeState } from '../../frontend/src/lib/models/types/stageStriking';
import { isPlayed, setWinnerOf } from '../../frontend/src/lib/utils/strikeStageStatus';
import { forFile, renameFile } from '../utils/fileNames';
import { overlayPicture } from '../utils/overlayPicture';
import { buildFroggiZip, FROGGI_EXT, readFroggiZip, readJsonEntry, safeName, wrongKindMessage } from '../utils/froggiFile';
import { app, BrowserWindow, dialog, shell } from 'electron';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import fs from 'fs';
import path from 'path';
import { NotificationType } from '../../frontend/src/lib/models/enum';
import type { CalledCard } from '../utils/appCalls';
import { ComboHold, comboKey } from '../utils/comboHold';
import type { PlayerController } from '../../frontend/src/lib/models/types/controller';
import { ratingOf } from '../../frontend/src/lib/utils/playerRankHelper';

/** electron-store: the tokens of the "Another app calls" cards. */
const ADDRESSES_KEY = 'flows.addresses';
/** electron-store flag: the default Scene switching flow was installed once. */
const SCENE_FLOW_SEEDED = 'migrations.sceneFlowInstalled';
/** electron-store: every flow's values + lists (Calculate / List cards), kept across restarts. */
const FLOW_VALUES_KEY = 'flows.values';
// v2: the rule-card version (replaces the first, never-released one once).
const HIGHLIGHTS_FLOW_SEEDED = 'migrations.highlightsFlowInstalledV8';

/** Minimum time between two runs of the same flow (damage events can come in bursts). */
const FLOW_COOLDOWN_MS = 250;
const UNTHROTTLED: FlowEvent['type'][] = ['sequence', 'comboHits', 'stockLost', 'startggMatch'];
/** Up or down, when it is another rank and not only another rating. The first rank of a season is up. */
const rankDirection = (p: RankChangePayload | undefined) =>
	!p?.diff?.rankChanged ? undefined : /^(unranked|pending)?$/i.test(p.before?.rank ?? '') || p.diff.rating > 0 ? ('up' as const) : ('down' as const);
const COMBO_COOLDOWN_MS = 1000;
/** How often a text that is kept up to date looks at the game. */
const LIVE_TEXT_MS = 250;
/** "Repeats": the first run, a moment after the flow goes on or Froggi starts (OBS and the game history need one too). */
const FIRST_RUN_MS = 3000;
/** So long "Try it" waits for an answer from a card's own address. */
const TRY_MS = 8000;
/** A run that hangs (a program that never answers) doesn't stop the clock for ever. */
const LONGEST_RUN_MS = 10 * 60_000;
/** How many rows a lookup keeps in its list. */
const LOOK_UP_ROWS = 50;
/** Cards that can take long (an AI's answer, the import of the game that just ended): the cards beside them don't wait, and
 *  those behind them run as the flow is saved by then. */
const SLOW: FlowAction['type'][] = ['askAi', 'lookUp'];
interface LiveText { flowId: string; action: Extract<FlowAction, { type: 'setText' }>; tokens: FlowTokens }
const answerId = (flow: Pick<Flow, 'id'>, card: Extract<FlowAction, { type: 'httpPost' }>) => `${flow.id}/${card.key?.trim()}`;
/** A message says yes / no, as the editor does. A web request keeps true / false: programs read that. */
const forPeople = (tokens: FlowTokens = {}): FlowTokens => mapValues(tokens, (v) => (v === true ? 'yes' : v === false ? 'no' : v));
/** The event's own values, and the game's and the shared ones as they are now: a set that was closed meanwhile has no names any more. */
const fresh = (tokens: FlowTokens = {}, state: FlowTokens): FlowTokens => ({ ...omitBy(tokens, (_, key) => key.startsWith('state.') || isShared(key)), ...state });
const newToken = () => randomBytes(32).toString('base64url');
/** A test saves nothing that counts: its values are examples. */
const isTest = (event: FlowEventWithTokens) => !event.steps || !!event.run?.isTest;
const messageOf = (err: unknown) => (err instanceof Error ? err.message : String(err));
type FlowTestResult = Parameters<MessageEvents['FlowTestResult']>[0];
/** More cards than any flow runs in one go. */
const MAX_STEPS = 1000;

/**
 * Runs automation flows (see models/types/flow.ts). Events come from the backend — scene changes,
 * controller combos and the game changes the webhook service detects (GameEvent) — and are matched
 * against every flow's When; conditions read the live game state; actions POST or drive OBS.
 */
/** A file goes as a form, with the values of the JSON body beside it: a text as it is, anything else as JSON. */
function formWith(file: { name: string; data: Blob }, body = ''): FormData {
	const values = body.trim() ? (isJson(body) ? JSON.parse(body) : null) : {};
	if (!isPlainObject(values)) throw new Error('With a file, the body has to be JSON like { "content": "Hello" }');
	const form = new FormData();
	for (const [name, value] of Object.entries(values)) form.append(name, typeof value === 'string' ? value : JSON.stringify(value));
	form.append('file', file.data, file.name);
	return form;
}

@singleton()
export class FlowService {
	private repo: Repository<FlowEntity> | undefined;
	private flows: Flow[] = [];
	private lastRun = new Map<string, number>();
	private prevStocks: (number | undefined)[] = [];
	/** Stocks each port had when they were last alive. */
	private stoodWith: Record<number, number> = {};

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('LocalEmitter') private localEmitter: TypedEmitter,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject('BrowserWindow') private mainWindow: BrowserWindow,
		@inject(SqliteOrm) private sqlite: SqliteOrm,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronLiveStatsStore)) private storeLiveStats: ElectronLiveStatsStore,
		@inject(delay(() => ElectronPlayersStore)) private storePlayers: ElectronPlayersStore,
		@inject(delay(() => ElectronSettingsStore)) private storeSettings: ElectronSettingsStore,
		@inject(delay(() => ElectronStrikeStore)) private storeStrike: ElectronStrikeStore,
		@inject(delay(() => ElectronCommandStore)) private storeCommands: ElectronCommandStore,
		@inject(delay(() => WebhookService)) private webhookService: WebhookService,
		@inject(delay(() => ElectronObsStore)) private storeObs: ElectronObsStore,
		@inject(delay(() => ElectronGamesStore)) private storeGames: ElectronGamesStore,
		@inject(delay(() => ElectronHighlightStore)) private storeHighlights: ElectronHighlightStore,
		@inject(delay(() => ObsWebSocket)) private obs: ObsWebSocket,
		@inject(delay(() => SecretService)) private secrets: SecretService,
		@inject(delay(() => StartggService)) private startgg: StartggService,
		@inject(delay(() => ElectronOverlayStore)) private storeOverlay: ElectronOverlayStore,
	) {
		this.log = scopedLog(this.log, 'Flows');
		this.log.info('Initializing Flow Service');
		this.loadValues();
		this.loadDrafts();
		this.addresses = (new Store().get(ADDRESSES_KEY) as Record<string, string> | undefined) ?? {};
		this.secrets.usedNames.push(() => this.flows.flatMap((f) => secretsIn(webRequests(f))));
		void this.load();
		this.initListeners();
	}

	// ── Storage (SQLite) ─────────────────────────────────────────────────────────────────────────
	private async load() {
		await this.sqlite.initializing;
		this.repo = this.sqlite.getRepository(FlowEntity);
		const rows = (await this.repo.find()) ?? [];
		// migrateFlow: renamed {{state.…}} keys + old flow-level format (saved back below when needed).
		this.flows = rows.map((r) => upgradeHighlightsFlow(upgradeSceneFlow(migrateFlow({ ...r, updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : undefined }))));
		// Flow-level singles/doubles → "Game format is" condition (one-time, saved back).
		for (const flow of this.flows.filter((f) => f.format && f.format !== 'any')) await this.saveFlow(flow);
		this.flows.forEach((flow) => (this.keepAddresses(flow), this.keepClocks(flow)));
		await this.hideOldSecrets();
		this.emitFlows();
		await this.seedSceneFlow();
		await this.seedHighlightsFlow();
		await this.keepDiscordLinks();
		this.keepWatch();
	}

	/** Who had beta.102's switch for the players' link on Discord on has the flow that does the same, on. */
	private async keepDiscordLinks() {
		const secret = this.startgg.takeDiscord();
		if (!secret) return;
		const { description: _, ...example } = DEMO_FLOWS.find((f) => f.id === 'demo-players-link')!;
		const nodes = example.nodes.map((n) => (n.kind === 'action' && n.data.type === 'httpPost' ? { ...n, data: { ...n.data, url: `{{secret.${secret}}}` } } : n));
		await this.saveFlow({ ...example, id: 'players-link', nodes, enabled: true });
	}

	/** Flows from before secrets (or from a computer that couldn't encrypt) still hold tokens as text. */
	private async hideOldSecrets() {
		const old = this.flows.map((flow) => ({ flow, hidden: this.hide(flow) })).filter(({ flow, hidden }) => JSON.stringify(flow) !== JSON.stringify(hidden));
		for (const { hidden } of old) await this.store(hidden);
		if (old.length) void this.sqlite.forgetOldText();
	}

	private hide(flow: Flow): Flow {
		return hideFlow(flow, this.secrets.putAway, this.secrets.list());
	}

	private async store(flow: Flow): Promise<Flow> {
		const repo = this.repo ?? this.sqlite.getRepository(FlowEntity);
		await repo.save(repo.create({ id: flow.id, name: flow.name.trim(), enabled: flow.enabled, format: 'any', nodes: flow.nodes, edges: flow.edges, aiNote: flow.aiNote ?? null }));
		const saved = { ...flow, name: flow.name.trim(), updatedAt: new Date().toISOString() };
		this.flows = [...this.flows.filter((f) => f.id !== flow.id), saved];
		this.keepAddresses(saved);
		this.keepClocks(saved);
		this.keepWatch();
		return saved;
	}

	/** Scenes are switched by flows only. The default "Scene switching" flow is installed (enabled) once;
	 *  after that it is the user's — deleting or editing it is respected (Flows page: Restore default). */
	private async seedSceneFlow() {
		const store = new Store();
		if (store.get(SCENE_FLOW_SEEDED)) return;
		const result = await this.saveFlow({ ...SCENE_SWITCHING_FLOW, enabled: true });
		if (!result.ok) return this.log.error('Could not install the Scene switching flow:', result.problems);
		store.set(SCENE_FLOW_SEEDED, true);
		this.log.info('Installed the default Scene switching flow');
	}

	/** The "Highlights" flow is installed once, turned on. A new version (V8: only from the replays, OBS's clips are an example)
	 *  takes the place of one that is off and still as Froggi brought it. One that is on, was changed or was deleted is the user's. */
	private async seedHighlightsFlow() {
		const store = new Store(), mine = this.getFlow(HIGHLIGHTS_FLOW.id);
		if (store.get(HIGHLIGHTS_FLOW_SEEDED)) return;
		const hadOne = Object.keys(store.get('migrations') ?? {}).some((name) => name.startsWith('highlightsFlowInstalled'));
		if (mine ? !mine.enabled && isAsShipped(mine) : !hadOne) {
			const result = await this.saveFlow(HIGHLIGHTS_FLOW);
			if (!result.ok) return this.log.error('Could not install the Highlights flow:', result.problems);
			this.log.info('Installed the Highlights flow');
		}
		store.set(HIGHLIGHTS_FLOW_SEEDED, true);
	}

	/** Put the default "Scene switching" flow back (enabled), replacing the one with its id. */
	async restoreSceneFlow() {
		const result = await this.saveFlow({ ...SCENE_SWITCHING_FLOW, enabled: true });
		if (result.ok) this.notify('Restored the default "Scene switching" flow', NotificationType.Success);
		else this.notify(`Could not restore the scene flow: ${result.problems.join('; ')}`, NotificationType.Danger);
		return result;
	}

	getFlows(): Flow[] {
		return this.flows;
	}

	getFlow(id: string): Flow | undefined {
		return this.flows.find((f) => f.id === id);
	}

	/** Save (create or update). Returns validation problems instead of saving when there are any. Typed tokens and private
	 *  addresses become secrets on the way, whoever saves it: the editor, a phone or an AI. */
	/** `away`: not written at this computer (the AI on a phone, a shared file). `mayAsk`: from there the person's AI may be used. */
	async saveFlow(input: Flow, away = false, mayAsk = true): Promise<{ ok: true; flow: Flow } | { ok: false; problems: string[] }> {
		await this.sqlite.initializing;
		const before = this.getFlow(input.id);
		const draft = this.drafts[input.id];
		// What the AI on a phone wrote in the draft is known from there.
		const flow = ownFilesOnly(upgradeHighlightsFlow(migrateFlow(input)), draft && before ? { ...before, nodes: [...before.nodes, ...draft.flow.nodes] } : before, away);
		// Switching off always works, also for a flow from before a check was there.
		const problems = before && !flow.enabled && isEqual(flow.nodes, before.nodes) ? [] : validateFlow(flow);
		if (problems.length) return { ok: false, problems };
		// Another device can change what the AI is asked, but not start it: it only goes on asking what it asks already, as often.
		const asks = (f?: Flow) => (f?.enabled ? f.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'askAi' ? [[n.data, asksAnHour(f, n.id, n.data)]] : [])) : []);
		if (!mayAsk && asks(flow).length && !isEqual(asks(flow), asks(before))) {
			flow.enabled = false;
			this.messageHandler.sendMessage('Notification', `"${flow.name}" asks the AI: turn it on at the computer`, 'warning' as never);
		}
		const saved = await this.store(this.hide(flow));
		// Only switched on or off (the list): the unsaved changes go on from that.
		if (draft && before && draft.base === flowText(before) && flowText({ ...before, enabled: saved.enabled }) === flowText(saved)) {
			if (draft.flow.enabled === before.enabled) draft.flow = { ...draft.flow, enabled: saved.enabled };
			draft.base = flowText(saved);
			this.keepDrafts();
		}
		this.emitFlows();
		// Its web requests changed: where the earlier ones wanted to send a secret is no question any more.
		if (before && !isEqual(webRequests(before), webRequests(saved)) && this.failures.some((f) => f.flowId === saved.id && f.secret)) {
			this.failures = this.failures.map((f) => (f.flowId === saved.id ? { ...f, secret: undefined } : f));
			this.messageHandler.sendMessage('FlowFailures', this.failures);
		}
		return { ok: true, flow: saved };
	}

	async deleteFlow(id: string) {
		await this.sqlite.initializing;
		await (this.repo ?? this.sqlite.getRepository(FlowEntity)).delete({ id });
		this.flows = this.flows.filter((f) => f.id !== id);
		this.keepAddresses({ id, nodes: [] }, []);
		this.keepClocks({ id, enabled: false, nodes: [] });
		this.keepWatch();
		delete this.drafts[id];
		this.keepDrafts();
		this.timing.delete(id);
		this.recorded.delete(id);
		// Its values and lists go with it.
		if (this.values.delete(id)) this.saveValues();
		this.emitFlows();
	}

	// ── Sharing (.froggi, kind "flow") ───────────────────────────────────────────────────────────
	async exportFlow(id: string) {
		const flow = this.getFlow(id);
		if (!flow) return;
		const { canceled, filePath } = await dialog.showSaveDialog(this.mainWindow, {
			defaultPath: `${safeName(flow.name)}.${FROGGI_EXT}`,
			filters: [{ name: 'Froggi flow', extensions: [FROGGI_EXT] }],
		});
		if (canceled || !filePath) return;
		const zip = buildFroggiZip(
			{ format: 'froggi', version: 1, kind: 'flow', froggiVersion: app.getVersion(), createdAt: new Date().toISOString() },
			{ [`flows/${flow.id}.json`]: Buffer.from(JSON.stringify(flowForSharing(flow), null, 2)) },
		);
		fs.writeFileSync(filePath, zip);
		this.notify(`Exported "${flow.name}" (passwords and tokens stay here, only their names go along)`, NotificationType.Success);
	}

	async importFlowFile() {
		const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
			properties: ['openFile'],
			filters: [{ name: 'Froggi flow', extensions: [FROGGI_EXT] }],
		});
		if (canceled || !filePaths[0]) return;
		try {
			const { manifest, files } = readFroggiZip(fs.readFileSync(filePaths[0]));
			if (manifest.kind !== 'flow') return this.notify(wrongKindMessage(manifest.kind), NotificationType.Warning);
			let imported = 0;
			for (const name of Object.keys(files).filter((f) => f.startsWith('flows/') && f.endsWith('.json'))) {
				const raw = readJsonEntry<Flow>(files, name);
				if (!raw) continue;
				const flow = flowForImport(raw, this.flows.map((f) => f.id), () => `flow-${Date.now().toString(36)}${imported}`, this.secrets.takenNames());
				const result = await this.saveFlow(flow, true);
				if (result.ok) imported++;
				else this.log.warn(`Skipped imported flow "${raw.name}": ${result.problems.join('; ')}`);
			}
			this.notify(imported ? `Imported ${imported} flow${imported === 1 ? '' : 's'}. Off until you turn ${imported === 1 ? 'it' : 'them'} on.` : 'No valid flows in that file', imported ? NotificationType.Success : NotificationType.Warning);
		} catch (err) {
			this.log.error('Flow import failed:', err);
			this.notify('Could not read that file', NotificationType.Danger);
		}
	}

	private notify(message: string, type: NotificationType) {
		this.messageHandler.sendMessage('Notification', message, type);
	}

	private emitFlows() {
		this.sendDrafts(); // before the flows: the page of one waits for it
		this.messageHandler.sendMessage('Flows', this.flows);
		this.messageHandler.sendMessage('FlowAddresses', this.addresses);
	}

	// ── What isn't saved yet ─────────────────────────────────────────────────────────────────────
	/** By flow id. They never run, and only Froggi's own window gets them: a typed password is still in there. */
	private drafts: Record<string, FlowDraft> = {};
	/** The flow whose page is open in Froggi's window, and the selected card. */
	private editing: { id: string; card: string | null } | null = null;
	/** What each kind of AI read last ("window/<flow id>"): only what it changed since counts as its change. */
	private read = new Map<string, Flow>();
	private typed = new TypedSecrets();

	draftOf = (id: string): Flow | undefined => this.drafts[id]?.flow;

	private sendDrafts() {
		this.messageHandler.sendHostMessage('FlowDrafts', this.drafts);
	}

	private onEdit({ id, draft, card, isOpen }: Parameters<MessageEvents['FlowEdit']>[0]) {
		if (isOpen) this.editing = { id, card };
		else if (this.editing?.id === id) this.editing = null;
		const saved = this.getFlow(id);
		// A path typed here is the person's own; one the AI on a phone wrote isn't.
		if (draft && saved) this.drafts[id] = { ...draft, flow: ownFilesOnly(draft.flow, { ...saved, nodes: [...saved.nodes, ...(this.drafts[id]?.flow.nodes ?? [])] }, false) };
		else delete this.drafts[id];
		this.keepDrafts();
		// An address from the moment the card is there, and the one of a card that was only taken off the canvas stays.
		if (saved) this.keepAddresses(saved, this.drafts[id]?.flow.nodes) && this.messageHandler.sendMessage('FlowAddresses', this.addresses);
		if (isOpen) return;
		this.keepDrafts.flush();
		this.sendDrafts();
	}

	/** A file of its own (config.json is read all the time). Typed passwords are encrypted, or left out on a computer that can't. */
	private keepDrafts = debounce(() => {
		try {
			const typed = new TypedSecrets();
			const drafts = mapValues(this.drafts, ({ flow, base, ai }) => {
				const hide = (f: Flow) => hideFlow(f, typed.hide, [], true);
				return { flow: hide(flow), base, ...(ai && { ai: { ...ai, before: hide(ai.before), after: hide(ai.after) } }) };
			});
			const values = Object.keys(typed.all()).length ? this.secrets.lock(JSON.stringify(typed.all())) : null;
			new Store({ name: 'flowDrafts' }).store = { drafts, ...(values && { typed: values }) };
		} catch (err) {
			this.log.warn('Could not keep the unsaved changes of flows', err);
		}
	}, 300);

	private loadDrafts() {
		try {
			const { drafts, typed } = (new Store({ name: 'flowDrafts' }).store ?? {}) as { drafts?: Record<string, FlowDraft>; typed?: string };
			const values = typed && this.secrets.unlock(typed);
			if (drafts) this.drafts = new TypedSecrets(values ? JSON.parse(values) : {}).back(drafts, '');
		} catch (err) {
			this.log.warn('Could not load the unsaved changes of flows', err);
		}
	}

	/** For an AI: what is on the canvas or was left there, else the saved flow. */
	readForAi(id: string, caller: string) {
		const saved = this.getFlow(id);
		if (!saved) return null;
		const draft = this.drafts[id], flow = draft?.flow ?? saved, isOpen = this.editing?.id === id;
		this.read.set(`${caller}/${id}`, flow);
		return { flow: hideFlow(flow, this.typed.hide, [], true), isOpen, isUnsaved: !!draft, card: isOpen ? this.editing!.card : null, missing: draft ? validateFlow(flow) : [] };
	}

	/** The flow that is open in the window, and all with unsaved changes. */
	workedOn() {
		return { open: this.editing, unsaved: Object.entries(this.drafts).map(([id, { flow }]) => ({ id, name: flow.name, missing: validateFlow(flow) })) };
	}

	/**
	 * An AI's version of a flow. Open on the canvas, or with unsaved changes: it goes there, and what runs stays as it is until
	 * somebody saves it (`use`: the AI, because the person said so). Otherwise it is saved. What the person changed meanwhile stays.
	 */
	async changeFromAi(input: Flow, { caller, by, use }: { caller: string; by: string; use: boolean }): Promise<{ ok: true; flow: Flow; isDraft: boolean; isOpen: boolean; kept: string[]; missing: string[] } | { ok: false; problems: string[]; isOld?: boolean }> {
		const { id } = input, saved = this.getFlow(id), draft = this.drafts[id], isOpen = this.editing?.id === id, away = caller === 'phone';
		const base = this.read.get(`${caller}/${id}`);
		const given = upgradeHighlightsFlow(migrateFlow({ ...input, enabled: input.enabled ?? (base ?? saved)?.enabled ?? false, aiNote: input.aiNote ?? (base ?? saved)?.aiNote ?? null }));
		const theirs = this.typed.back(given), hide = (f: Flow) => hideFlow(f, this.typed.hide, [], true), mine = draft?.flow ?? saved;
		const own = draft?.ai ? withoutAi(draft.flow, draft.ai) : mine;
		if (!saved) {
			if (!isEqual(theirs, JSON.parse(JSON.stringify(given)))) return { ok: false, problems: [TYPED_MOVED] }; // a password from another flow
			const result = await this.saveFlow(theirs, away);
			if (result.ok) this.read.set(`${caller}/${id}`, theirs);
			return result.ok ? { ...result, isDraft: false, isOpen, kept: [], missing: [] } : result;
		}
		// It would throw away what it never saw.
		if ((draft && !base) || /\{\{\s*secret\.filled_in_\d+\s*\}\}/.test(JSON.stringify(theirs.nodes))) return { ok: false, problems: [], isOld: true };
		const goes = typedGoes(webRequests(mergeFlow(hide(base ?? saved), given, hide(mine)).flow), webRequests(hide(own)), webRequests(hide(mine)));
		if (goes === 'moved' || this.typed.shows(given, hide(theirs))) return { ok: false, problems: [TYPED_MOVED] };
		const merged = mergeFlow(base ?? saved, theirs, mine);
		const flow = ownFilesOnly(merged.flow, { ...saved, nodes: [...saved.nodes, ...mine.nodes] }, away), missing = [...validateFlow(flow), ...(use && goes === 'look' ? [TYPED_LOOK] : [])];
		const isDraft = (!!draft || isOpen) && !(use && !missing.length);
		if (!isDraft && missing.length) return { ok: false, problems: missing };
		this.read.set(`${caller}/${id}`, theirs);
		const ai = aiChange(draft?.ai, mine, { ...merged, flow }, by);
		// The canvas first: then the saved flow that comes after it is no change from somewhere else.
		if (isOpen) this.messageHandler.sendHostMessage('FlowDraftChanged', { id, from: mine, flow, ai, isUsed: !isDraft });
		if (!isDraft) {
			const result = await this.saveFlow(flow, away);
			if (!result.ok) return result;
			delete this.drafts[id];
			this.keepDrafts();
			this.sendDrafts();
			return { ...result, isDraft, isOpen, kept: merged.kept, missing };
		}
		// Its own notes never run.
		if (flow.aiNote !== saved.aiNote) await this.store({ ...saved, aiNote: flow.aiNote });
		if (flowText(flow) === flowText(saved)) delete this.drafts[id];
		else this.drafts[id] = { flow, base: draft?.base ?? flowText(saved), ai };
		this.keepDrafts();
		this.emitFlows();
		return { ok: true, flow, isDraft, isOpen, kept: merged.kept, missing };
	}

	// ── "Another app calls" ──────────────────────────────────────────────────────────────────────
	/** The secret part of each card's address, by "<flow id>/<card id>". Kept beside the flows, never in one: so an export, a copy,
	 *  an AI and the log never hold it, and an imported flow gets its own. */
	private addresses: Record<string, string> = {};

	/** Did they change? */
	private setAddresses(addresses: Record<string, string>): boolean {
		if (isEqual(addresses, this.addresses)) return false;
		this.addresses = addresses;
		new Store().set(ADDRESSES_KEY, addresses);
		return true;
	}

	/** Every such card of the flow has an address, also one that isn't saved yet, and nothing else of it has one. */
	private keepAddresses({ id, nodes }: Pick<Flow, 'id' | 'nodes'>, unsaved: Flow['nodes'] = this.drafts[id]?.flow.nodes ?? []): boolean {
		const others = Object.entries(this.addresses).filter(([card]) => !card.startsWith(`${id}/`));
		const own = [...nodes, ...unsaved].filter((n) => n.kind === 'trigger' && n.data.type === 'appCall').map((n) => `${id}/${n.id}`).map((card) => [card, this.addresses[card] ?? newToken()]);
		return this.setAddresses(Object.fromEntries([...others, ...own]));
	}

	/** "Wait for a call": the card whose next call is shown there, also while its flow is off or not saved. `device` = the page that waits (none = Froggi's window). */
	private waitsFor: { card: string; until: number; device?: string } | null = null;
	/** "Try it": the cards whose address Froggi calls itself right now. */
	private tries = new Set<string>();

	/** The card a token belongs to. Every one is compared, and as hashes, so the time it takes says nothing about them. */
	calledCard(token: string): CalledCard | null {
		const hash = (text: string) => createHash('sha256').update(text).digest(), asked = hash(token);
		const found = Object.entries(this.addresses).filter(([, own]) => timingSafeEqual(hash(own), asked))[0]?.[0];
		const flow = this.flows.find((f) => f.nodes.some((n) => `${f.id}/${n.id}` === found));
		const isTried = !!found && this.tries.has(found), isWaiting = !!found && !isTried && this.waitsFor?.card === found && Date.now() < this.waitsFor.until;
		if (!found || (!flow && !isWaiting && !isTried)) return null;
		return {
			isOn: !!flow?.enabled || isWaiting || isTried,
			run: (values) => {
				if (isWaiting) {
					const [flowId, card] = found.split('/');
					this.waitsFor = null;
					this.messageHandler.sendMessage('FlowCalled', { flowId, card, example: calledExample(values), at: new Date().toISOString() });
				}
				if (!flow?.enabled) return; // it only showed what it sends
				this.log.info(`Another app called the flow "${flow.name}"`);
				const event = { type: 'appCall' as const, card: found.slice(flow.id.length + 1), payload: values, tokens: { ...this.stateTokens(), ...values } };
				void this.run(flow, this.wayOf(flow, event), event);
			},
		};
	}

	/** "Try it": over the same link and the same way another app calls. While the flow is off or the card isn't saved it only arrives. */
	private async tryCall(flowId: string, cardId: string, link: CallLink, example: string): Promise<Omit<Parameters<MessageEvents['FlowCallTried']>[0], 'card'>> {
		const card = `${flowId}/${cardId}`, token = this.addresses[card], flow = this.getFlow(flowId), { localResource, externalResource } = this.storeSettings.getLocalUrl();
		// Its own links only: a device says which one, never an address.
		const base = new Map<CallLink, string | undefined>([['here', localResource], ['network', externalResource], ['tailscale', this.messageHandler.getTailscaleStatus()?.funnelActive ? this.messageHandler.getTailscaleUrl() : undefined], ['ngrok', this.messageHandler.getNgrokUrl()]]).get(link);
		const noAnswer = { problem: "This link doesn't answer" };
		if (!token || !base) return noAnswer;
		const { query, body } = partsOf(String(example)), url = new URL(`${base.replace(/\/$/, '')}/in/${token}`);
		url.search = new URLSearchParams(query).toString();
		this.tries.add(card);
		try {
			const answer = await fetch(url, { ...(body && { method: 'POST', body, headers: { 'Content-Type': isJson(body) ? 'application/json' : 'text/plain' } }), redirect: 'manual', signal: AbortSignal.timeout(TRY_MS) });
			const said = (await answer.json().catch(() => null)) as { ok?: boolean } | null;
			if (said?.ok) return { runs: !!flow?.enabled && flow.nodes.some((n) => n.id === cardId) };
			return answer.status === 429 ? { problem: 'Called too often. Wait a second.' } : answer.status === 413 ? { problem: 'More than 64 KB is too much' } : { problem: "Froggi isn't at this link" };
		} catch {
			return noAnswer; // the reason would have the address in it
		} finally {
			this.tries.delete(card);
		}
	}

	// ── "Repeats" ────────────────────────────────────────────────────────────────────────────────
	/** The clock of every such card of a flow that is on, by "<flow id>/<card id>". */
	private clocks = new Map<string, { seconds: number; timer: NodeJS.Timeout }>();
	/** The last run of a flow that a clock started: the next one waits for it, also another card's. */
	private turns = new Map<string, Promise<void>>();

	/** A card that keeps its time keeps its clock, however often the flow is saved. */
	private keepClocks({ id, enabled, nodes }: Pick<Flow, 'id' | 'enabled' | 'nodes'>) {
		const wanted = new Map(nodes.flatMap((n) => (enabled && n.kind === 'trigger' && n.data.type === 'every' ? [[n.id, n.data.seconds] as const] : [])));
		for (const [key, clock] of this.clocks) {
			if (!key.startsWith(`${id}/`) || wanted.get(key.slice(id.length + 1)) === clock.seconds) continue;
			clearTimeout(clock.timer);
			this.clocks.delete(key);
		}
		for (const [card, seconds] of wanted) if (!this.clocks.has(`${id}/${card}`)) this.startClock(id, card, seconds);
	}

	private startClock(id: string, card: string, seconds: number) {
		const key = `${id}/${card}`;
		const tick = async () => {
			const next = Date.now() + seconds * 1000;
			await this.inTurn(id, async () => {
				const flow = this.getFlow(id), event = { type: 'every' as const, card, tokens: this.stateTokens() };
				if (flow && this.clocks.get(key) === clock) await this.run(flow, this.wayOf(flow, event), event);
			});
			if (this.clocks.get(key) === clock) clock.timer = setTimeout(tick, Math.max(0, next - Date.now()));
		};
		const clock: { seconds: number; timer: NodeJS.Timeout } = { seconds, timer: setTimeout(tick, FIRST_RUN_MS) };
		this.clocks.set(key, clock);
	}

	/** start.gg is asked with the dashboard closed only while a flow listens. */
	private watched = '';
	private keepWatch() {
		const which = uniq(this.flows.flatMap((f) => (f.enabled ? f.nodes : []).flatMap((n) => (n.kind === 'trigger' && n.data.type === 'startggMatch' ? [n.data.which ?? 'mine'] : [])))).sort();
		if (which.join() === this.watched) return;
		this.watched = which.join();
		this.startgg.watchFor(which);
	}

	/** Never two runs of a flow's clocks at the same time, and never two about start.gg's matches. */
	private inTurn(id: string, run: () => Promise<void>): Promise<void> {
		const turn = (this.turns.get(id) ?? Promise.resolve()).then(async () => {
			let limit: NodeJS.Timeout | undefined;
			await Promise.race([run(), new Promise((resolve) => (limit = setTimeout(resolve, LONGEST_RUN_MS)))]);
			clearTimeout(limit);
		}).catch((err) => this.log.error('A run on the clock failed:', err));
		this.turns.set(id, turn);
		return turn;
	}

	// ── Events → flows ───────────────────────────────────────────────────────────────────────────
	/** The AI of the person at this computer: no device = Froggi's own window. */
	private mayAsk = (device?: string | null) => device == null || !!mcpContext.chatService?.mayUse(device);

	private initListeners() {
		this.clientEmitter.on('FlowsRequest', () => this.emitFlows());
		this.clientEmitter.on('FlowSave', (flow, device) => {
			void this.saveFlow(flow, false, this.mayAsk(device)).then((r) => {
				if (!r.ok) this.messageHandler.sendMessage('Notification', `Flow not saved: ${r.problems.join('; ')}`, 'warning' as never);
			});
		});
		this.clientEmitter.on('FlowEdit', (edit) => this.onEdit(edit));
		this.clientEmitter.on('FlowDelete', (id) => void this.deleteFlow(id));
		this.clientEmitter.on('FlowExport', (id) => void this.exportFlow(id));
		this.clientEmitter.on('FlowImport', () => void this.importFlowFile());
		this.clientEmitter.on('FlowNewAddress', (flowId, cardId) => {
			const card = `${flowId}/${cardId}`;
			if (!this.addresses[card]) return;
			this.setAddresses({ ...this.addresses, [card]: newToken() });
			this.messageHandler.sendMessage('FlowAddresses', this.addresses);
		});
		this.clientEmitter.on('FlowWaitForCall', (flowId, cardId, isOn, device) => {
			const card = `${flowId}/${cardId}`, before = this.waitsFor;
			if (!isOn) return void (before?.card === card && before.device === device && (this.waitsFor = null));
			if (before && before.device !== device && Date.now() < before.until) this.messageHandler.sendInitMessage(before.device, 'FlowWaitTaken');
			this.waitsFor = { card, until: Date.now() + WAIT_FOR_CALL_MS, device };
		});
		this.clientEmitter.on('FlowCallTry', (flowId, cardId, link, example, device) => void this.tryCall(flowId, cardId, link, example).then((tried) => this.messageHandler.sendInitMessage(device, 'FlowCallTried', { card: cardId, ...tried })));
		this.clientEmitter.on('FlowTest', (id, device, card) => void this.testFlow(id, { ask: this.mayAsk(device), obs: device == null || !mcpContext.chatService?.isWithout(device, 'obs'), wait: device == null }, card));
		this.clientEmitter.on('FlowTestGo', (id, card) => this.testGo(id, card));
		this.clientEmitter.on('FlowTimingRequest', (id) => {
			this.timingOpen = id;
			this.sendTiming();
		});
		this.clientEmitter.on('FlowRecord', (id, isOn) => this.record(id, isOn));
		this.clientEmitter.on('FolderChoose', async (current) => {
			const { filePaths } = await dialog.showOpenDialog(this.mainWindow, { properties: ['openDirectory', 'createDirectory'], defaultPath: current || app.getPath('pictures') });
			this.messageHandler.sendHostMessage('FolderChosen', filePaths[0] ?? null);
		});
		this.clientEmitter.on('FlowStateRequest', () => this.messageHandler.sendMessage('FlowState', this.gameStateObject()));
		// "Try it" on a lookup, saved or not: only who asked gets the rows.
		this.clientEmitter.on('FlowLookUp', (id, sql, device) => {
			const flow = this.getFlow(id);
			void this.rowsOf(String(sql), { ...this.stateTokens(), ...(flow && this.valueTokens(flow)) })
				.then((rows) => ({ rows }), (err: Error) => ({ problem: err.message }))
				.then((found) => this.messageHandler.sendInitMessage(device, 'FlowLookedUp', { sql, ...found }));
		});
		// The same on a web request: it is really sent. No value is kept, only the names in the answer.
		this.clientEmitter.on('FlowRequestTry', (id, card, device) => {
			const flow = this.getFlow(id), name = String(card?.key ?? '').trim();
			if (!flow || !name) return;
			let answer = readAnswer(name);
			const tell = (tried: object) => this.messageHandler.sendInitMessage(device, 'FlowRequestTried', { name, ...tried });
			void this.request(flow, card, this.exampleEvent(flow), (got) => (answer = got)).then(() => {
				tell({ shape: answer.shape, ...answerValues(name, answer) });
				return this.keepShapes(id, (key) => (key === name ? answer.shape : undefined));
			}, (err: Error) => tell({ problem: err.message }));
		});

		this.localEmitter.on('LiveStatsSceneChange', (scene: LiveStatsScene) => this.handle({ type: 'sceneChange', scene, tokens: { scene } }));
		this.localEmitter.on('MemoryControllerInput', (inputs: PlayerController) => this.handleController(inputs));
		this.localEmitter.on('GameEvent', (event, payload) => this.handleGameEvent(event, payload));
		this.localEmitter.on('GameFrame', (frame) => {
			// The first frame, not the rules: Froggi can come in while a game is played.
			if (!this.prevStocks.length) this.prevStocks = this.context().players.map((p) => p.stocks);
			rememberStocks(this.stoodWith, frame);
			this.sequences.frame(frame);
		});
		this.localEmitter.on('SidesSwapped', () => (this.prevStocks = [])); // by place: the next frame fills it
		this.localEmitter.on('SetStarted', (set) => this.handle({ type: 'setStart', payload: set, tokens: { ...set } }));
		this.localEmitter.on('MatchOver', (set) => this.handle({ type: 'setEnd', tokens: { ...set } }));
		this.localEmitter.on('StartggMatch', (match, about) => this.handle({ type: 'startggMatch', what: match.what, ...about, payload: match, tokens: { ...match } }));
		this.localEmitter.on('ResultConfirmed', (result, late) => this.handle({ type: 'resultConfirmed', late, payload: result, tokens: { ...result } }));
		this.strike = { ...this.storeStrike.getStrikeState() }; // Froggi can open in the middle of a set
		this.localEmitter.on('StrikeState', (state) => this.onStrike(state));
		this.localEmitter.on('DolphinConnectionState', (state) => {
			if (state !== ConnectionState.Connected && state !== ConnectionState.Disconnected) return;
			const connected = state === ConnectionState.Connected;
			this.handle({ type: 'dolphinConnection', connected, tokens: { connected } });
		});
		this.localEmitter.on('ObsReplaySaved', (file) => this.handle({ type: 'obsReplaySaved', payload: { path: file }, tokens: { path: file, fileName: path.basename(file) } }));
		this.localEmitter.on('ObsChanged', (what) => {
			if (what.type === 'obsSceneChange') return void this.handle({ ...what, payload: what, tokens: { scene: what.sceneName } });
			const { type, active, path: file } = what;
			this.handle({ type, active, payload: { active, path: file ?? null }, tokens: type === 'obsRecord' ? { path: file ?? null, fileName: file ? path.basename(file) : null } : {} });
		});
		this.clientEmitter.on('HighlightReelShown', (key, id) => this.storeHighlights.started(key, id));
		// Highlight Replay elements: a flow list by name (only its replay fields leave Froggi), and the frames
		// of one window of a .slp by id.
		this.clientEmitter.on('ReplayListRequest', (name) => {
			if (typeof name !== 'string' || name.length > 200) return; // anybody with the link can ask
			this.watchedLists.add(name);
			// Made-up names go first: a list that a flow fills is on somebody's overlay.
			const filled = (list: string) => this.flows.some((f) => f.nodes.some((n) => listsOf(n).includes(list)));
			if (this.watchedLists.size > 500) this.watchedLists.delete([...this.watchedLists].find((list) => !filled(list)) ?? name);
			this.sendReplayList(name);
		});
		// Megabytes, and every page asks for its own: only that one gets them.
		this.clientEmitter.on('HighlightFramesRequest', (id, from, to, device) => {
			if (!MEDIA_ID.test(String(id)) || !Number.isInteger(from) || !Number.isInteger(to)) return;
			void this.storeHighlights
				.replayFrames(String(id), from, to)
				.catch((err) => (this.log.warn(`Replay ${id}: could not read frames`, err), null))
				.then((frames) => this.messageHandler.sendInitMessage(device, 'HighlightFrames', `${id}:${from}:${to}`, frames));
		});
		// The page Highlights: only who asked gets its rows, everybody who has it open asks again after a change.
		const library = (change: (library: HighlightLibrary) => void) => {
			if (this.storeHighlights.library) change(this.storeHighlights.library);
			this.messageHandler.sendMessage('HighlightsChanged');
		};
		this.clientEmitter.on('HighlightsRequest', (query, device) => {
			this.messageHandler.sendInitMessage(device, 'Highlights', this.storeHighlights.library?.page(query ?? {}) ?? null);
		});
		this.clientEmitter.on('HighlightStar', (id, starred) => library((l) => l.star(Number(id), !!starred)));
		this.clientEmitter.on('HighlightRemove', (id) => library((l) => l.remove(Number(id))));
		this.clientEmitter.on('HighlightShowFile', async (id) => {
			const file = await this.storeHighlights.path(id);
			if (file && fs.existsSync(file)) shell.showItemInFolder(path.resolve(file)); // Windows: with \, not as OBS writes it
			else this.notify('That file is no longer there', NotificationType.Warning);
		});
		this.localEmitter.on('StrikePlayerAction', (a) => this.handle({ type: 'strikeAction', event: a.event, payload: a, tokens: { event: a.event, player: a.player ? `p${a.player}` : null, playerName: a.playerName, phase: a.phase, stage: a.stage ?? null, character: a.character ?? null, rps: a.rps ?? null } }));
		// No replay found after a game: still "Game ends" (the scene flow moves on from In Game).
		this.localEmitter.on('GameEndWithoutReplay', (gameEnd) => this.handle({ type: 'gameEnd', payload: gameEnd, tokens: { stage: null, method: null, score: null } }));
		this.clientEmitter.on('FlowRestoreSceneDefault', () => void this.restoreSceneFlow());
		this.clientEmitter.on('FlowFailuresRequest', () => this.messageHandler.sendMessage('FlowFailures', this.failures));
		this.clientEmitter.on('FlowFailuresClear', () => {
			this.failures = [];
			this.messageHandler.sendMessage('FlowFailures', this.failures);
		});
	}

	// ── "A set is over" ──────────────────────────────────────────────────────────────────────────
	private strike: Partial<StrikeState> = {};

	/** Once per set, also for one that is cancelled. One that starts over goes on, and one that is opened again ends again. */
	private onStrike(state: StrikeState | undefined) {
		const before = this.strike;
		this.strike = { ...state };
		if (!isPlayed(before) || isPlayed(this.strike)) return;
		const cancelled = state?.phase !== 'setComplete';
		const { p1Name, p2Name, score } = (cancelled ? before : state) as StrikeState;
		const winner = cancelled ? null : setWinnerOf(state) === 1 ? p1Name : p2Name;
		this.handle({ type: 'setEnd', tokens: { p1Name, p2Name, score: `${score.p1}-${score.p2}`, winner, cancelled } });
	}

	// ── Sequences ("A sequence ends") ────────────────────────────────────────────────────────────
	private sequences = new SequenceTracker((e) => this.onSequence(e), undefined, (e) => this.onComboHit(e));

	private onComboHit({ attackerIndex, victimIndex, moves, ...hit }: ComboHit) {
		if (hit.hits < 2 || !this.listensFor('comboHits')) return;
		const attacker = this.fighter(attackerIndex), victim = this.fighter(victimIndex), isCurrentPlayer = this.context().currentPlayerSlot === attacker.slot - 1;
		const tokens = { ...hit, moves: moves.join(', '), lastMove: moves.at(-1) ?? null, player: attacker.slot, playerName: attacker.name, character: attacker.character, victim: victim.slot, victimName: victim.name, victimCharacter: victim.character, isCurrentPlayer };
		this.handle({ type: 'comboHits', hits: hit.hits, player: attacker.slot % 2 ? 1 : 2, isCurrentPlayer, payload: tokens, tokens });
	}

	/** Is a flow with this When card on? */
	private listensFor = (...types: FlowTrigger['type'][]) => this.flows.some((f) => f.enabled && f.nodes.some((n) => n.kind === 'trigger' && types.includes(n.data.type)));

	/** A player of this game by the port: the slot (1 to 4), name and character. */
	private fighter(index: number) {
		const slots = (this.storePlayers.getCurrentPlayers() ?? []).slice(0, 4), at = slots.findIndex((p) => p?.playerIndex === index), p = slots[at];
		const character = this.storeLiveStats.getGameSettings()?.players?.find((s) => s?.playerIndex === index)?.characterId;
		return { slot: at + 1 || index + 1, name: p?.displayName || p?.connectCode || `Port ${index + 1}`, character: character != null ? (CHARACTER_NAMES_BY_ID[character] ?? null) : null };
	}

	private onSequence(e: SequenceEvent) {
		const tokens = this.sequenceTokens(e);
		const { before: _before, after: _after, ...payload } = e;
		this.handle({ type: 'sequence', kind: e.kind, player: tokens.player === 2 || tokens.player === 4 ? 2 : 1, isCurrentPlayer: !!tokens.isCurrentPlayer, payload, tokens });
	}

	/** Keys of a sequence (SEQUENCE_KEYS). Player/victim are slots (1–4); win chance is for the attacker's side. */
	sequenceTokens(e: SequenceEvent): FlowTokens {
		const settings = this.storeLiveStats.getGameSettings();
		const slots = (this.storePlayers.getCurrentPlayers() ?? []).slice(0, 4);
		const attacker = this.fighter(e.attackerIndex);
		const victim = this.fighter(e.victimIndex);
		const side = (attacker.slot - 1) % 2; // slots 1 + 3 = Player 1's side
		const score = this.storeGames.getGameScore() ?? [], match = this.storeLiveStats.getMatch();
		const fightSnap = this.storeLiveStats.fightStats.snapshot();
		const stockSeconds = fightSnap.stockSeconds?.match ?? [];
		const odds = (snap: Record<number, PlayerSnapshot>, frame: number) => {
			const sideOf = (s: number) => slots.flatMap((p, i) => {
				if (!p || i % 2 !== s || !snap[p.playerIndex]) return [];
				const set = fightSnap.match?.[playerKey(p)];
				const fresh = snap === e.after && e.didKill && p.playerIndex === e.victimIndex; // the snapshot still has the percent they died at
				return [{ stocks: snap[p.playerIndex].stocks, percent: fresh ? 0 : snap[p.playerIndex].percent, deaths: set?.deaths, deathPercent: set?.deathPercent }];
			});
			const left = secondsLeft(settings, frame);
			const c = winChances(sideOf(0), sideOf(1), [score[0] ?? 0, score[1] ?? 0], this.storeLiveStats.getBestOf(), left != null ? { secondsLeft: left, stockSeconds } : null);
			return { game: Math.round(c.game[side] * 100), set: match ? 0 : Math.round(c.set[side] * 100) }; // one hit wins no round of Bingo or Iron Man
		};
		const before = odds(e.before, e.startFrame);
		const after = odds(e.after, e.endFrame);
		const victimSideStocks = slots.reduce((n, p, i) => n + (p && i % 2 !== side ? (e.after[p.playerIndex]?.stocks ?? 0) : 0), 0);
		const seconds = Math.round(((e.endFrame - e.startFrame) / 60) * 10) / 10;
		return {
			kind: e.kind,
			player: attacker.slot,
			playerName: attacker.name,
			character: attacker.character,
			isCurrentPlayer: this.context().currentPlayerSlot === attacker.slot - 1,
			victim: victim.slot,
			victimName: victim.name,
			victimCharacter: victim.character,
			hits: e.hits,
			damage: e.damage,
			startPercent: e.startPercent,
			endPercent: e.endPercent,
			seconds,
			hitsPerSecond: Math.round((e.hits / Math.max(seconds, 0.5)) * 10) / 10,
			didKill: e.didKill,
			gameEnding: e.didKill && victimSideStocks === 0,
			teamKills: e.teamKills,
			victimIsCpu: e.victimIsCpu,
			victimInputsPerSecond: e.victimInputsPerSecond,
			openingType: e.openingType || null,
			moves: e.moves.join(', '),
			lastMove: e.moves.at(-1) ?? null,
			offstage: e.offstage,
			victimStocksLeft: e.after[e.victimIndex]?.stocks ?? null,
			// How deep into the game: every player's stocks left after it, of all stocks at the start.
			gameStocksLeft: Object.values(e.after).reduce((n, p) => n + (p?.stocks ?? 0), 0),
			gameStocksTotal: (settings?.players ?? []).reduce((n, p) => n + (p ? (p.startStocks ?? 4) : 0), 0) || null,
			winChanceBefore: before.game,
			winChanceAfter: after.game,
			winChanceSwing: after.game - before.game,
			setChanceSwing: after.set - before.set,
			startTime: e.startTime,
			endTime: e.endTime,
			startFrame: e.startFrame,
			endFrame: e.endFrame,
		};
	}

	// Same feel as Controller Commands: hold the combo 0.5s, then 1s cooldown.
	private comboHold = new ComboHold(500, COMBO_COOLDOWN_MS);
	private heldButtons: Record<string, boolean> | undefined;

	private handleController(inputs: PlayerController) {
		const comboFlows = this.flows.filter((f) => f.enabled && f.nodes.some((n) => n.kind === 'trigger' && n.data.type === 'controllerCombo'));
		if (!comboFlows.length) return this.comboHold.update(null, () => undefined);
		const index = this.storeCommands.getControllerIndex(inputs);
		this.heldButtons = index === undefined ? undefined : (inputs?.[index]?.buttons as unknown as Record<string, boolean>);
		const anyMatch = comboFlows.some((f) =>
			f.nodes.some((n) => n.kind === 'trigger' && triggerMatches(n.data, { type: 'controllerCombo', buttons: this.heldButtons ?? {} })),
		);
		this.comboHold.update(anyMatch ? comboKey(this.heldButtons) : null, () =>
			this.handle({ type: 'controllerCombo', buttons: this.heldButtons ?? {}, tokens: { buttons: comboKey(this.heldButtons)?.replace(/is(\w+?)Pressed/g, '$1') ?? null } }),
		);
	}

	private handleGameEvent(event: WebhookEvent, payload: unknown) {
		switch (event) {
			case WebhookEvent.GameStart: {
				const settings = this.storeLiveStats.getShownSettings();
				this.prevStocks = [];
				// Sequence detection only runs while an enabled flow listens for it.
				if (settings && this.listensFor('sequence', 'comboHits')) this.sequences.start(settings);
				else this.sequences.stop();
				return void this.handle({ type: 'gameStart', payload, tokens: { ...gameStartTokens(this.gameStateObject()), stage: (payload as GameStartPayload)?.stage?.name ?? null, mode: (payload as GameStartPayload)?.mode ?? null, newSet: !!(settings as GameStartTypeExtended | undefined)?.isNewSet } });
			}
			case WebhookEvent.GameEnd:
				this.sequences.stop();
				return void this.handle({ type: 'gameEnd', payload, tokens: this.gameEndTokens(payload as GameEndPayload) });
			case WebhookEvent.RankChange:
				return void this.handle({ type: 'rankChange', direction: rankDirection(payload as RankChangePayload), payload, tokens: this.rankTokens(payload as RankChangePayload) });
			case WebhookEvent.PercentChange: {
				const p = payload as PlayerStatChangePayload;
				[p?.p1, p?.p2, p?.p3, p?.p4].forEach((diff, i) => {
					if (diff && diff.diff > 0) {
						this.handle({
							type: 'damageTaken', player: ((i % 2) + 1) as 1 | 2, isCurrentPlayer: diff.isCurrentPlayer, damage: diff.diff, payload,
							tokens: { player: i + 1, playerName: diff.displayName || diff.connectCode || `Player ${i + 1}`, isCurrentPlayer: diff.isCurrentPlayer, damage: Math.round(diff.diff * 10) / 10, percent: Math.round(diff.current * 10) / 10 },
						});
					}
				});
				return;
			}
			case WebhookEvent.StockChange: {
				const p = payload as StockChangePayload;
				[p?.p1, p?.p2, p?.p3, p?.p4].forEach((diff, i) => {
					if (!diff) return;
					const before = this.prevStocks[i];
					this.prevStocks[i] = diff.current;
					if (before !== undefined && diff.current < before) {
						// Online the last frames are played again (rollback), and the same stock is lost again.
						const lost = `stock:${i}:${diff.current}`;
						if (Date.now() - (this.lastRun.get(lost) ?? 0) < FLOW_COOLDOWN_MS) return;
						this.lastRun.set(lost, Date.now());
						this.handle({
							type: 'stockLost', player: ((i % 2) + 1) as 1 | 2, isCurrentPlayer: diff.isCurrentPlayer, payload,
							tokens: { player: i + 1, playerName: diff.displayName || diff.connectCode || `Player ${i + 1}`, isCurrentPlayer: diff.isCurrentPlayer, stocksLeft: diff.current },
						});
					}
				});
				return;
			}
		}
	}

	// ── Test ─────────────────────────────────────────────────────────────────────────────────────
	/** The test that runs, or stopped last: one at a time. */
	private test: { run: FlowRun; results: FlowTestResult['results']; stopped?: string; isReal: (action: FlowAction, secret: SecretSite) => boolean; done: () => void } | null = null;

	/** Goes the real way once, also when the flow is off: from the When card that is selected or leads to `card`, with its example values,
	 *  over And cards that read the game as it is now. It stops where one says no. `wait`: with its Timers, as it will be. */
	async testFlow(id: string, may: NonNullable<FlowRun['may']> = { ask: true, obs: true, wait: true }, card?: string | null) {
		const saved = this.getFlow(id);
		if (!saved) return;
		this.stopTest();
		const flow = { ...saved, enabled: true }, whens = flow.nodes.filter((n) => n.kind === 'trigger'), before = card ? cardsBefore(flow.edges, card) : new Set();
		const when = whens.find((n) => n.id === card) ?? whens.find((n) => before.has(n.id)) ?? whens.find((n) => flow.edges.some((e) => e.source === n.id)) ?? whens[0];
		const live = this.liveTokens(), event = this.exampleEvent(flow), known = this.secrets.list();
		/** Does it go there without the example values too? A site made of those is none to allow. */
		const isReal = (action: FlowAction, { site }: SecretSite) =>
			action.type === 'httpPost' && [siteOf(action.url, known), siteOf(action.oauth?.tokenUrl, known), siteOf(fillTemplate(action.url, live, '', encodeURIComponent, () => 'x'))].includes(site);
		const run: FlowRun = { ...this.newRun(flow, true), may, stops: new Map() };
		await new Promise<void>((done) => {
			this.test = { run, results: [], isReal, done };
			const way: FlowWay = when ? [{ nodeId: when.id, holds: null }, ...wayAfter(flow, when.id, this.context(), this.forAnd({ ...event, run }, this.tokensNow(flow, event)))] : [];
			void this.run(flow, way, { ...event, ...(when?.kind === 'trigger' && { type: when.data.type }), run } as FlowEventWithTokens);
		});
		await this.keepShapes(id, (name) => this.answers.get(`${id}/${name}`)?.shape);
	}

	/** An And card of a test reads the game as it is, also where a Then card gets an example. */
	private forAnd = (event: FlowEventWithTokens, tokens: FlowTokens): FlowTokens => (event.run?.isTest ? { ...tokens, ...this.stateTokens(), ...event.run.shared } : tokens);

	/** "Go on anyway", "Go on now", or no card: the test ends. */
	private testGo(id: string, card: string | null) {
		const test = this.test;
		if (test?.run.flowId !== id) return;
		if (!card) return this.stopTest();
		const go = test.run.stops!.get(card);
		test.run.stops!.delete(card);
		go?.();
	}

	private stopTest() {
		const run = this.test?.run;
		if (!run?.open) return;
		run.isStopped = true;
		for (const [key, { run: of }] of this.waiting) if (of === run) this.cancelTimer(key);
		this.over(run); // what still answers is no longer listened to
	}

	/** The cards behind a web request offer what it answered in a test from then on. */
	private async keepShapes(id: string, shapeOf: (name: string) => string[] | undefined) {
		const flow = this.getFlow(id);
		const nodes = flow?.nodes.map((n) => {
			const answer = n.kind === 'action' && n.data.type === 'httpPost' ? shapeOf(n.data.key?.trim() ?? '') : undefined;
			return answer ? ({ ...n, data: { ...n.data, answer } } as typeof n) : n;
		});
		if (flow && !isEqual(nodes, flow.nodes)) await this.saveFlow({ ...flow, nodes: nodes! });
	}

	/** What the game says right now, without what is empty. */
	private liveTokens(): FlowTokens {
		return omitBy(this.stateTokens(), (v) => v === null);
	}

	/** What a test runs with: example values of the When cards, the game as it is now, and the flow's values. */
	private exampleEvent(flow: Flow): FlowEventWithTokens {
		const trigger = flow.nodes.find((n) => n.kind === 'trigger');
		const type = trigger?.kind === 'trigger' ? trigger.data.type : 'gameStart';
		const sent = Object.assign({}, ...flow.nodes.map((n) => (n.kind === 'trigger' && n.data.type === 'appCall' ? exampleOf(n.data) : {}))) as FlowTokens;
		return { type, tokens: { ...SAMPLE_TOKENS, ...sent, ...this.liveTokens(), ...this.valueTokens(flow) } } as FlowEventWithTokens;
	}

	/** Run every flow this event triggers. Returns whether anything ran. */
	private handle(trigger: FlowEventWithTokens): boolean {
		if (!this.flows.length) return false;
		const event = { ...trigger, tokens: { ...this.stateTokens(), ...trigger.tokens } } as FlowEventWithTokens;
		const ctx = this.context();
		let ran = false;
		for (const flow of this.flows) {
			const way = this.wayOf(flow, event, ctx);
			if (!way.length) continue;
			if (!way.some((at) => 'action' in at)) {
				// An And card said no: only told to who looks.
				if (this.isSeen(flow.id)) void this.run(flow, way, event);
				continue;
			}
			// Per flow AND trigger type: throttles bursts (damage) without dropping a different trigger
			// of the same flow (e.g. the Scene switching flow's game end right after a scene change).
			// Combos, punishes and lost stocks are never throttled (two KOs can come in the same frame).
			const runKey = `${flow.id}:${event.type}`;
			if (!UNTHROTTLED.includes(event.type) && Date.now() - (this.lastRun.get(runKey) ?? 0) < FLOW_COOLDOWN_MS) continue;
			this.lastRun.set(runKey, Date.now());
			ran = true;
			// Several matches can end between two looks at start.gg.
			if (event.type === 'startggMatch') void this.inTurn(flow.id, () => this.run(flow, this.wayOf(flow, event), event));
			else void this.run(flow, way, event);
		}
		return ran;
	}

	/** What an event runs. An And card right behind the When card reads the flow's values too. */
	private wayOf(flow: Flow, event: FlowEventWithTokens, ctx = this.context()): FlowWay {
		return wayToRun(flow, event, ctx, () => this.tokensNow(flow, event));
	}

	/** Own copy per flow (Calculate / List / error change its keys) with the flow's values. Over once its slow cards are done
	 *  too, and what they led to; a Timer card goes on by itself. */
	private async run(flow: Flow, way: FlowWay, event: FlowEventWithTokens) {
		const run = event.run ?? this.newRun(flow);
		await this.walk(flow, way, { ...event, run, computed: new Set(), at: Date.now(), tokens: this.tokensNow(flow, event) });
	}

	/** A part of a run: its cards, and the slow ones with what they lead to. */
	private async walk(flow: Flow, way: FlowWay, event: FlowEventWithTokens) {
		const slow: Promise<void>[] = [];
		event.run!.open++;
		await this.runSteps(flow, way, { ...event, slow, steps: { count: 0 } });
		for (const done of slow) await done; // it grows meanwhile
		this.release(event.run!);
	}

	/** Run steps in order. A card that waits for its result (yes/no, can fail, changes keys) picks its
	 *  output from the result; the cards after it run with the keys as they are then (Calculate keys, {{error}}). */
	private async runSteps(flow: Flow, way: FlowWay, event: FlowEventWithTokens) {
		for (const step of way) {
			if (event.run?.isStopped) return;
			if (!('action' in step)) {
				this.passed(flow, step, event);
				continue;
			}
			if (event.steps && ++event.steps.count > MAX_STEPS) {
				if (event.steps.count === MAX_STEPS + 1) this.recordFailure(flow, step.action.type, new Error('Stopped: these cards lead back to each other. Put a Timer card between them.'), step.nodeId);
				return;
			}
			if (step.action.type === 'timer') {
				this.startTimer(flow, step, step.action, event);
				continue;
			}
			const isSlow = SLOW.includes(step.action.type);
			const done = this.runStep(flow, step, isSlow ? { ...event } : event);
			if (isSlow) event.slow?.push(done);
			else await done;
		}
	}

	/** What the next cards of a run get: `tokens` with the flow's values as they are now. Of an answer from before a newer one nothing stays. */
	private tokensNow(flow: Flow, event: FlowEventWithTokens, tokens = event.tokens): FlowTokens {
		const names = answerNames(flow).filter((name) => !event.computed?.has(name));
		return { ...(names.length ? omitBy(tokens, (_, key) => names.includes(key.split('.')[0])) : tokens), ...this.valueTokens(flow, event.computed) };
	}

	private async runStep(flow: Flow, step: FlowStep, event: FlowEventWithTokens) {
		const { action, nodeId: card, edge } = step, { run } = event, test = run?.isTest ? this.test : null;
		const isSlow = SLOW.includes(action.type);
		let outcome: FlowOutcome = 'continue', detail: string | undefined;
		// What another flow saved a moment ago counts. "Calculate" reads and saves in one go, so of two that raise the same value none is lost.
		event.tokens = { ...event.tokens, ...this.sharedNow(), ...run?.shared };
		this.tell(run, flow, () => ({ card, edge, state: 'runs', ...this.readBy(flow, card, event.tokens) }));
		const start = performance.now();
		try {
			if (action.type === 'askAi' && run?.may?.ask === false) throw new Error('Test it at the computer');
			if (action.type.startsWith('obs') && run?.may?.obs === false) throw new Error('OBS is switched off for this phone');
			detail = (await this.runAction(flow, action, event)) ?? undefined;
			if (!test && (action.type === 'lookUp' || (action.type === 'httpPost' && action.key?.trim()))) this.forgetFailure(flow, card);
		} catch (err) {
			if (isSlow && !test && !this.getFlow(flow.id)?.enabled) return; // nobody waits for it anymore
			outcome = 'error';
			detail = messageOf(err);
			event.tokens = { ...event.tokens, error: detail };
			if (!run?.isTest) this.recordFailure(flow, action.type, err, card);
			const secret = test && err instanceof NotAllowed && err.secret && test.isReal(action, err.secret) ? err.secret : undefined;
			test?.results.push({ action: action.type, ok: false, detail, ...(secret && { secret }) });
		}
		if (run?.isStopped) return;
		this.took(run, flow, card, action, performance.now() - start);
		if (outcome === 'continue') test?.results.push({ action: action.type, ok: true, detail: detail ?? 'Done' });
		this.tell(run, flow, () => ({ card, edge, state: outcome === 'error' ? 'failed' : 'done', detail, ms: performance.now() - start }), event.tokens);
		if (!waitsForResult(action)) return;
		const now = isSlow && !test ? this.getFlow(flow.id) : flow; // it may be changed, off or gone by now
		if (!now) return;
		// The game's values stay as the AI was told them: seconds after "Game ends" the last stocks and percent are gone. The time goes on.
		const game = test ? { ...event.tokens, ...this.liveTokens(), ...run!.shared } : isSlow ? { ...event.tokens, ...this.sharedNow(), ...flattenState(timeOf(Date.now()), 'state.time') } : fresh(event.tokens, this.stateTokens());
		const tokens = this.tokensNow(now, event, game);
		await this.runSteps(now, wayAfter(now, card, this.context(), this.forAnd(event, tokens), outcome), { ...event, tokens });
	}

	// ── What a run does, for the flow's page, and how long it took ───────────────────────────────
	private runs = 0;
	private newRun = ({ id }: Pick<Flow, 'id'>, isTest = false): FlowRun => ({ id: ++this.runs, flowId: id, isTest, open: 0, start: performance.now(), ran: 0, own: 0, waited: 0, timers: new Set() });
	private timing = new Map<string, Pick<FlowTiming, 'whole' | 'own' | 'waiting' | 'cards' | 'tokens'>>();
	/** "Record runs": in memory, for the flows that have it on. And the steps of the runs that go on. */
	private recorded = new Map<string, RecordedRun[]>();
	private told = new Map<FlowRun, FlowRunStep[]>();
	/** The flow whose "Timing" is open. */
	private timingOpen: string | null = null;

	/** Does somebody look at what it does? */
	private isSeen = (id: string) => this.editing?.id === id || this.recorded.has(id);

	private tell(run: FlowRun | undefined, { id }: Pick<Flow, 'id'>, step: () => Omit<FlowRunStep, 'flowId' | 'run' | 'isTest'>, tokens: FlowTokens = {}) {
		if (!run || !this.isSeen(id)) return;
		const { detail, ...rest } = step();
		// The flow's page can be on stream: links to this computer stay out of it.
		const told: FlowRunStep = { flowId: id, run: run.id, isTest: run.isTest, ...rest, ...(detail && { detail: withoutPrivate(withoutAccess(detail), tokens).slice(0, 600) }) };
		if (this.editing?.id === id) this.messageHandler.sendHostMessage('FlowStep', omit(told, 'read'));
		if (this.recorded.has(id)) this.told.set(run, [...(this.told.get(run) ?? []), told]);
	}

	/** A When card that fired, with its first values, or an And card and what it said. */
	private passed(flow: Flow, { nodeId: card, edge, holds }: FlowPassed, event: FlowEventWithTokens) {
		const node = flow.nodes.find((n) => n.id === card)!, { run, tokens = {} } = event;
		if (!run?.isTest && !this.isSeen(flow.id)) return;
		if (node.kind === 'trigger') {
			const { type } = node.data, keys = node.data.type === 'appCall' ? Object.keys(run?.isTest ? exampleOf(node.data) : tokens).filter((key) => SENT_KEY.test(key) && key !== 'body' && !/\.count$/.test(key)) : TRIGGER_TOKENS[type];
			const filled = keys.filter((key) => tokens[key] !== null && tokens[key] !== undefined && tokens[key] !== '').slice(0, 3);
			return this.tell(run, flow, () => ({ card, state: 'done', detail: filled.map((key) => `${keyLabel(key, [type])}: ${isPrivate(key) ? 'hidden' : showValue(tokens[key])}`).join('\n') }), tokens);
		}
		if (node.kind !== 'condition') return;
		const now = this.forAnd(event, tokens), stops = !holds && !flow.edges.some((e) => e.source === card && e.sourceHandle === 'false');
		const why = holds ? undefined : whyNot(node.data, this.context(), now);
		if (run?.isTest && this.test && stops) {
			this.test.stopped = why;
			run.stops?.set(card, () => {
				this.test!.stopped = undefined;
				if (!run.open) run.start = performance.now(); // it waited for the person
				void this.walk(flow, wayAfter(flow, card, this.context(), now), event);
			});
		}
		this.tell(run, flow, () => ({ card, edge, state: holds ? 'yes' : 'no', detail: why, ...(stops && { stops }), ...this.readBy(flow, card, now) }), now);
	}

	/** For a recorded run: the values its texts and formulas name. */
	private readBy(flow: Flow, card: string, tokens: FlowTokens = {}): Pick<FlowRunStep, 'read'> {
		if (!this.recorded.has(flow.id)) return {};
		const node = flow.nodes.find((n) => n.id === card)!, keys = nodeTexts(node).flatMap((text) => templateKeys(text)).filter((key) => key in tokens);
		return keys.length ? { read: Object.fromEntries(keys.map((key) => [key, isPrivate(key) ? 'hidden' : typeof tokens[key] === 'string' ? withoutPrivate(withoutAccess(String(tokens[key])), tokens).slice(0, 200) : tokens[key]])) } : {};
	}

	private took(run: FlowRun | undefined, { id }: Flow, card: string, { type }: FlowAction, ms: number) {
		if (!run) return;
		run.ran++;
		run[isWaiting(type) ? 'waited' : 'own'] += ms;
		const timing = this.timing.get(id) ?? { cards: {} };
		this.timing.set(id, { ...timing, cards: { ...timing.cards, [card]: withTime(timing.cards[card], ms) } });
	}

	private release(run: FlowRun) {
		if (!--run.open && !run.isStopped) this.over(run);
	}

	/** Nothing of it runs or waits any more. */
	private over(run: FlowRun) {
		const ms = performance.now() - run.start, id = run.flowId, timing = this.timing.get(id);
		if (run.ran && timing && !run.isStopped && !run.isCounted) this.timing.set(id, { ...timing, whole: withTime(timing.whole, ms), own: withTime(timing.own, run.own), waiting: withTime(timing.waiting, run.waited) });
		run.isCounted ||= !!run.ran;
		this.tell(run, { id }, () => ({ state: 'end', ms }));
		const steps = this.told.get(run);
		this.told.delete(run);
		if (steps && this.recorded.has(id)) this.recorded.set(id, withRun(this.recorded.get(id)!, { run: run.id, at: new Date(Date.now() - ms).toISOString(), isTest: run.isTest, ms, steps }));
		if (this.timingOpen === id) this.sendTiming();
		if (!run.isTest || this.test?.run !== run) return;
		const { results, stopped, done } = this.test;
		this.messageHandler.sendMessage('FlowTestResult', { flowId: id, at: new Date().toISOString(), results, ...(stopped && { stopped }) });
		done();
	}

	timingOf = (id: string): FlowTiming => ({ cards: {}, ...this.timing.get(id), flowId: id, isRecording: this.recorded.has(id), recorded: this.recorded.get(id) ?? [] });

	/** Off: what was recorded is gone. */
	record(id: string, isOn: boolean) {
		if (!isOn) this.recorded.delete(id);
		else if (this.getFlow(id) && !this.recorded.has(id)) this.recorded.set(id, []);
		if (this.timingOpen === id) this.sendTiming();
	}

	/** A flow can run many times a second. */
	private sendTiming = debounce(() => this.timingOpen && this.messageHandler.sendHostMessage('FlowTiming', this.timingOf(this.timingOpen)), 200, { leading: true, maxWait: 500 });

	private context(): FlowContext {
		const settings = this.storeLiveStats.getGameSettings();
		const frame = this.storeLiveStats.getGameFrame();
		const players = this.storePlayers.getCurrentPlayers() ?? [];
		const code = this.storeSettings.getCurrentPlayerConnectCode();
		const slot = players.findIndex((p) => code && p?.connectCode === code);
		const mode = this.storeLiveStats.getGameMode() as FlowGameMode | undefined;
		return {
			scene: this.storeLiveStats.getStatsScene(),
			mode,
			isTeams: !!settings?.isTeams,
			players: [0, 1, 2, 3].map((i) => {
				const post = frame?.players?.[players[i]?.playerIndex ?? i]?.post;
				// Doubles: whoever is out has no frames any more.
				return { stocks: post?.stocksRemaining ?? (frame && settings?.isTeams && players[i] ? 0 : undefined), percent: post?.percent ?? undefined };
			}),
			currentPlayerSlot: slot >= 0 ? slot : undefined,
			strikePhase: this.storeStrike.getStrikeState()?.phase,
			obsScene: this.storeObs.getConnection()?.scenes?.currentProgramSceneName,
			replayBufferActive: !!this.storeObs.getConnection()?.replayBufferState?.outputActive,
			obsLive: this.storeObs.getLive(),
		};
	}

	// ── Failures (Flows → Problems, MCP get_flow_problems) ───────────────────────────────────────
	private failures: FlowFailure[] = [];

	private recordFailure(flow: Flow, action: string, err: unknown, card: string) {
		const message = err instanceof Error ? err.message : String(err);
		const others = this.failures.filter((f) => f.flowId !== flow.id || f.card !== card || f.message !== message);
		// On a clock the same thing goes wrong every few minutes.
		if (others.length === this.failures.length) this.log.error(`Flow "${flow.name}" action ${action} failed:`, message);
		this.failures = [{ at: new Date().toISOString(), flowId: flow.id, flowName: flow.name, action, card, message, ...(err instanceof NotAllowed && { secret: err.secret }) }, ...others].slice(0, 30);
		this.messageHandler.sendMessage('FlowFailures', this.failures);
	}

	/** It works again, and nothing was lost meanwhile. */
	private forgetFailure(flow: Flow, card: string) {
		const others = this.failures.filter((f) => f.flowId !== flow.id || f.card !== card);
		if (others.length === this.failures.length) return;
		this.failures = others;
		this.messageHandler.sendMessage('FlowFailures', this.failures);
	}

	/** Recent action failures, newest first (memory only). */
	getFailures(): FlowFailure[] {
		return this.failures;
	}

	// ── Values (Calculate / List cards) ────────────────────────────────────────────────────────
	/** flow id → name → number / list. A value stays (also for the flow's next runs, and restarts) until a
	 *  Clear values card clears it — nothing resets on its own. Each flow has its own values. */
	private values = new Map<string, Record<string, number | ListItem[]>>();

	/** The flow's values as keys: every name its Calculate / List cards set — unset or cleared reads as
	 *  empty (0 in a formula); a list gives {{list}} (values joined) and {{list.count}} — and what its web requests were answered. */
	/** `own`: the Calculate keys this run set itself and the answers it got itself — they stay the run's (two punishes waiting
	 *  on their timers each keep their own score); every other value and every list is read as it is now (a counter
	 *  another run raised meanwhile is not lost). */
	valueTokens(flow: Flow, own?: Set<string>): FlowTokens {
		const values = this.values.get(flow.id) ?? {};
		const tokens: FlowTokens = Object.assign({}, ...this.answersOf(flow, own).map(answerTokens));
		for (const n of flow.nodes) {
			if (n.kind !== 'action') continue;
			if (n.data.type === 'calculate' && (own?.has(n.data.key.trim()) || isShared(n.data.key))) continue;
			if (n.data.type === 'calculate') {
				const v = values[n.data.key.trim()];
				tokens[n.data.key.trim()] = typeof v === 'number' ? v : null;
			}
			for (const list of listsOf(n)) Object.assign(tokens, listTokens(list, this.list(flow, list)));
		}
		return tokens;
	}

	/** Every list of the flow by name (empty when not set yet), those that its web requests got too — for list functions in formulas. */
	private lists(flow: Flow): Record<string, ListItem[]> {
		return Object.assign(Object.create(null), ...this.answersOf(flow).map(({ lists }) => lists), Object.fromEntries(flow.nodes.flatMap(listsOf).map((list) => [list, this.list(flow, list)])));
	}

	/** What each web request of a flow was answered last ("Save the answer as"). The flow's next runs have it too, also while the
	 *  site is down. In memory only: it can be long, and the file with the other values is read all the time. */
	private answers = new Map<string, Answer>();

	private answersOf(flow: Flow, own?: Set<string>): Answer[] {
		return flow.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'httpPost' && n.data.key?.trim() && !own?.has(n.data.key.trim()) ? [this.answers.get(answerId(flow, n.data)) ?? { ...readAnswer(n.data.key.trim()), lists: mapValues(answerLists(n.data), () => []) }] : []));
	}

	/** Works out the formulas of a flow's cards. */
	private formulas(flow: Flow) {
		const lists = this.lists(flow);
		const isKey = knownKeyCheck(flow);
		return (formula: string | number, tokens: FlowTokens = {}) => evaluateFormula(String(formula), tokens, lists, { isKey });
	}

	private list(flow: Flow, key: string): ListItem[] {
		const v = this.values.get(flow.id)?.[key.trim()];
		return Array.isArray(v) ? v : [];
	}

	/** Into Values, where every flow and overlay has it. A test only says what it would be: its numbers are examples. */
	private share(key: string, value: SharedValue, event: FlowEventWithTokens): string {
		if (!isTest(event)) mcpContext.sharedValues!.set(key, value);
		else if (event.run) event.run.shared = { ...event.run.shared, [key]: value };
		event.tokens = { ...event.tokens, [key]: value };
		return `${sharedName(key)} = ${showValue(value)}${isTest(event) ? ' (a test saves nothing under Values)' : ''}`;
	}

	private sharedNow = () => flattenState(mcpContext.sharedValues?.own ?? {}, 'shared');

	private setValue(flow: Flow, key: string, value: number | ListItem[] | undefined) {
		const values = { ...this.values.get(flow.id) };
		if (value === undefined) delete values[key];
		else values[key] = value;
		this.values.set(flow.id, values);
		this.saveValues();
		if (value === undefined || Array.isArray(value)) {
			this.listChanged.set(key, { flowId: flow.id, at: Date.now() });
			if (this.watchedLists.has(key)) this.sendReplayList(key);
			// Media elements that play this list go on with it as it is now, as the Highlight Replay elements do.
			for (const [media, { flowId, list, onlyOwn }] of this.played)
				if (flowId === flow.id && list === key) void this.storeHighlights.setMediaList(media, value ?? [], onlyOwn).catch((err) => this.log.warn(`Media "${media}":`, err));
		}
	}
	/** Media name → the list a "Set media" card put on it. */
	private played = new Map<string, { flowId: string; list: string; onlyOwn?: boolean }>();

	// ── Lists for Highlight Replay elements ───────────────────────────────────────────────────────
	/** List name → the flow that changed it last and when (a name used by two flows: the last change wins). */
	private listChanged = new Map<string, { flowId: string; at: number }>();
	/** Lists an overlay asked for — sent again whenever they change. */
	private watchedLists = new Set<string>();

	private async sendReplayList(name: string) {
		const last = this.listChanged.get(name);
		const owner = last?.flowId ?? [...this.values.entries()].find(([, v]) => Array.isArray(v[name]))?.[0];
		const list = owner ? this.values.get(owner)?.[name] : undefined;
		// Windows end where their game ends: every screen then knows each highlight's exact length up front and
		// switches the moment its frames run out.
		const items = await Promise.all(
			replayItems(Array.isArray(list) ? list : []).map(async (i) => {
				const lastFrame = await this.storeHighlights.lastFrame(i.replay).catch(() => null);
				return lastFrame !== null && i.endFrame > lastFrame ? { ...i, endFrame: Math.max(i.startFrame + 1, lastFrame) } : i;
			}),
		);
		this.messageHandler.sendMessage('ReplayList', { name, items, changedAt: last?.at ?? 0 });
	}

	/** Values + lists are kept across restarts (a daily highlight list must survive one) — electron-store. */
	private saveValues = debounce(() => {
		try {
			new Store().set(FLOW_VALUES_KEY, Object.fromEntries(this.values));
		} catch (err) {
			this.log.warn('Could not save flow values', err);
		}
	}, 1000);

	private loadValues() {
		try {
			const saved = new Store().get(FLOW_VALUES_KEY) as Record<string, Record<string, number | ListItem[]>> | undefined;
			for (const [flowId, values] of Object.entries(saved ?? {})) this.values.set(flowId, values);
		} catch (err) {
			this.log.warn('Could not load flow values', err);
		}
	}

	// ── Timer cards ──────────────────────────────────────────────────────────────────────────────
	/** Running timers by key (keys are shared by all flows, so any flow can cancel them). */
	private timers = new Map<string, NodeJS.Timeout>();

	/** The run that goes on after each of them. */
	private waiting = new Map<string, { run: FlowRun; cancel: () => void }>();
	/** A test has its own: it never stops or restarts the one of a real run. */
	private timerKey = (name: string, event: FlowEventWithTokens) => `${event.run?.isTest ? 'a test: ' : ''}${fillTemplate(name, event.tokens, '').trim()}`;

	private startTimer(flow: Flow, { nodeId: card, edge }: FlowStep, timer: Extract<FlowAction, { type: 'timer' }>, event: FlowEventWithTokens) {
		const key = this.timerKey(timer.key, event), start = performance.now();
		let run = event.run ?? this.newRun(flow);
		// The cards lead back here: a test goes round once, for a real flow every round is a run.
		if (run.isTest && cardsBefore(flow.edges, card).has(card)) {
			this.test?.results.push({ action: 'timer', ok: true, detail: 'Then it starts over' });
			return this.tell(run, flow, () => ({ card, edge, state: 'done', detail: 'Then it starts over' }));
		}
		if (run.timers.has(card)) run = this.newRun(flow);
		run.timers.add(card);
		event = { ...event, run };
		this.cancelTimer(key);
		// A number, or a formula — e.g. {{clips.first.seconds}} to wait as long as a highlight plays.
		let seconds = 0;
		try {
			seconds = this.formulas(flow)(timer.seconds ?? 0, { ...event.tokens, ...this.valueTokens(flow, event.computed) });
		} catch (err) {
			this.log.warn(`Flow "${flow.name}": timer "${key}" — ${messageOf(err)}`);
		}
		this.log.info(`Flow "${flow.name}": timer "${key}" ${seconds}s`);
		// ponytail: at least 0.1 s, so a loop whose time reads 0 can't spin.
		seconds = run.may?.wait === false ? 0 : Math.max(0.1, Number(seconds) || 0);
		run.open++;
		this.tell(run, flow, () => ({ card, edge, state: 'waits', until: Date.now() + seconds * 1000, ...this.readBy(flow, card, event.tokens) }));
		const isOver = (detail: string) => {
			clearTimeout(this.timers.get(key));
			this.timers.delete(key);
			this.waiting.delete(key);
			run.stops?.delete(card);
			if (run.isStopped) return;
			this.took(run, flow, card, timer, performance.now() - start);
			if (run.isTest) this.test?.results.push({ action: 'timer', ok: true, detail });
			this.tell(run, flow, () => ({ card, edge, state: 'done', detail, ms: performance.now() - start }));
		};
		const go = async () => {
			isOver(`Waited ${timeText(seconds * 1000)}`);
			const current = run.isTest ? flow : this.getFlow(flow.id); // edited or turned off meanwhile → use what is saved now
			if (current) {
				const tokens = this.tokensNow(current, event, run.isTest ? event.tokens : fresh(event.tokens, this.stateTokens()));
				await this.walk(current, wayAfter(current, card, this.context(), this.forAnd(event, tokens)), { ...event, tokens });
			}
			this.release(run);
		};
		this.waiting.set(key, { run, cancel: () => (isOver('Cancelled'), this.release(run)) });
		run.stops?.set(card, () => void go());
		this.timers.set(key, setTimeout(go, seconds * 1000));
	}

	private cancelTimer(key: string) {
		const waits = this.waiting.get(key);
		waits?.cancel();
		return !!waits;
	}

	/** Runs one card; a thrown error = its Error output. */
	private async runAction(flow: Flow, action: FlowAction, event: FlowEventWithTokens): Promise<string | void> {
		switch (action.type) {
			case 'setHighlightVideo': {
				// "Set media": a file id, a file path or a web link, with an optional start / end (seconds, empty = all), or a
				// whole list ({{list}}: its items' file, start and end). Empty source = clear the key.
				const names = action.key?.trim() || 'game', keys = [...new Set([names, ...namesIn(names)])]; // the whole text too: a name from before may have a comma in it
				const lists = this.lists(flow), list = listShown(flow, action.path, Object.keys(lists));
				if (list) {
					for (const key of keys) this.played.set(key, { flowId: flow.id, list, onlyOwn: action.onlyOwn });
					// All at once: when nothing in it can play this throws, and every name is empty then.
					const [reel] = await Promise.all(keys.map((key) => this.storeHighlights.setMediaList(key, lists[list] ?? [], action.onlyOwn)));
					return reel ? `Media "${names}": ${reel.clips.length} clip${reel.clips.length === 1 ? '' : 's'} of ${list}` : `Media "${names}": nothing to play in ${list}`;
				}
				const source = fillTemplate(action.path ?? '', event.tokens, '').trim();
				const workOut = this.formulas(flow);
				const seconds = (v: string | number | undefined) => {
					const formula = String(v ?? '');
					const filled = fillTemplate(formula, event.tokens, '').trim();
					if (!filled) return null;
					try {
						return workOut(formula, event.tokens);
					} catch (err) {
						// A list can hold a calculation as a text: {{clips.last.start}} is "12.5 - 2".
						try {
							return workOut(filled, event.tokens);
						} catch {
							throw err;
						}
					}
				};
				let reel = null;
				for (const key of keys) {
					reel = await this.storeHighlights.setMedia(key, source, { start: seconds(action.start), end: seconds(action.end) }, action.onlyOwn);
					this.played.delete(key); // not before: when this can't be shown, the list that is on it plays on
				}
				return reel ? `Media "${names}": ${reel.kind === 'image' ? 'image' : 'video'} ${source}` : `Media "${names}" cleared`;
			}
			case 'setText': {
				if (isShared(action.key)) return this.share(action.key, typedValue(fillTemplate(action.text ?? '', forPeople(event.tokens), '')), event);
				const key = textKey(action.key);
				const live = { flowId: flow.id, action, tokens: { ...event.tokens } };
				this.showText(live);
				this.liveTexts.delete(key);
				if (action.isLive) this.liveTexts.set(key, live);
				if (this.liveTexts.size) this.textClock ??= setInterval(() => this.updateTexts(), LIVE_TEXT_MS);
				return this.storeHighlights.currentTexts()[key] ? `Text "${key}": ${this.storeHighlights.currentTexts()[key]}` : `Text "${key}" cleared`;
			}
			case 'list': {
				const { tokens } = event, workOut = this.formulas(flow);
				const change = {
					now: Date.now(),
					item: Object.fromEntries((action.fields ?? []).filter((f) => f.name?.trim()).map((f) => [f.name.trim(), fieldValue(fillTemplate(yesNoField(f.value ?? ''), tokens, ''))])),
					from: this.lists(flow)[action.from?.trim() ?? ''] ?? [],
					formula: action.formula,
					order: action.order,
					field: action.field?.trim(),
					// A number or a formula (e.g. 5% of the list, at least 10, at most 30).
					count: action.count === undefined || action.count === '' ? undefined : workOut(action.count, tokens),
					evaluate: (formula: string, item: ListItem) => workOut(formula, { ...tokens, ...itemTokens(item) } as FlowTokens),
				};
				// The same with each list it names.
				const lists = namesIn(action.key).map((key) => ({ key, items: applyListOp(this.list(flow, key), action.op, change) }));
				for (const { key, items } of lists) {
					this.setValue(flow, key, items);
					event.tokens = withList(event.tokens, key, items);
				}
				return lists.map(({ key, items }) => `${key} has ${items.length} item${items.length === 1 ? '' : 's'}`).join(', ');
			}
			case 'calculate': {
				const key = action.key.trim();
				const value = Math.round(this.formulas(flow)(action.formula, event.tokens) * 1000) / 1000;
				if (isShared(key)) return this.share(key, value, event);
				event.tokens = { ...event.tokens, [key]: value };
				event.computed?.add(key);
				if (!isTest(event)) this.setValue(flow, key, value);
				return `${key} = ${value}`;
			}
			case 'clearValues': {
				const keys = namesIn(action.keys);
				for (const key of keys) {
					if (isShared(key)) {
						this.share(key, null, event);
						continue;
					}
					this.setValue(flow, key, undefined);
					event.tokens = { ...event.tokens, [key]: null, ...(event.tokens?.[`${key}.count`] !== undefined ? { [`${key}.count`]: 0 } : {}) };
				}
				return `Cleared ${keys.map(sharedName).join(', ')}`;
			}
			case 'askAi':
				return this.askAi(flow, action, event);
			case 'lookUp':
				return this.lookUp(flow, action, event);
			case 'saveHighlight':
				return this.saveHighlight(flow, action, event);
			case 'cleanUpClips': {
				if (isTest(event)) return 'Clips nobody uses go to the trash when the flow runs';
				const before = new Date().setHours(0, 0, 0, 0) - (action.days - 1) * 86_400_000;
				const gone = await this.storeHighlights.cleanUp(flow.id, before, JSON.stringify([...this.values.values(), this.flows, this.sharedNow()]), (file) => shell.trashItem(file));
				if (gone) {
					this.log.info(`Flow "${flow.name}": ${gone} clips nobody uses went to the trash`);
					this.messageHandler.sendMessage('HighlightsChanged');
				}
				return `${gone} clip${gone === 1 ? '' : 's'} went to the trash`;
			}
			case 'setVideoVolume':
				this.storeHighlights.setVolume(action.key.trim() || 'game', Number(action.volume));
				return `Video "${action.key}" volume ${action.volume}`;
			case 'obsReplayBufferSettings': {
				const name = forFile(fillTemplate(action.fileName ?? '', event.tokens, ''));
				return this.obs.setReplayBufferSettings(Number(action.seconds) || undefined, action.format || undefined, name || undefined);
			}
			case 'setScene':
				if (action.scene === LiveStatsScene.StrikePhase && this.storeLiveStats.getMatch()) return `Scene stays: no stage striking in a match of ${this.storeLiveStats.getMinigame()!.game === 'bingo' ? 'Bingo' : 'Iron Man'}`;
				this.storeLiveStats.setStatsScene(action.scene);
				return `Scene is now ${SCENE_NAMES[action.scene]}`;
			case 'timer':
				return `Timer "${action.key}" (${action.seconds} s): runs when the flow runs`;
			case 'cancelTimer':
			{
				const key = this.timerKey(action.key, event), name = fillTemplate(action.key, event.tokens, '').trim();
				return this.cancelTimer(key) ? `Cancelled timer "${name}"` : `No timer "${name}" running`;
			}
			case 'notify': {
				const message = fillTemplate(action.message ?? '', forPeople(event.tokens), '–');
				this.notify(message, NotificationType.Info);
				return `Shown: ${message}`;
			}
			case 'log': {
				const message = fillTemplate(action.message ?? '', forPeople(event.tokens), '–');
				this.log.info(`Flow "${flow.name}": ${message}`);
				return `Logged: ${message}`;
			}
			case 'obsScene':
				return this.obsResult(await this.storeCommands.executeCommand(CommandType.Obs, 'SetCurrentProgramScene', { sceneName: action.sceneName }), `Switched OBS to "${action.sceneName}"`);
			case 'obsToggleSource':
				return this.obsResult(await this.storeCommands.executeCommand(CommandType.ObsCustom, 'ToggleSceneItem', { itemName: action.sourceName }), `Toggled "${action.sourceName}"`);
			case 'obsVolume':
				return this.obsResult(await this.storeCommands.executeCommand(CommandType.Obs, 'SetInputVolume', { inputName: action.inputName, inputVolumeMul: action.volume }), `Volume of "${action.inputName}" set`);
			case 'obsSaveReplay': {
				// Waits for OBS's file: {{file}} (its id), {{path}}, {{fileSeconds}}, {{savedAt}} (when it ends).
				const since = Date.now();
				this.obsResult(await this.storeCommands.executeCommand(CommandType.Obs, 'SaveReplayBuffer', undefined), 'Replay saved');
				const saved = await this.storeHighlights.savedFile(since);
				if (!saved) throw new Error('OBS did not write a replay file. Is its replay buffer running?');
				this.storeHighlights.library?.askedBy(saved.file, flow.id);
				event.tokens = { ...event.tokens, file: saved.file, path: saved.path, fileSeconds: saved.fileSeconds, savedAt: saved.savedAt };
				return `Replay saved: ${path.basename(saved.path)} (${saved.fileSeconds ?? '?'} s)`;
			}
			case 'obsStartRecording':
				return (await this.obs.startRecording()) ? 'Recording started' : 'OBS was recording already';
			case 'obsStopRecording': {
				const file = await this.obs.stopRecording();
				const { path: recordingPath, problem } = file ? await this.nameRecording(file, forFile(fillTemplate(action.fileName ?? '', event.tokens, '')).slice(0, 120).trim()) : { path: null, problem: '' };
				event.tokens = { ...event.tokens, recording: recordingPath && this.storeHighlights.made(recordingPath), recordingPath };
				return recordingPath ? `Recording saved: ${recordingPath}${problem}` : 'OBS was not recording';
			}
			case 'overlayPicture': {
				const overlay = await this.storeOverlay.getOverlayById(action.overlay);
				if (!overlay || overlay.deletedAt) throw new Error('That overlay is gone. Choose another one on the card.');
				const { png, empty } = await overlayPicture(action.overlay + (action.scene ? `?scene=${encodeURIComponent(action.scene)}` : ''), overlay.aspectRatio, { longSide: 1920, transparent: true });
				if (empty) throw new Error(`"${overlay.title}" shows nothing right now`);
				return this.keepPicture(png, overlay.title, action.folder, event);
			}
			case 'obsPicture': {
				const { png, name } = await this.obs.picture(action.source);
				return this.keepPicture(png, name, action.folder, event);
			}
			case 'httpPost': {
				const name = action.key?.trim();
				if (!name) return this.request(flow, action, event);
				event.computed?.add(name);
				// No answer at all: what the site said before stays, but not that it was fine.
				event.tokens = { ...event.tokens, [`${name}.statusCode`]: null };
				return this.request(flow, action, event, (answer, isGood) => {
					// A bad one is for the cards behind the Error output. What the last good one had stays beside it.
					event.tokens = { ...(isGood ? omitBy(event.tokens, (_, key) => key.startsWith(`${name}.`)) : event.tokens), ...answerTokens(answer) };
					if (isGood && this.getFlow(flow.id)) this.answers.set(answerId(flow, action), answer);
				});
			}
		}
	}

	private async lookUp(flow: Flow, card: Extract<FlowAction, { type: 'lookUp' }>, event: FlowEventWithTokens): Promise<string> {
		const rows = await this.rowsOf(card.sql, event.tokens), key = card.key?.trim();
		event.tokens = { ...event.tokens, ...rows[0] };
		if (key && this.getFlow(flow.id)) {
			// The same again (it looks every few minutes) is no change: what plays them would start over.
			const kept = this.list(flow, key), same = isEqual(kept.map((item) => omit(item, 'added')), rows);
			const items = same ? kept : rows.map((row) => ({ ...row, added: Date.now() }));
			if (!same) this.setValue(flow, key, items);
			event.tokens = withList(event.tokens, key, items);
		}
		return Object.entries(rows[0]).map(([name, value]) => `${words(name)}: ${showValue(value)}`).join(', ');
	}

	/** What a lookup finds, or an error that says why there is nothing. Never a row without anything in it: a text on stream
	 *  would lose the numbers it had. */
	private async rowsOf(sql: string, tokens: FlowTokens | undefined): Promise<Record<string, ListValue>[]> {
		const history = mcpContext.historyService!, filled = fillSql(sql, tokens), keys = [...new Set(templateKeys(sql))];
		if (filled.values.length && filled.values.every((v) => v === null))
			throw new Error(keys.every((key) => key.startsWith('state.players.')) ? 'Froggi doesn\'t know who is playing right now' : `Empty right now: ${keys.map((key) => keyLabel(key)).join(', ')}`);
		// my_games has singles only: in doubles that would be the score against one of the two.
		if (tokens?.['state.isTeams'] && /\bmy_games\b/i.test(sql) && keys.some((key) => key.startsWith('state.players.'))) throw new Error('This lookup is for singles');
		const { rows } = await history.latest(filled.sql, LOOK_UP_ROWS, filled.values);
		const { games, me } = history.getStatus(), first = Object.values(rows[0] ?? {});
		if (!first.some(Boolean)) {
			const inLibrary = /\bhighlights\b/i.test(sql);
			if (!games && !inLibrary) throw new Error('No games yet. Import your replays in Settings, Game history');
			if (!me && /\b(my_games|is_me)\b/i.test(sql)) throw new Error('Sign in to Slippi, so Froggi knows which player you are');
			if (!first.length || first.includes(null)) throw new Error(inLibrary ? 'No highlights like that yet' : 'No games found'); // 0 games, and so no percent
		}
		return rows.map((row) => mapValues(row, (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v === null ? null : String(v))));
	}

	/** Who did it to whom comes from the punish, for any other When card from the two who play. */
	private async saveHighlight(flow: Flow, card: Extract<FlowAction, { type: 'saveHighlight' }>, event: FlowEventWithTokens): Promise<string> {
		const { tokens = {} } = event, library = this.storeHighlights.library, workOut = this.formulas(flow);
		const number = (formula: string | number | undefined) => (formula === undefined || formula === '' ? null : Math.round(workOut(formula, tokens) * 1000) / 1000);
		const punish = tokens.victim ? tokens : {}, by = punish.player ?? 1, to = punish.victim ?? 2;
		const replay = [card.from, card.to].every((frame) => String(frame ?? '').trim()) ? this.storeHighlights.liveReplayFile : null, file = fillTemplate(card.file ?? '', tokens, '').trim();
		if (isTest(event)) return `${punish.playerName ?? 'It'} goes into the highlights when the flow runs`;
		if (!library) throw new Error('Froggi could not open the library of highlights');
		if (!replay && !file) throw new Error('This highlight has no replay and no clip');
		const slp = replay && (await this.storeHighlights.path(replay));
		const text = (value: FlowTokens[string] | undefined) => (value == null ? null : String(value)), count = (value: FlowTokens[string] | undefined) => (value == null ? null : Number(value));
		library.save({
			at: new Date(Number(punish.startTime ?? event.at)).toISOString(),
			score: number(card.score),
			playerName: text(punish.playerName ?? tokens[`state.players.${by}.name`]) ?? '',
			playerCode: text(tokens[`state.players.${by}.connectCode`]),
			character: text(punish.character ?? tokens[`state.players.${by}.character`]),
			isMe: count(punish.isCurrentPlayer ?? tokens[`state.players.${by}.isCurrentPlayer`]),
			victimName: text(punish.victimName ?? tokens[`state.players.${to}.name`]) ?? '',
			victimCode: text(tokens[`state.players.${to}.connectCode`]),
			victimCharacter: text(punish.victimCharacter ?? tokens[`state.players.${to}.character`]),
			stage: text(tokens['state.stage.name']),
			damage: count(punish.damage), hits: count(punish.hits), didKill: count(punish.didKill), winChanceSwing: count(punish.winChanceSwing), moves: text(punish.moves),
			replay,
			game: slp ? pathInHistory(this.storeSettings.getReplayRootPath(), slp) : null,
			...(replay && { startFrame: number(card.from), endFrame: number(card.to) }),
			...(file && { file: await this.storeHighlights.ownVideo(file), start: number(card.start), end: number(card.end) }),
		});
		this.messageHandler.sendMessage('HighlightsChanged');
		return `Saved to the highlights${file ? ', with its clip' : ''}`;
	}

	/** When each "Ask AI" card ("<flow id>/<card id>") really asked an AI in the last hour, second tries included. */
	private asked = new Map<string, number[]>();

	private async askAi(flow: Flow, card: Extract<FlowAction, { type: 'askAi' }>, event: FlowEventWithTokens): Promise<string> {
		const cardId = flow.nodes.find((n) => n.data === card)?.id ?? '', key = `${flow.id}/${cardId}`;
		const most = mostInAnHour(card);
		const lately = () => (this.asked.get(key) ?? []).filter((at) => Date.now() - at < 3_600_000);
		const check = () => {
			if (lately().length >= most) throw new Error(`It asked ${most === 1 ? 'once' : `${most} times`} in the last hour, and the card allows no more`);
		};
		check();
		let tokens: TokensUsed | undefined;
		const answer = await mcpContext.chatService!.askForFlow(fillTemplate(card.question, forPeople(event.tokens), 'unknown', asInformation), fieldsOf(card), card, () => {
			if (event.run?.isStopped || (!isTest(event) && !this.getFlow(flow.id)?.enabled)) throw new Error('The flow was turned off'); // a test works with a flow that is off
			check();
			this.asked.set(key, [...lately(), Date.now()]);
		}, (used) => (tokens = { in: used.in + (tokens?.in ?? 0), out: used.out + (tokens?.out ?? 0) }));
		if (event.run && tokens) {
			const timing = this.timing.get(flow.id) ?? { cards: {} }, before = timing.tokens?.[cardId];
			this.timing.set(flow.id, { ...timing, tokens: { ...timing.tokens, [cardId]: { in: tokens.in + (before?.in ?? 0), out: tokens.out + (before?.out ?? 0), answers: 1 + (before?.answers ?? 0) } } });
		}
		event.tokens = { ...event.tokens, ...answer };
		return Object.entries(answer).map(([name, value]) => `${name}: ${showValue(value)}`).join(', ');
	}

	// ── Texts on overlays (Set text) ─────────────────────────────────────────────────────────────
	/** By name: the card that keeps it up to date, and the values its flow had when it ran. */
	private liveTexts = new Map<string, LiveText>();
	private textClock: NodeJS.Timeout | undefined;

	private showText({ action, tokens }: LiveText) {
		this.storeHighlights.setText(textKey(action.key), fillTemplate(action.text ?? '', forPeople(tokens), ''));
	}

	/** The game's values as they are now, the flow's own as they were. The text stays when the card is gone or its flow is off. */
	private updateTexts() {
		const state = this.stateTokens();
		for (const [key, live] of this.liveTexts) {
			const flow = this.getFlow(live.flowId);
			if (flow?.enabled && flow.nodes.some((n) => isEqual(n.data, live.action))) this.showText({ ...live, tokens: fresh(live.tokens, state) });
			else this.liveTexts.delete(key);
		}
		if (this.liveTexts.size) return;
		clearInterval(this.textClock);
		this.textClock = undefined;
	}

	/** A recording that keeps OBS's name is still a recording: no reason to stop the flow. */
	private async nameRecording(file: string, name: string): Promise<{ path: string; problem: string }> {
		if (!name) return { path: file, problem: '' };
		try {
			return { path: await renameFile(file, name), problem: '' };
		} catch (err) {
			this.log.warn('Could not rename the recording', file, err);
			const { code } = err as NodeJS.ErrnoException;
			return { path: file, problem: ` (it keeps this name: ${code === 'ENOENT' ? 'the file is not on this computer' : code})` };
		}
	}

	/** Saves a picture in the card's folder (none: Pictures/Froggi) and hands it on. */
	private keepPicture(png: Buffer, name: string, folder: string | undefined, event: FlowEventWithTokens): string {
		const dir = folder?.trim() || path.join(app.getPath('pictures'), 'Froggi');
		const start = path.join(dir, `${forFile(name).slice(0, 80)} ${new Date().toLocaleString('sv').replace(/:/g, '.')}`); // 2026-12-23 19.42.10
		let file = `${start}.png`;
		try {
			fs.mkdirSync(dir, { recursive: true });
			for (let n = 2; fs.existsSync(file); n++) file = `${start} ${n}.png`; // two in the same second
			fs.writeFileSync(file, png);
		} catch (err) {
			this.log.warn('Could not save a picture in', dir, err);
			throw new Error(`Could not save the picture (${(err as NodeJS.ErrnoException).code ?? 'unknown error'}). Check the folder on the card`);
		}
		event.tokens = { ...event.tokens, picture: this.storeHighlights.made(file), picturePath: file };
		return `Picture saved: ${file}`;
	}

	/** OBS said no (or is not connected) → a failed action (the ✕ output). */
	private obsResult(ok: boolean | undefined, done: string): string {
		if (ok === false) throw new Error('OBS did not accept the command. Is OBS connected?');
		return done;
	}

	private gameEndTokens(p: GameEndPayload | undefined) {
		const score = p?.score ?? [];
		return { stage: p?.stage?.name ?? null, method: p?.gameEndMethod ?? null, score: score.length ? score.join('-') : null };
	}

	private rankTokens(p: RankChangePayload | undefined) {
		const side = (r: RankChangePayload['before'] | undefined, prefix: string) => ({
			[`${prefix}.rank`]: r?.rank ?? null,
			[`${prefix}.rating`]: r?.rating != null ? Math.round(r.rating * 10) / 10 : null,
			[`${prefix}.wins`]: r?.wins ?? null,
			[`${prefix}.losses`]: r?.losses ?? null,
			[`${prefix}.leaderboardPlacement`]: r?.leaderboardPlacement ?? null,
		});
		return {
			playerName: p?.displayName || p?.connectCode || null,
			connectCode: p?.connectCode ?? null,
			// Kept for existing flows: the new values.
			rank: p?.after?.rank ?? null,
			rating: p?.after?.rating ?? null,
			ratingChange: p?.diff?.rating != null ? Math.round(p.diff.rating * 10) / 10 : null,
			rankChanged: p?.diff?.rankChanged ?? null,
			...side(p?.before, 'before'),
			...side(p?.after, 'after'),
		};
	}

	private bodyFor(action: Extract<FlowAction, { type: 'httpPost' }>, event: FlowEventWithTokens): unknown {
		if (action.body === 'trigger') return 'payload' in event ? (event.payload ?? null) : omit(event, ['run', 'slow', 'steps', 'computed']); // those are about the run
		if (action.body === 'gameState') return omit(this.gameStateObject(), 'links.players');
		if (action.body === 'custom') return null;
		return this.webhookService.getLatestPayload(action.body);
	}

	private async request(flow: Flow, action: Extract<FlowAction, { type: 'httpPost' }>, event: FlowEventWithTokens, answered?: (answer: Answer, isGood: boolean) => void): Promise<string> {
		const method = (action.method || 'POST').toUpperCase();
		// Who has the players' link can pick for them: it only goes where somebody wrote it into a text. A site that repeats what it
		// got would put it into the problems, the log and {{error}}.
		const request = this.secrets.request(isPlayed(this.storeStrike.getStrikeState()) ? [this.storeStrike.getKey('set'), this.storeStrike.getKey('station')] : []);
		// So do the values all flows share (they may be about the person), and what another site answered.
		const names = answerNames(flow);
		const shared = { ...event, tokens: omitBy(event.tokens, (_, key) => key === 'state.links.players' || isShared(key) || names.includes(key.split('.')[0])) };
		// Custom body: the user's template with {{key}} filled — JSON when it parses, else plain text.
		// Otherwise Froggi's envelope (never filled: it holds texts from outside).
		const body =
			hasNoBody(method)
				? undefined
				: action.body === 'custom'
					? fillBody(action.template ?? '', event.tokens, request.inContent)
					: JSON.stringify({ flow: flow.name, trigger: event.type, timestamp: new Date().toISOString(), tokens: shared.tokens, payload: this.bodyFor(action, shared) });
		const file = action.file?.trim() && !hasNoBody(method) ? await this.storeHighlights.fileToSend(fillTemplate(action.file, event.tokens, '')) : undefined;
		return request.send((secret) => fillTemplate(action.url, event.tokens, '', encodeURIComponent, secret), {
			method,
			// Custom headers last, so they can override Content-Type / Authorization.
			headers: {
				...(body !== undefined && !file ? { 'Content-Type': isJson(body) ? 'application/json' : 'text/plain; charset=utf-8' } : {}),
				...Object.fromEntries((action.headers ?? []).filter((h) => h.name?.trim() && !(file && /^content-type$/i.test(h.name.trim()))) // a form says itself where its parts end
						.map((h) => [h.name.trim(), fillTemplate(h.value ?? '', event.tokens, '', undefined, request.inContent)])),
			},
			body: file ? formWith(file, body) : body,
			...(file && { seconds: 60 }),
			bearerToken: action.bearerToken,
			oauth: action.oauth,
			...(answered && { answered: (status, value) => answered(readAnswer(action.key!.trim(), status, value), status >= 200 && status < 300) }),
		});
	}

	/** Everything Froggi knows about the game right now (see utils/flowState.ts). */
	gameStateObject(): FlowGameState {
		const ctx = this.context();
		const settings = this.storeLiveStats.getShownSettings();
		const frame = this.storeLiveStats.getGameFrame();
		const players = (this.storePlayers.getCurrentPlayers() ?? []).slice(0, 4);
		const score = this.storeGames.getShownScore() ?? [];
		const minigame = this.storeLiveStats.getMinigame(), rounds = this.storeLiveStats.getMatch();
		const fight = this.storeLiveStats.fightStats.snapshot();
		const strike = this.storeStrike.getStrikeState(), fromOutside = this.messageHandler.getPublicUrl();
		const isTeams = !!settings?.isTeams;
		const round = (n: number | null | undefined) => (n != null ? Math.round(n * 10) / 10 : null);
		const rounded = (stats: FightStats | undefined) => (stats ? mapValues(stats, (n) => Math.round(n * 10) / 10) : null);
		const slots = players.map((p, i) => {
			const post = p ? frame?.players?.[p.playerIndex]?.post : undefined;
			const setting = settings?.players?.find((s) => s?.playerIndex === p?.playerIndex);
			const key = p ? playerKey(p) : '';
			const player: FlowStatePlayer = {
				name: p?.displayName || p?.connectCode || (p ? `Port ${p.port ?? p.playerIndex + 1}` : null),
				displayName: p?.displayName || null,
				connectCode: p?.connectCode || null,
				tag: setting?.nametag || null,
				port: p?.port ?? (p ? p.playerIndex + 1 : null),
				character: p?.characterId != null ? (CHARACTER_NAMES_BY_ID[p.characterId] ?? null) : null,
				characterId: p?.characterId ?? null,
				costume: p?.characterColor ?? null,
				team: isTeams && p?.teamId != null ? (TEAM_COLORS[p.teamId] ?? null) : null,
				isCurrentPlayer: ctx.currentPlayerSlot === i,
				stocks: (p && ctx.players[i].stocks) ?? null,
				percent: round(post?.percent),
				rank: { rank: p?.rank?.current?.rank ?? null, rating: round(ratingOf(p?.rank?.current)), leaderboardPlacement: p?.rank?.current?.leaderboardPlacement ?? null },
				fight: { game: rounded(fight.game[key]), match: rounded(fight.match[key]) },
			};
			return player;
		});
		const sum = (vals: (number | null)[]) => (vals.some((v) => v != null) ? round(vals.reduce<number>((a, v) => a + (v ?? 0), 0)) : null);
		// Doubles slot order is [T1P1, T2P1, T1P2, T2P2] → team 1 = slots 1 + 3, team 2 = slots 2 + 4.
		const teams: Record<string, FlowStateTeam> = {};
		if (isTeams) {
			[0, 1].forEach((t) => {
				const members = [slots[t], slots[t + 2]].filter((p): p is FlowStatePlayer => !!p);
				if (!members.length) return;
				teams[t + 1] = {
					color: members[0].team ?? TEAM_COLORS[t],
					players: members.map((m) => m.name).join(' & '),
					stocks: sum(members.map((m) => m.stocks)),
					percent: sum(members.map((m) => m.percent)),
					score: score[t] ?? 0,
				};
			});
		}
		return {
			scene: ctx.scene ?? null,
			mode: ctx.mode ?? null,
			format: isTeams ? 'doubles' : 'singles',
			isTeams,
			match: { id: settings?.matchInfo?.matchId ?? null, gameNumber: settings?.gameInSet ?? null, bestOf: settings?.matchInfo?.bestOf ?? null },
			set: rounds ? { isActive: !rounds.winner, isComplete: !!rounds.winner } : (() => {
				// The host can end the set early. Another match on stream (ranked, a friendly after it) has its own score.
				const isComplete = (strike?.phase === 'setComplete' && this.storeGames.isSetList()) || isSetComplete(score, this.storeLiveStats.getBestOf());
				return { isActive: isPlayed(strike), isComplete };
			})(),
			stage: settings?.stageId != null && STAGE_NAMES_BY_ID[settings.stageId] ? { id: settings.stageId, name: STAGE_NAMES_BY_ID[settings.stageId] } : null,
			rules: {
				stocks: settings?.players?.find((p) => p)?.startStocks ?? null,
				timerMinutes: settings?.startingTimerSeconds != null ? settings.startingTimerSeconds / 60 : null,
				friendlyFire: settings?.friendlyFireEnabled ?? null,
				isPAL: settings?.isPAL ?? null,
				isFrozenPS: settings?.isFrozenPS ?? null,
			},
			score: { 1: score[0] ?? 0, 2: score[1] ?? 0 },
			players: Object.fromEntries(slots.map((p, i) => [i + 1, p])),
			teams,
			strike: strikeFlowState(strike, (id) => CHARACTER_NAMES_BY_ID[id] ?? null),
			minigame: minigame && minigameFlowState(minigame),
			startgg: this.startgg.getInfo(),
			lastGame: (this.webhookService.getLatestPayload(WebhookEvent.GameEnd) as Record<string, unknown> | undefined) ?? null,
			obs: { scene: ctx.obsScene ?? null, replayBuffer: !!ctx.replayBufferActive, streaming: !!ctx.obsLive?.streaming, recording: !!ctx.obsLive?.recording },
			odds: (() => {
				// Slot order: Player 1's side = slots 1 + 3, Player 2's side = slots 2 + 4.
				const side = (s: 0 | 1) => slots.flatMap((p, i) => {
					if (!p || i % 2 !== s || p.stocks === null) return [];
					const set = p.fight?.match, index = players[i]!.playerIndex, post = frame?.players?.[index]?.post;
					return [{ stocks: p.stocks, percent: post ? stockPercent(post, this.stoodWith[index]) : 0, deaths: set?.deaths, deathPercent: set?.deathPercent }];
				});
				const left = secondsLeft(settings, frame?.frame);
				const stockSeconds = fight.stockSeconds?.match ?? [];
				const c = winChances(side(0), side(1), [score[0] ?? 0, score[1] ?? 0], this.storeLiveStats.getBestOf(), left != null ? { secondsLeft: left, stockSeconds } : null);
				const pct = (n: number) => Math.round(n * 100);
				const [mine, theirs] = rounds ? matchChances({ ...minigame!, match: rounds }) : c.set;
				const pace = stockPace(stockSeconds);
				return {
					game: { 1: c.live ? pct(c.game[0]) : null, 2: c.live ? pct(c.game[1]) : null },
					set: { 1: pct(mine), 2: pct(theirs) },
					secondsLeft: left != null ? Math.round(left) : null,
					stockSeconds: { avg: stockSeconds.length ? round(stockSeconds.reduce((a, b) => a + b, 0) / stockSeconds.length) : null, min: round(pace.min), max: round(pace.max), count: stockSeconds.length },
				};
			})(),
			replay: { file: this.storeHighlights.liveReplayFile },
			links: {
				tailscale: this.messageHandler.getTailscaleUrl() ?? null,
				ngrok: this.messageHandler.getNgrokUrl() ?? null,
				players: isPlayed(strike) && fromOutside ? `${fromOutside}/set/station?k=${this.storeStrike.getKey('set')}` : null,
			},
			me: mcpContext.sharedValues?.me ?? NOBODY,
			time: timeOf(Date.now()),
		};
	}

	/** The game state as {{state.…}} keys, and what all flows share as {{shared.…}}. */
	stateTokens(): FlowTokens {
		return { ...flattenState(this.gameStateObject(), 'state'), ...this.sharedNow() };
	}
}
