import type { FlowAction, FlowTokens } from '../models/types/flow';
import { FLOW_ERROR_ACTIONS } from '../models/types/flow';

/**
 * A flow while it runs: what flowService tells the flow's page card by card (event FlowStep, only Froggi's own window), and how
 * long it took ("Timing"). Browser-safe.
 */
export interface FlowRunStep {
	flowId: string;
	/** Counts up: one run of the flow. */
	run: number;
	isTest: boolean;
	/** None = the run is over. */
	card?: string;
	/** The line that led there. */
	edge?: string;
	/** `done` on a When card: it fired. `waits`: a Timer card, until `until`. */
	state: 'runs' | 'waits' | 'done' | 'failed' | 'yes' | 'no' | 'end';
	/** What it did, why it failed, why it said no. */
	detail?: string;
	ms?: number;
	until?: number;
	/** An And card said no and nothing is connected there: the run stops. */
	stops?: boolean;
	/** The values the card read, while "Record runs" is on. */
	read?: FlowTokens;
}

/** In ms. */
export interface RunStat {
	runs: number;
	shortest: number;
	longest: number;
	total: number;
	last: number;
}
/** What an AI read and wrote for one answer, as it says itself. */
export interface TokensUsed {
	in: number;
	out: number;
}
export interface RecordedRun {
	run: number;
	at: string;
	isTest: boolean;
	ms: number;
	/** The same "No" so many times in a row. */
	times: number;
	steps: FlowRunStep[];
}
export interface FlowTiming {
	flowId: string;
	/** From its When card until nothing of it runs any more. None = it hasn't run since Froggi started. */
	whole?: RunStat;
	/** Of one run: Froggi's own work, and what it waited for (sites, OBS, the AI, a timer). */
	own?: RunStat;
	waiting?: RunStat;
	cards: Record<string, RunStat>;
	/** Of an Ask AI card, in all: only the answers whose AI says it. */
	tokens?: Record<string, TokensUsed & { answers: number }>;
	isRecording: boolean;
	/** The newest first. */
	recorded: RecordedRun[];
}
export const KEPT_RUNS = 20;

/** Cards that wait for something outside Froggi: their time says nothing about Froggi's own work. */
export const isWaiting = (type: FlowAction['type']) => type === 'timer' || FLOW_ERROR_ACTIONS.includes(type);

export const withTime = (stat: RunStat | undefined, ms: number): RunStat =>
	stat ? { runs: stat.runs + 1, shortest: Math.min(stat.shortest, ms), longest: Math.max(stat.longest, ms), total: stat.total + ms, last: ms } : { runs: 1, shortest: ms, longest: ms, total: ms, last: ms };
export const averageOf = (stat: RunStat) => stat.total / stat.runs;
/** One answer, on average. */
export const tokensOf = (all: (TokensUsed & { answers: number }) | undefined): TokensUsed | undefined => all && { in: Math.round(all.in / all.answers), out: Math.round(all.out / all.answers) };

