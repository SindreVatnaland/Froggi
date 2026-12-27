<script lang="ts">
	/**
	 * Static-camera SVG game view. Reconstructs a single moment of a Melee game
	 * from a GameStart + one frame, drawing the stage, animated character renders,
	 * and projectiles in shared world-space coordinates.
	 *
	 * Faithful SVG port of SlippiLab's viewer (MIT — static/licenses/slippilab.txt) — character art is SlippiLab's
	 * per-frame animation data, lazy-loaded per character. Living camera and HUD
	 * are layered on later; this component is the no-HUD building block.
	 */
	import { Stage, STAGE_DATA } from '$lib/models/constants/stageData';
	import { getOffStageZone } from '$lib/utils/gamePredicates';
	import StageRender from '$lib/components/obs/overlays/element/inGame/StageRender.svelte';
	import KoArt, { type KoNow } from './KoArt.svelte';
	import ViewerArt from './ViewerArt.svelte';
	import { fetchAnimations, fetchHands, prefetchAnimations, type CharacterAnimations, type Hands } from '$lib/utils/viewer/animationCache';
	import {
		begun,
		bodies,
		computeRenderData,
		countNeedles,
		follow,
		FOLLOWER,
		itemOwner,
		ownerColor,
		resolveFetchExternalId,
		thrownBy,
		toViewerState,
		type Needles,
		type RenderData,
		type RenderOptions,
		type Seen,
		type ViewerFrame,
		type ViewerPlayerState,
		type ViewerSettings,
	} from '$lib/utils/viewer/renderData';
	import { itemArt } from '$lib/utils/viewer/itemArt';
	import { characterNameByExternalId, characterNameByInternalId } from '$lib/utils/viewer/ids';
	import { KO_FRAMES, koKind, koPlacement, STAR_FRAMES, starEnd, starFlight, type Ko, type Rect } from '$lib/utils/viewer/koEffects';
	import { mount, onMount, unmount } from 'svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// The box's size (px) — what is on screen beyond the 73:60 frame.
	let svgEl: SVGSVGElement | undefined = $state();
	let boxW = $state(0);
	let boxH = $state(0);
	onMount(() => {
		// What it is in, not the <svg>: Chromium 103 (OBS 30) measures that one by what is drawn in it.
		const ro = new ResizeObserver(() => ((boxW = svgEl?.clientWidth ?? 0), (boxH = svgEl?.clientHeight ?? 0)));
		const observe = () => svgEl?.parentElement && ro.observe(svgEl.parentElement);
		observe();
		const t = setInterval(() => svgEl && (observe(), clearInterval(t)), 200);
		return () => (ro.disconnect(), clearInterval(t));
	});

	// ── Live camera (ported from SlippiLab Camera.tsx, MIT) ─────────────
	// Causal bounding-box follow: smooth center + scale toward the players each
	// frame (no future-frame lookahead, so it works in realtime).
	const smooth = (from: number, to: number, byPercent: number) => from + (to - from) * byPercent;
	/** Dead action states 0–10 (DeadDown … DeadUpFallHitCameraIce). */
	const isDead = (state: number | null | undefined) => state != null && state >= 0 && state <= 10;
	/** The camera's centre moves like a damped spring toward where it should look: a fast move can swing a little
	 *  past its target (≈ 10 %) and settle back — but never past the off-stage zone's edge. */
	const CAMERA_SPRING = 0.025;
	const CAMERA_DAMPING = 0.82;
	let camCenter: [number, number] | null = $state.raw(null);
	let camScale: number | null = $state(null);
	let camVelocity: [number, number] = [0, 0];
	let camStageId: number | null = null;
	let camFrame = 0;

	// Lazy-loaded animations per playerIndex; reassigned on load to trigger render.
	let animationsByPlayer: Record<number, CharacterAnimations> = $state.raw({});
	let handsByPlayer: Record<number, Hands | undefined> = $state.raw({});
	let loadedExternalId: Record<number, number> = {};

	function externalFromInternal(internalId: number): number {
		const name = characterNameByInternalId[internalId];
		const ext = (characterNameByExternalId as readonly string[]).indexOf(name);
		return ext >= 0 ? ext : 0;
	}

	function ensureAnimations(playerIndex: number, internalCharacterId: number, settingsExternalId: number | undefined) {
		const base = settingsExternalId ?? externalFromInternal(internalCharacterId);
		const fetchId = resolveFetchExternalId(internalCharacterId, base);
		if (loadedExternalId[playerIndex] === fetchId) return;
		loadedExternalId = { ...loadedExternalId, [playerIndex]: fetchId };
		fetchAnimations(fetchId)
			.then((anims) => {
				animationsByPlayer = { ...animationsByPlayer, [playerIndex]: anims };
			})
			.catch(() => setTimeout(() => {
				// Asked for again with a frame after that: a connection that was gone for a moment must not hide them for the whole game.
				if (loadedExternalId[playerIndex] === fetchId) loadedExternalId = { ...loadedExternalId, [playerIndex]: -1 };
			}, 3000));
		fetchHands(fetchId).then((hands) => (handsByPlayer = { ...handsByPlayer, [playerIndex]: hands }));
	}

	function settingsExternalId(playerIndex: number): number | undefined {
		const p = settings?.players?.find((pl) => pl?.playerIndex === playerIndex);
		return p?.characterId ?? undefined;
	}

	/** Without a history: what each body did up to now, so that a flight points where it was aimed. */
	const seen: Record<number, Seen> = {};
	const needles: Record<number, Needles> = {};

	/** `key`: the player's index, or the second Ice Climber's (renderData.ts `bodies`). A star-KO'd player also
	 *  carries where the flight has them (`starPlace`) and the spin (degrees). */
	type DrawData = RenderData & { key: number; starPlace?: string; starSpin?: number };

	interface Props {
		settings: ViewerSettings | null | undefined;
		frame: ViewerFrame | null | undefined;
		showStage?: boolean;
		/** Full-fidelity history accessor (start-of-action facing, rotations). Optional. */
		getStateOnFrame?: RenderOptions['getStateOnFrame'] | undefined;
		/** 'static' = fixed full-stage view (radar); 'live' = camera that follows + zooms on the players; 'still' = one picture of
		 *  all that the live one can show, whatever the shape of the box (Melee's own fixed camera). */
		camera?: 'static' | 'live' | 'still';
		/** Extra zoom multiplier applied on top of the live camera. */
		zoom?: number;
		/** 'contain' letterboxes to fit; 'cover' fills the container (crops overflow). The live camera always frames
	 *  a 73:60 view (the game's own) and a wider or taller box shows more around it, outside the camera limits. */
		fit?: 'contain' | 'cover';
		/** Items and effects in the colors they are drawn with (fire orange, bolts yellow) instead of their player's. */
		ownColors?: boolean;
		/** On an overlay nobody knows what is behind it: a thin dark edge lets a light line show on a light box too. */
		stageEdge?: boolean;
		/** Blast off the sides / bottom, star off the top (utils/viewer/koEffects.ts). */
		koEffects?: boolean;
		/** The last frame there is (a highlight's window, a game that is over): a KO is drawn to its end there, and a star KO still in flight twinkles. */
		lastFrame?: number | null;
		/** True while a KO goes on after the last frame: a highlight replay holds that frame until it is done. */
		ending?: boolean;
		/** Somebody jumps around in the game: the camera is there at once and doesn't fly over. */
		seeks?: boolean;
	}

	let {
		settings,
		frame,
		showStage = true,
		getStateOnFrame = undefined,
		camera = 'static',
		zoom = 1,
		fit = 'contain',
		ownColors = false,
		stageEdge = false,
		koEffects = true,
		lastFrame = null,
		ending = $bindable(false),
		seeks = false
	}: Props = $props();

	// ── Magnifying glass (like Melee's): a player completely off screen shows in a bubble glued to the screen's edge,
	// with a pointer toward them. Not for KO'd players (incl. a star KO's flight). ──
	const MAG_RADIUS = 34; // viewBox units — the same size on screen at any zoom
	const BODY = { halfWidth: 10, height: 22 };
	const uid = Math.random().toString(36).slice(2, 8);
	type Magnifier = { rd: RenderData; key: number; bx: number; by: number; r: number; m: number; cx: number; cy: number; angle: number };

	let aspect = $derived(camera !== 'static' || fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice');
	let stageId = $derived(settings?.stageId ?? null);
	let stageData = $derived(stageId != null ? STAGE_DATA[stageId] : undefined);
	const rect = ([[xMin, yMin], [xMax, yMax]]: number[][]): Rect => ({ xMin, yMin, xMax, yMax });
	// The stage's blast zones (blasts start there) and what is inside them (a star KO ends there).
	let blastZone = $derived(stageData?.blastZones ? rect(stageData.blastZones) : null);
	let offStage = $derived(rect(getOffStageZone(stageId ?? Stage.BATTLEFIELD) ?? getOffStageZone(Stage.BATTLEFIELD)!));
	// The live and the still camera use a fixed viewBox and pan/zoom via a transform; static frames the whole stage.
	let viewBox = $derived(camera !== 'static' ? '-365 -300 730 600' : stageData?.viewbox ?? '-365 -300 730 600');
	let cameraTransform =
		$derived(camera !== 'static' && camCenter && camScale != null
			? `scale(${camScale}) translate(${-camCenter[0]} ${-camCenter[1]})`
			: '');
	let renderOptions = $derived({
		isTeams: settings?.isTeams ?? false,
		getStateOnFrame,
	} as RenderOptions);
	/** Everyone on this frame, with when their action began: from the history, or from what was seen so far. */
	let states = $derived((frame ? bodies(frame) : []).map(({ key, playerIndex, post, pre }) => {
		const raw = toViewerState(post, pre, frame?.frame ?? 0);
		const live = (key >= FOLLOWER || !getStateOnFrame) && { getStateOnFrame: undefined, since: (seen[key] = follow(seen[key], raw)) };
		const teamId = settings?.players?.find((p) => p?.playerIndex === playerIndex)?.teamId ?? undefined;
		return { key, playerIndex, post, raw, options: { ...renderOptions, teamId, ...live } as RenderOptions };
	}));
	/** One side is left: the game ends on this frame. */
	let decided = $derived(new Set(states.filter((s) => s.post.stocksRemaining).map((s) => (settings?.isTeams ? s.options.teamId : s.playerIndex))).size < 2);
	/** Who is dying: `age` = frames into the drawing (below 0: a star KO still flies), `at` = where they are drawn. Not somebody
	 *  who was dead when first seen. `last`: no frame comes after this one, so the rest runs on the clock (KoArt.svelte). */
	type Dying = { key: number; playerIndex: number; ko: Ko; start: ViewerPlayerState; frame: number; age: number; at: ReturnType<typeof starFlight>; last: boolean };
	let dying = $derived((koEffects ? states : []).flatMap(({ key, playerIndex, post, raw, options }): Dying[] => {
		const kind = koKind(raw.actionStateId);
		if (!kind) return [];
		const { start, before } = begun(raw, options);
		if (before === undefined) return [];
		const from = { x: start.xPosition, y: start.yPosition }, t = raw.frameNumber - start.frameNumber;
		const cut = lastFrame != null && raw.frameNumber >= lastFrame;
		const at = kind === 'star' ? starFlight(from, starEnd(from, offStage), t, start.facingDirection) : { ...from, scale: 1, angle: 0 };
		const age = kind === 'blast' ? t : cut ? Math.max(0, t - STAR_FRAMES) : t - STAR_FRAMES;
		return [{ key, playerIndex, ko: { kind, actionStateId: raw.actionStateId, x: at.x, y: at.y }, start, frame: raw.frameNumber, age, at, last: cut || (decided && post.stocksRemaining === 0) }];
	}));
	let renderDatas = $derived(states.flatMap(({ key, playerIndex, post, raw, options }): DrawData[] => {
		const anims = animationsByPlayer[playerIndex];
		if (!anims || !frame) return [];
		const star = koKind(raw.actionStateId) === 'star', flight = dying.find((d) => d.key === key);
		// Star KO: not drawn once the star twinkles (until the respawn), nor when the flight's start wasn't seen.
		if (star && !(flight && flight.age < 0)) return [];
		needles[key] = countNeedles(needles[key], raw);
		// The flight has no animation here: a still tumble pose (DamageFlyN, 88) that spins like a wheel instead.
		const drawn = computeRenderData(star ? { ...raw, actionStateId: 88, actionStateFrameCounter: 0 } : raw, anims, {
			...options,
			thrownBy: thrownBy(frame, post),
			hands: handsByPlayer[playerIndex],
		});
		if (!drawn) return [];
		if (!star || !flight) return [{ ...drawn, key }];
		// Feet → origin, shrink, then to where the flight has got to; the spin turns around the drawn body's own
		// middle (its bounding box — every character and pose has a different one), see the template.
		const { x, y, scale, angle } = flight.at;
		return [{ ...drawn, key, starPlace: `translate(${x} ${y}) scale(${scale}) translate(${-raw.xPosition} ${-raw.yPosition})`, starSpin: angle }];
	}));
	let items = $derived((frame?.items ?? []).flatMap((item) => {
		const color = ownerColor(item.owner, settings), art = itemArt(item, { frame: frame?.frame ?? 0, owner: itemOwner(item, frame!, color, renderDatas.find((rd) => rd.key === item.owner), needles[item.owner ?? -1]?.count) });
		return art ? { art, color: ownColors ? null : color } : [];
	}));
	// What the camera shows, in world space (y up).
	let viewNumbers = $derived(viewBox.split(' ').map(Number));
	let visible = $derived(((): Rect => {
		if (camera !== 'static' && camCenter && camScale) {
			// meet: the 730 × 600 frame fits the box; the rest of the box shows more world around it.
			const fitScale = boxW && boxH ? Math.min(boxW / 730, boxH / 600) : 1;
			const hw = (boxW && boxH ? boxW / fitScale / 2 : 365) / camScale;
			const hh = (boxW && boxH ? boxH / fitScale / 2 : 300) / camScale;
			return { xMin: camCenter[0] - hw, xMax: camCenter[0] + hw, yMin: camCenter[1] - hh, yMax: camCenter[1] + hh };
		}
		const [vx, vy, vw, vh] = viewNumbers;
		return { xMin: vx, xMax: vx + vw, yMin: -(vy + vh), yMax: -vy };
	})());
	let kos = $derived(dying.map(({ playerIndex, ko, ...now }): KoNow => {
		const { x, y, angle } = koPlacement(ko, visible, blastZone);
		// Blasts are as big as the game's own; stars keep one size on screen.
		const size = ko.kind === 'blast' ? 1 : (visible.xMax - visible.xMin) / 700;
		return { ...now, kind: ko.kind, color: ownerColor(playerIndex, settings), at: { x, y, turn: angle, flip: false, size, opacity: 1 } };
	}));
	/** Mounted, so that they go on while the scene around them leaves. A moment later: made right here, they would belong to this component and stand still with it. */
	const explosions = (g: SVGGElement) => {
		const art = Promise.resolve().then(() => mount(KoArt, { target: g, props: { get kos() { return kos; }, get live() { return !getStateOnFrame; }, onending: (now) => { ending = now; } } }));
		return () => void art.then(unmount);
	};
	let magnifiers = $derived(((): Magnifier[] => {
		if (camera === 'static' || !camScale) return [];
		const r = MAG_RADIUS / camScale;
		const inset = r * 1.25;
		return renderDatas.flatMap((rd) => {
			const s = rd.playerState;
			// The game's own state (a star KO is drawn with a stand-in pose): gone the moment the player is KO'd, and
			// none while they come back on the respawn platform (Rebirth 12 / RebirthWait 13, above the screen).
			const own = frame?.players?.[s.playerIndex]?.post?.actionStateId;
			if (!rd.path || rd.key >= FOLLOWER || isDead(own) || own === 12 || own === 13) return [];
			const x = s.xPosition;
			const y = s.yPosition;
			const off = x + BODY.halfWidth < visible.xMin || x - BODY.halfWidth > visible.xMax || y + BODY.height < visible.yMin || y > visible.yMax;
			if (!off) return [];
			const cx = x;
			const cy = y + BODY.height / 2;
			const bx = Math.min(visible.xMax - inset, Math.max(visible.xMin + inset, cx));
			const by = Math.min(visible.yMax - inset, Math.max(visible.yMin + inset, cy));
			// The player at a size that fits the bubble; the pointer aims at where they really are.
			return [{ rd, key: s.playerIndex, bx, by, r, m: (r * 1.3) / BODY.height, cx, cy, angle: (Math.atan2(cy - by, cx - bx) * 180) / Math.PI }];
		});
	})());

	watch(() => [camera, frame, stageId, zoom, camera === 'still' && boxW / boxH] as const, () => {
		if (camera === 'static' || !frame) return;
		const zone = stageId != null ? getOffStageZone(stageId) : undefined;
		if (camera === 'still' && zone && boxW && boxH) {
			const [[left, bottom], [right, top]] = zone;
			camCenter = [(left + right) / 2, (bottom + top) / 2];
			camScale = Math.min(boxW / (right - left), boxH / (top - bottom)) / Math.min(boxW / 730, boxH / 600);
			return;
		}
		// Reset smoothing when the game/stage changes.
		if (camStageId !== (stageId ?? null)) {
			camStageId = stageId ?? null;
			camCenter = null;
			camScale = null;
			camVelocity = [0, 0];
		}
		const FOLLOW = 0.04;
		const PAD = 25;
		const MIN = 100;
		const xs: number[] = [];
		const ys: number[] = [];
		// Players still alive — and a star-KO'd one flying into the background, where they are drawn (until the
		// star has twinkled; the flight ends inside the off-stage zone); a KO'd player's last spot (e.g. below a low
		// stage) doesn't pull the camera.
		for (const [i, p] of Object.entries(frame.players ?? {})) {
			if (!p?.post) continue;
			const state = p.post.actionStateId;
			let x = p.post.positionX ?? 0;
			let y = p.post.positionY ?? 0;
			if (koKind(state) === 'star') {
				const star = dying.find((d) => d.key === Number(i));
				if (!star || star.age > KO_FRAMES.star) continue;
				({ x, y } = star.at);
			} else if (isDead(state)) continue;
			xs.push(x);
			ys.push(y);
		}
		if (xs.length) {
			const xMin = Math.min(...xs) - PAD;
			const xMax = Math.max(...xs) + PAD;
			const yMin = Math.min(...ys) - PAD;
			const yMax = Math.max(...ys) + PAD;
			const ncx = (xMin + xMax) / 2;
			const ncy = (yMin + yMax) / 2;
			const xRange = Math.max(xMax - xMin, MIN);
			const yRange = Math.max(yMax - yMin, MIN);
			const scaling = Math.min(640 / xRange, 480 / yRange);
			// Per frame of the game, so that a page that draws only some of them (the dashboard) has the same camera.
			const now = frame.frame ?? 0, moved = now - camFrame, steps = seeks && camScale !== null && Math.abs(moved) > 30 ? 200 : Math.min(4, Math.max(1, moved));
			camFrame = now;
			for (let step = 0; step < steps; step++) {
				camScale = zoom * smooth(camScale ?? 5, scaling, FOLLOW);
				// Like Melee's camera, the 73:60 view aims inside the off-stage zone (the inner border drawn on the
				// radar — utils/gamePredicates.ts getOffStageZone), never out at the blast zones.
				// The centre's limits: the view's edges on the zone's edges.
				let lim: { x: [number, number]; y: [number, number] } | null = null;
				if (zone) {
					const [[left, bottom], [right, top]] = zone;
					camScale = Math.max(camScale, 730 / (right - left), 600 / (top - bottom)); // never bigger than the zone
					const hw = 365 / camScale;
					const hh = 300 / camScale;
					lim = { x: [left + hw, right - hw], y: [bottom + hh, top - hh] };
				}
				const keep = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v));
				const target: [number, number] = lim ? [keep(ncx, lim.x), keep(ncy, lim.y)] : [ncx, ncy];
				const from = camCenter ?? target;
				camVelocity = [camVelocity[0] * CAMERA_DAMPING + (target[0] - from[0]) * CAMERA_SPRING, camVelocity[1] * CAMERA_DAMPING + (target[1] - from[1]) * CAMERA_SPRING];
				camCenter = [from[0] + camVelocity[0], from[1] + camVelocity[1]];
				// The view never leaves the zone: on its edge the camera stops there (no swing past).
				if (lim) {
					const [x, y] = camCenter;
					camCenter = [keep(x, lim.x), keep(y, lim.y)];
					if (camCenter[0] !== x) camVelocity[0] = 0;
					if (camCenter[1] !== y) camVelocity[1] = 0;
				}
			}
		}
	});
	// Prefetch both characters' animation data on GameStart so the one-time unzip
	// happens up front, not as an in-game hitch.
	watch(() => settings?.players, (players) => {
		if (players) prefetchAnimations(players.filter(Boolean).map((p) => resolveFetchExternalId(p!.characterId ?? 0, p!.characterId ?? 0)));
	});
	// Kick off animation loads for present players whenever the frame changes.
	watch(() => frame, (now) => {
		for (const [idxStr, player] of Object.entries(now?.players ?? {})) {
			if (!player?.post) continue;
			ensureAnimations(Number(idxStr), player.post.internalCharacterId ?? 0, settingsExternalId(Number(idxStr)));
		}
	});
