import { ComboComputer, ConversionComputer, moves as movesOf } from '@slippi/slippi-js';
import type { ComboType as SlpComboType, FrameEntryType as SlpFrameEntryType, GameStartType as SlpGameStartType } from '@slippi/slippi-js';
import type { ComboType, ConversionType, FrameEntryType, GameStartType, PreFrameUpdateType } from '../../frontend/src/lib/models/types/slippiTypes';
import { nulled, unnulled } from '../../frontend/src/lib/models/types/slippiTypes';
import { isOffStage } from './framesPredicates';
import { STAGE_DATA } from '../../frontend/src/lib/models/constants/stageData';

/** Stocks / percent / position of one player on one frame. */
export interface PlayerSnapshot {
	stocks: number;
	percent: number;
	x: number;
	y: number;
	lastHitBy: number | null;
	/** Input changes since the game started (cumulative) + the controller state they were counted from. */
	inputs: number;
	input: InputState;
}

/** What counts as an input: a new button press, the stick / C-stick moving into another direction, a trigger
 *  pressed past 0.3 (like Slippi's own input count). */
interface InputState { buttons: number; stick: number; cstick: number; trigger: boolean }
const DEAD_ZONE = 0.2875; // Melee's stick dead zone
const NEUTRAL = 4;
const direction = (x?: number | null, y?: number | null) => {
	const axis = (v?: number | null) => ((v ?? 0) > DEAD_ZONE ? 2 : (v ?? 0) < -DEAD_ZONE ? 0 : 1);
	return axis(x) * 3 + axis(y); // 4 = neutral
};
const inputState = (pre: PreFrameUpdateType | null | undefined): InputState => ({
	buttons: pre?.physicalButtons ?? 0,
	stick: direction(pre?.joystickX, pre?.joystickY),
	cstick: direction(pre?.cStickX, pre?.cStickY),
	trigger: Math.max(pre?.physicalLTrigger ?? 0, pre?.physicalRTrigger ?? 0) > 0.3,
});
const bits = (n: number) => {
	let c = 0;
	for (let v = n >>> 0; v; v &= v - 1) c++;
	return c;
};
const inputChanges = (a: InputState, b: InputState) =>
	bits(b.buttons & ~a.buttons) +
	(b.stick !== a.stick && b.stick !== NEUTRAL ? 1 : 0) +
	(b.cstick !== a.cstick && b.cstick !== NEUTRAL ? 1 : 0) +
	(b.trigger && !a.trigger ? 1 : 0);

/** The victim's controller activity is measured over the sequence and the 3 s before it. */
const ACTIVITY_WINDOW_FRAMES = 180;

/** A finished punish or combo (Slippi's own definitions — the same as Project Clippi). */
export interface SequenceEvent {
	kind: 'punish' | 'combo';
	attackerIndex: number;
	victimIndex: number;
	/** First hit … the kill, or the last hit. */
	startFrame: number;
	endFrame: number;
	/** Wall-clock ms of those frames (when Froggi received them). */
	startTime: number;
	endTime: number;
	hits: number;
	damage: number;
	startPercent: number;
	endPercent: number;
	didKill: boolean;
	/** Punishes: neutral-win / counter-attack / trade. Combos: "". */
	openingType: string;
	moves: string[];
	/** Victim off the stage at the last hit (an edgeguard). */
	offstage: boolean;
	/** Every player right before the first hit and right after the end. */
	before: Record<number, PlayerSnapshot>;
	after: Record<number, PlayerSnapshot>;
	/** KOs by the attacker's team in the last 5 s, this one included (doubles multi-kills). */
	teamKills: number;
	/** The victim is a CPU. */
	victimIsCpu: boolean;
	/** The victim's inputs per second over the sequence and the 3 s before it (0 = not touching the controller). */
	victimInputsPerSecond: number;
}

/** One more hit in a combo that is still going. */
export interface ComboHit {
	attackerIndex: number;
	victimIndex: number;
	hits: number;
	damage: number;
	percent: number;
	moves: string[];
}