/** "0.4 ms", "85 ms", "2.3 s", "1 min 5 s". */
export function timeText(ms: number): string {
	if (ms < 0.05) return 'under 0.1 ms';
	if (ms < 9.95) return `${Math.round(ms * 10) / 10} ms`;
	if (ms < 995) return `${Math.round(ms)} ms`;
	if (ms < 59_950) return `${Math.round(ms / 100) / 10} s`;
	const seconds = Math.round(ms / 1000), minutes = Math.floor(seconds / 60);
	return minutes < 60 ? `${minutes} min${seconds % 60 ? ` ${seconds % 60} s` : ''}` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`;
}

/** Adds a run to the recorded ones. The same "No" again only counts up: a flow on "Takes damage" would push out everything else. */
export function withRun(recorded: RecordedRun[], run: Omit<RecordedRun, 'times'>): RecordedRun[] {
	const way = (r: Pick<RecordedRun, 'steps'>) => r.steps.map((s) => `${s.card} ${s.state}`).join();
	const isNothing = (r: Pick<RecordedRun, 'steps'>) => r.steps.every((s) => !['runs', 'done', 'failed', 'waits'].includes(s.state) || !s.edge);
	const [last, ...others] = recorded;
	if (last?.run === run.run) return [{ ...last, ms: last.ms + run.ms, steps: [...last.steps, ...run.steps] }, ...others]; // a test that went on past a "No"
	if (last && isNothing(run) && isNothing(last) && way(run) === way(last)) return [{ ...run, times: last.times + 1 }, ...others];
	return [{ ...run, times: 1 }, ...recorded].slice(0, KEPT_RUNS);
}

// ── On the canvas ────────────────────────────────────────────────────────────────────────────────
export type ShownCard = Pick<FlowRunStep, 'state' | 'detail' | 'ms' | 'until' | 'stops' | 'read'>;
export interface ShownRun {
	id: number;
	isTest: boolean;
	isOver: boolean;
	ms?: number;
	cards: Record<string, ShownCard>;
	/** Lines that fill up, or are full. */
	lines: Record<string, 'runs' | 'done'>;
}
/** How long a line takes to fill, how long a card is lit at least, and how long a run stands before the next one that came meanwhile. */
const LINE_MS = 300, CARD_MS = 500, REST_MS = 1500, STOPPED_MS = 8000;

/**
 * Shows runs so that eyes can follow: a flow is through in a millisecond. The flow itself isn't slowed. Of the runs that begin
 * meanwhile only the newest is shown next. A test comes at once and stays until it is over; a real run that only waits makes room.
 */
export class RunShow {
	private queue: FlowRunStep[] = [];
	private next: FlowRunStep[] = [];
	private timer: ReturnType<typeof setTimeout> | undefined;
	private shown: ShownRun | null = null;
	/** Up to this run nothing is shown any more. */
	private dropped = 0;
	constructor(private show: (run: ShownRun | null) => void) {}

	add(step: FlowRunStep) {
		const { shown } = this, isNewer = !shown || step.run > shown.id;
		if (step.run <= this.dropped || (shown && step.run < shown.id)) return;
		if (isNewer) {
			const waits = !!shown && !shown.isTest && !this.timer && !this.queue.length && Object.values(shown.cards).some((c) => c.state === 'waits');
			if (shown && !waits && !step.isTest) {
				if (step.run < (this.next[0]?.run ?? 0)) return;
				this.next = this.next[0]?.run === step.run ? [...this.next, step] : [step];
				if (!this.timer && shown.isOver) this.rest();
				return;
			}
			this.begin([step]);
			return;
		}
		this.queue.push(step);
		if (!this.timer) this.go();
	}

	/** One that is over, as it was. */
	all(run: RecordedRun) {
		this.clear();
		const cards: ShownRun['cards'] = {}, lines: ShownRun['lines'] = {};
		for (const { card, edge, ...step } of run.steps) {
			if (!card) continue;
			cards[card] = { read: cards[card]?.read, ...step };
			if (edge) lines[edge] = 'done';
		}
		this.set({ id: run.run, isTest: run.isTest, isOver: true, ms: run.ms, cards, lines });
	}

	clear() {
		clearTimeout(this.timer);
		this.timer = undefined;
		this.queue = this.next = [];
		this.set(null);
	}

	/** A card was changed: what stands there, and the rest of that run, is about the cards as they were. */
	drop() {
		this.dropped = Math.max(this.dropped, this.shown?.id ?? 0, this.next[0]?.run ?? 0);
		this.clear();
	}

	private set(run: ShownRun | null) {
		this.shown = run;
		this.show(run);
	}
	private begin(steps: FlowRunStep[]) {
		clearTimeout(this.timer);
		this.timer = undefined;
		this.queue = [...steps];
		this.next = [];
		this.set({ id: steps[0].run, isTest: steps[0].isTest, isOver: false, cards: {}, lines: {} });
		this.go();
	}
	private after(ms: number, then: () => void) {
		this.timer = setTimeout(() => ((this.timer = undefined), then()), ms);
	}
	/** The one that came meanwhile, once this one could be read, and its "Go on anyway" pressed. */
	private rest() {
		const canGoOn = this.shown?.isTest && Object.values(this.shown.cards).some((c) => c.stops);
		if (this.next.length) this.after(canGoOn ? STOPPED_MS : REST_MS, () => this.begin(this.next));
	}

	private go(): void {
		const step = this.queue.shift(), shown = this.shown;
		if (!step || !shown) return;
		const { card, edge, state, detail, ms, until, stops } = step;
		if (!card) {
			this.set({ ...shown, isOver: true, ms });
			return this.queue.length ? this.go() : this.rest();
		}
		const put = (as: ShownCard) => this.set({ ...this.shown!, isOver: false, cards: { ...this.shown!.cards, [card]: as } });
		const then = { state, detail, ms, until, stops };
		if (shown.cards[card] && state !== 'runs') return put(then), this.go();
		const light = () => {
			if (edge) this.set({ ...this.shown!, lines: { ...this.shown!.lines, [edge]: 'done' } });
			put({ state: 'runs' });
			this.after(CARD_MS, () => (state !== 'runs' && put(then), this.go()));
		};
		if (!edge) return light();
		this.set({ ...shown, isOver: false, lines: { ...shown.lines, [edge]: 'runs' } });
		this.after(LINE_MS, light);
	}
}