</script>

{#if stageId != null}
	<!-- stroke defaults: otherwise the host element's CSS (Outline: stroke #fff, width 3) is inherited by every
	     shape without its own stroke — lasers, shields and KO effects got thick white outlines. -->
	<svg bind:this={svgEl} class="w-full h-full" {viewBox} preserveAspectRatio={aspect} stroke="none" stroke-width="1">
		<g class="-scale-y-100">
			<g transform={cameraTransform}>
			<!-- Behind the stage and everybody on it: who is still there stays in sight -->
			<g {@attach explosions}></g>
			{#if showStage}
				{#if stageEdge}<g class="viewer-stage edge"><StageRender {stageId} {frame} showBounds={false} /></g>{/if}
				<g class="viewer-stage">
					<StageRender {stageId} {frame} />
				</g>
			{/if}

			{#each renderDatas as rd (rd.key)}
				{#if rd.playerState.actionStateId === 12 || rd.playerState.actionStateId === 13}
					<!-- The respawn platform: under the player's feet while they stand on it -->
					<g transform={`translate(${rd.playerState.xPosition} ${rd.playerState.yPosition})`}>
						<ellipse cx="0" cy="-1.5" rx="13" ry="3.2" fill={rd.innerColor} opacity="0.35" />
						<rect x="-11" y="-2.6" width="22" height="2.6" rx="1.3" fill="#ffffff" opacity="0.9" />
						<rect x="-11" y="-2.6" width="22" height="1" rx="0.5" fill={rd.innerColor} opacity="0.8" />
					</g>
				{/if}
				{#if rd.effect?.behind}
					<ViewerArt art={rd.effect} color={ownColors ? null : rd.innerColor} />
				{/if}
				{#if rd.path && rd.starPlace}
					<g transform={rd.starPlace}>
						<g class="star-spin" style={`transform: rotate(${rd.starSpin ?? 0}deg)`}>
							<path transform={rd.transforms.join(' ')} d={rd.path} fill={rd.innerColor} stroke={rd.outerColor} stroke-width="2" />
						</g>
					</g>
				{:else if rd.path}
					<path
						class:char-invuln={rd.invulnerable}
						opacity={rd.key >= FOLLOWER ? 0.7 : 1}
						transform={rd.transforms.join(' ')}
						d={rd.path}
						fill={rd.innerColor}
						stroke={rd.outerColor}
						stroke-width="2"
					/>
				{/if}
				{#if rd.shield}
					<circle cx={rd.shield.cx} cy={rd.shield.cy} r={rd.shield.r} fill={rd.shield.color} opacity="0.6" />
				{/if}
				{#if rd.effect && !rd.effect.behind}
					<ViewerArt art={rd.effect} color={ownColors ? null : rd.innerColor} />
				{/if}
			{/each}

			{#each items as { art, color }, i (i)}
				<ViewerArt {art} {color} />
			{/each}

			{#each magnifiers as g (g.key)}
				<g class="magnifier">
					<clipPath id={`mag-${uid}-${g.key}`}><circle cx={g.bx} cy={g.by} r={g.r} /></clipPath>
					<circle cx={g.bx} cy={g.by} r={g.r} fill="#0b1220" opacity="0.55" />
					<g clip-path={`url(#mag-${uid}-${g.key})`}>
						<g transform={`translate(${g.bx} ${g.by}) scale(${g.m}) translate(${-g.cx} ${-g.cy})`}>
							<path transform={g.rd.transforms.join(' ')} d={g.rd.path} fill={g.rd.innerColor} stroke={g.rd.outerColor} stroke-width="2" />
						</g>
					</g>
					<circle cx={g.bx} cy={g.by} r={g.r} fill="none" stroke="#ffffff" stroke-width={g.r * 0.09} />
					<!-- pointer toward the player: starts on the rim, drawn over it (nothing of it inside the lens) -->
					<g transform={`translate(${g.bx} ${g.by}) rotate(${g.angle})`}>
						<path d={`M${g.r * 0.96} ${-g.r * 0.28} L${g.r * 1.32} 0 L${g.r * 0.96} ${g.r * 0.28} Z`} fill="#ffffff" />
					</g>
				</g>
			{/each}
			</g>
		</g>
	</svg>
{/if}

<style>
	/* Invulnerable / intangible (e.g. respawn platform) — vague opacity blink. */
	.char-invuln { animation: invuln-blink 0.5s ease-in-out infinite; }
	@keyframes invuln-blink {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.45; }
	}

	/* A star-KO'd player spins around the middle of what is drawn (its bounding box), whatever the character. */
	.star-spin { transform-box: fill-box; transform-origin: center; }

	/* Stage rendered as thin outlines so the character renders read clearly. The radar shows the whole stage in a
	   small box: it asks for wider, solid lines (--stage-width, --stage-solid). An element has its own color (--stage-color). */
	.viewer-stage :global(polyline) {
		fill: none;
		stroke: var(--stage-color, var(--secondary-color, #888));
		stroke-width: var(--stage-width, 1.5);
		opacity: var(--stage-solid, 0.55);
	}
	.edge :global(polyline) { stroke: #2a0714; stroke-width: calc(var(--stage-width, 1.5) + 0.8); }
	.viewer-stage :global(rect) {
		fill: none;
		stroke: var(--stage-color, var(--secondary-color, #888));
		stroke-width: var(--stage-width, 0.5);
		opacity: var(--stage-solid, 0.2);
	}
	/* The off-stage zone, inside the blast zones. */
	.viewer-stage :global(rect:last-child) { opacity: calc(var(--stage-solid, 0.4) / 2); }
</style>