const MULTI_KILL_MS = 5000;

type Computer = ConversionComputer | ComboComputer;
type Pair = { playerIndex: number; opponentIndex: number };
/** What slippi-js keeps to itself: the pairs of players a computer compares, and how far each pair is. */
const inside = (c: Computer) => c as unknown as { playerPermutations: Pair[]; state: Map<Pair, unknown> };

/**
 * Live punish / combo detection: feeds every frame to slippi-js's ConversionComputer and ComboComputer
 * and reports each sequence when it ends. Keeps a small snapshot per frame (stocks, percent, position) and
 * the wall-clock time each frame arrived, so a highlight window maps onto the stream recording.
 *
 * Not slippi-js's own `Stats` around them: it waits for ever for a frame that never came (two at the same moment,
 * Froggi opened during a game) and for somebody who is out (doubles).
 */
export class SequenceTracker {
	private computers: { computer: Computer; pairs: Pair[] }[] = [];
	/** The frame before this one, whatever its number. */
	private previous: SlpFrameEntryType | null = null;
	/** The newest frame that was counted (online the last ones come again). */
	private counted = -Infinity;
	private settings: GameStartType | null = null;
	private snapshots = new Map<number, Record<number, PlayerSnapshot>>();
	private times = new Map<number, number>();
	private kills: { team: number; victim: number; at: number }[] = [];
	private latestFrame = 0;
	/** The combos that are still going, with the hits that were told. */
	private open = new Map<SlpComboType, number>();
	private combos: ComboComputer | undefined;
	private seenCombos = 0;

	constructor(
		private onSequence: (e: SequenceEvent) => void,
		private now = () => Date.now(),
		private onHit?: (e: ComboHit) => void,
	) {}

	start(settings: GameStartType) {
		this.settings = settings;
		this.snapshots.clear();
		this.times.clear();
		this.kills = [];
		this.latestFrame = 0;
		this.previous = null;
		this.counted = -Infinity;
		const conversions = new ConversionComputer();
		const combos = (this.combos = new ComboComputer());
		this.open.clear();
		this.seenCombos = 0;
		// The event carries the LAST sequence in the list, which can be another player's when two overlap —
		// so report every one that has ended since.
		// slippi-js objects: reported by identity, converted to Froggi's shape (null for missing) when reported.
		const reported = new Set<SlpComboType>();
		const flush = (kind: SequenceEvent['kind'], list: SlpComboType[]) => {
			for (const c of list) if (c.endFrame != null && !reported.has(c)) (reported.add(c), this.report(kind, nulled(c) as ComboType));
		};
		conversions.on('CONVERSION', () => flush('punish', conversions.fetch())); // fetch fills in openingType
		combos.on('COMBO_END', () => flush('combo', combos.fetch()));
		for (const c of [conversions, combos]) c.setup(unnulled<SlpGameStartType>(settings));
		if ((settings.players?.length ?? 0) > 2) this.everyPair(settings, conversions, combos);
		this.computers = [conversions, combos].map((computer) => ({ computer, pairs: inside(computer).playerPermutations }));
	}

	stop() {
		this.computers = [];
	}

	/** A player as last seen at a frame: a live frame can get lost, and counting from 0 again would make a player look idle. */
	private seen(frame: number, index: number) {
		for (let f = frame; f > frame - 600; f--) {
			const snap = this.snapshots.get(f)?.[index];
			if (snap) return snap;
		}
		return undefined;
	}

	frame(frame: FrameEntryType | null | undefined) {
		if (!this.computers.length || frame?.frame == null) return;
		const snap: Record<number, PlayerSnapshot> = {};
		for (const [index, data] of Object.entries(frame.players ?? {})) {
			const post = data?.post;
			if (!post) continue;
			// Counted from the snapshot before it (not a running total), so a frame sent twice can't count twice.
			const prev = this.seen(frame.frame - 1, Number(index));
			const input = inputState(data?.pre);
			const inputs = (prev?.inputs ?? 0) + (prev ? inputChanges(prev.input, input) : 0);
			snap[Number(index)] = { stocks: post.stocksRemaining ?? 0, percent: post.percent ?? 0, x: post.positionX ?? 0, y: post.positionY ?? 0, lastHitBy: post.lastHitBy ?? null, inputs, input };
		}
		this.snapshots.set(frame.frame, snap);
		this.times.set(frame.frame, this.now());
		this.latestFrame = frame.frame;
		this.compute(unnulled<SlpFrameEntryType>(frame));
		if (this.onHit) this.hits();
	}

	/** Every new hit of a combo, one by one: a card that waits for the third must not miss it. */
	private hits() {
		const all = this.combos?.fetch() ?? [];
		for (; this.seenCombos < all.length; this.seenCombos++) this.open.set(all[this.seenCombos], 0);
		for (const [combo, told] of this.open) {
			const { lastHitBy: attacker, playerIndex: victim } = combo;
			if (combo.endFrame != null) this.open.delete(combo);
			if (attacker == null) continue;
			const moves = this.ownHits(combo.moves, attacker, victim);
			for (let n = told + 1; n <= moves.length; n++) {
				const some = moves.slice(0, n);
				this.onHit!({ attackerIndex: attacker, victimIndex: victim, hits: n, damage: Math.round(some.reduce((sum, m) => sum + m.damage, 0)), percent: Math.round(combo.currentPercent), moves: some.map((m) => movesOf.getMoveShortName(m.moveId)) });
			}
			if (this.open.has(combo)) this.open.set(combo, Math.max(told, moves.length));
		}
	}

	/** Doubles: only the attacker's own hits (a teammate's hits on the same victim are their sequence). */
	private ownHits<M extends { frame: number }>(moves: M[], attacker: number, victim: number): M[] {
		return (this.settings?.players?.length ?? 0) > 2 ? moves.filter((m) => this.creditedTo(attacker, victim, m.frame)) : moves;
	}

	/** Every pair, now and one frame ago. The last frame that came stands in for a lost one; who is out is in none, and their pairs wait. */
	private compute(now: SlpFrameEntryType) {
		const before = this.previous;
		this.previous = now;
		if (now.frame <= this.counted) return;
		this.counted = now.frame;
		const there = ({ playerIndex, opponentIndex }: Pair) => [playerIndex, opponentIndex].every((i) => now.players?.[i]?.post && (!before || before.players?.[i]?.post));
		for (const { computer, pairs } of this.computers) {
			inside(computer).playerPermutations = pairs.filter(there);
			computer.processFrame(now, before ? { [now.frame - 1]: before } : {});
		}
	}

	/** When a frame arrived (frames Froggi missed: estimated at 60 fps from the newest one). */
	/**
	 * slippi-js only pairs players in singles. Doubles: give its computers every attacker → opponent pair.
	 * They count any damage on the victim, so report() keeps only hits Slippi credits to the attacker.
	 * ponytail: sets slippi-js internals (playerPermutations / state) — recheck on a slippi-js upgrade.
	 */
	private everyPair(settings: GameStartType, ...computers: Computer[]) {
		const players = settings.players ?? [];
		const pairs = players.flatMap((a) =>
			players
				.filter((v) => v.playerIndex !== a.playerIndex && (!settings.isTeams || v.teamId !== a.teamId))
				.map((v) => ({ playerIndex: a.playerIndex, opponentIndex: v.playerIndex })),
		);
		for (const c of computers) {
			inside(c).playerPermutations = pairs;
			inside(c).state = new Map(pairs.map((p) => [p, { conversion: undefined, combo: undefined, move: undefined, resetCounter: 0, lastHitAnimation: undefined, event: undefined }]));
		}
	}

	/** Did Slippi credit the hit on `victim` around `frame` to `attacker`? (lastHitBy can lag a few frames) */
	private creditedTo(attacker: number, victim: number, frame: number) {
		for (let f = frame; f <= frame + 3; f++) if (this.snapshots.get(f)?.[victim]?.lastHitBy === attacker) return true;
		return false;
	}

	private timeOf(frame: number) {
		return this.times.get(frame) ?? (this.times.get(this.latestFrame) ?? this.now()) - ((this.latestFrame - frame) / 60) * 1000;
	}

	private teamOf(index: number) {
		const p = this.settings?.players?.find((s) => s.playerIndex === index);
		return this.settings?.isTeams && p?.teamId != null ? 100 + p.teamId : index;
	}

	private report(kind: SequenceEvent['kind'], combo: ComboType | ConversionType | undefined) {
		if (!combo || combo.lastHitBy == null) return;
		const attacker = combo.lastHitBy;
		const doubles = (this.settings?.players?.length ?? 0) > 2;
		const hits = this.ownHits(combo.moves, attacker, combo.playerIndex);
		if (!hits.length) return;
		const didKill = combo.didKill && (!doubles || combo.endFrame == null || this.creditedTo(attacker, combo.playerIndex, combo.endFrame - 3));
		const startFrame = hits[0].frame;
		const endFrame = didKill && combo.endFrame != null ? combo.endFrame : hits[hits.length - 1].frame;
		const before = this.snapshots.get(startFrame - 1) ?? this.snapshots.get(startFrame) ?? {};
		const after = this.snapshots.get(endFrame + (didKill ? 1 : 0)) ?? this.snapshots.get(endFrame) ?? {};
		// Edgeguard = the victim was off stage when last hit (at the kill they are always at the blast zone).
		const victimAtEnd = this.snapshots.get(hits[hits.length - 1].frame)?.[combo.playerIndex];
		const stageId = this.settings?.stageId ?? -1;
		const offstage =
			!!victimAtEnd && !!STAGE_DATA[stageId] &&
			isOffStage(stageId, { players: { [combo.playerIndex]: { post: { positionX: victimAtEnd.x, positionY: victimAtEnd.y } } } } as unknown as FrameEntryType, combo.playerIndex);
		const endTime = this.timeOf(endFrame);
		let teamKills = 0;
		if (didKill) {
			const team = this.teamOf(attacker);
			// A KO can end a punish and a combo: that is one KO (nobody dies twice within a second).
			const same = (k: { victim: number; at: number }) => k.victim === combo.playerIndex && Math.abs(endTime - k.at) < 1000;
			this.kills = [...this.kills.filter((k) => endTime - k.at < MULTI_KILL_MS && !same(k)), { team, victim: combo.playerIndex, at: endTime }];
			teamKills = this.kills.filter((k) => k.team === team).length;
		}
		// Victim activity: inputs over the sequence and the 3 s before it (from the first frame we have).
		let from = startFrame - ACTIVITY_WINDOW_FRAMES;
		while (from < startFrame && !this.snapshots.get(from)?.[combo.playerIndex]) from++;
		const inputsAt = (f: number) => this.seen(f, combo.playerIndex)?.inputs ?? 0;
		const windowSeconds = Math.max(endFrame - from, 1) / 60;
		const victimInputsPerSecond = Math.round(((inputsAt(endFrame) - inputsAt(from)) / windowSeconds) * 10) / 10;
		const victimIsCpu = this.settings?.players?.find((p) => p?.playerIndex === combo.playerIndex)?.type === 1;
		this.onSequence({
			kind,
			attackerIndex: attacker,
			victimIndex: combo.playerIndex,
			startFrame,
			endFrame,
			startTime: this.timeOf(startFrame),
			endTime,
			hits: hits.length,
			damage: Math.round(doubles ? hits.reduce((n, m) => n + m.damage, 0) : (combo.endPercent ?? combo.currentPercent) - combo.startPercent),
			startPercent: Math.round(combo.startPercent),
			endPercent: Math.round(combo.endPercent ?? combo.currentPercent),
			didKill,
			openingType: kind === 'punish' ? (combo as ConversionType).openingType : '',
			moves: hits.map((m) => movesOf.getMoveShortName(m.moveId)),
			offstage,
			before,
			after,
			teamKills,
			victimIsCpu,
			victimInputsPerSecond,
		});
	}
}
