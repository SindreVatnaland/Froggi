<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { page } from '$lib/utils/pageStore';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { electronEmitter, highlightReels, isElectron, serverClockOffset, urls, videoVolumes } from '$lib/utils/store.svelte';
	import type { HighlightClip, HighlightReel } from '$lib/utils/highlightReel';
	import { isVideoFile } from '$lib/utils/overlayAssets';
	import { watch } from '$lib/utils/watch.svelte';
	import Blurred from '$lib/components/Blurred.svelte';

	// Media: a file uploaded to the element (plays / shows on loop), or what a flow puts on `key` ("Set media":
	// a video or image file — /media/<id> — or a web link, with an optional window).
	// Every device plays the same position: (server now − startedAt) mod length. Three <video>s: one plays
	// while the next clips are loaded and seeked ahead, then they swap — a clip only shows once ready; in the turn of
	// one that fails the clip before it plays again. Nothing on the key = nothing shown (also in the editor).
	interface Props {
		dataItem: GridContentItem;
		style: GridContentItemStyle;
		/** Overlay list / thumbnail renders: never start or play a reel. */
		preview?: boolean;
		overlayId?: string | undefined;
	}

	let {
		dataItem,
		style,
		preview = false,
		overlayId = $page.params.overlay
	}: Props = $props();

	const DRIFT = 0.4; // s — reseek the playing clip when it is further off the shared clock
	const LOAD_TIMEOUT_MS = 10000;

	// payload.video {key, volume 0–100, source 'key' | 'file', file, fit}; older elements: payload.highlight {key, sound}.
	type Settings = { key?: string; volume?: number; source?: 'key' | 'file'; file?: string; fit?: 'cover' | 'contain' };

	/** Video players: the clip on screen + the next 2 loaded and seeked, ready to swap in. */
	const SLOTS = 3;
	let videos: HTMLVideoElement[] = $state([]);
	let fileVideo: HTMLVideoElement | undefined = $state();
	/** Per slot: which clip it holds, ready = seeked to the clip start. */
	let slots = Array.from({ length: SLOTS }, () => ({ clip: -1, ready: false, failed: false }));
	let shown = $state(-1);
	/** The clip that just ended: it stays under the one that came until that one has a picture, so there is no empty moment. */
	let under = $state(-1);
	/** Whose turn it was at the last tick. */
	let turn = -1;
	let reelId: string | null = null;
	/** Bumped on every reset — loads from an older reel stop. */
	let generation = 0;
	/** Per clip: start / end in its video (s), once its video's length is known. */
	let bounds: ({ start: number; end: number } | null)[] = [];

	/** Where a clip starts / ends in its video (seconds; empty = the start / the end of the video). */
	const boundsOf = (clip: HighlightClip, duration: number) => {
		const start = Math.max(0, Math.min(clip.start ?? 0, Number.isFinite(duration) ? duration : Infinity));
		const end = Math.min(clip.end ?? duration, Number.isFinite(duration) ? duration : Infinity);
		return { start, end: Number.isFinite(end) ? Math.max(start, end) : start };
	};
	/** A clip's length before its video loaded: known when both ends are set. */
	const knownLength = (clip: HighlightClip, i: number) =>
		bounds[i] ? bounds[i]!.end - bounds[i]!.start : clip.start != null && clip.end != null ? Math.max(0, clip.end - clip.start) : null;
	/** A picture of the overlay (electron/utils/overlayPicture.ts) shows a clip nobody has seen yet from its start, without
	 *  starting it for the viewers. */
	const pictureAt = $page.url.searchParams.has('picture') ? Date.now() + $serverClockOffset : null;
	const startOf = (r: HighlightReel) => r.startedAt ?? pictureAt;
	const elapsed = (r: HighlightReel) => (Date.now() + $serverClockOffset - (startOf(r) ?? 0)) / 1000;

	/** Drop the videos right away (reel replaced, cleared, or element gone) — frees the files. */
	function reset() {
		generation++;
		for (const v of videos) {
			if (!v) continue;
			v.pause();
			v.removeAttribute('src');
			v.load();
		}
		slots = slots.map(() => ({ clip: -1, ready: false, failed: false }));
		shown = under = turn = -1;
		bounds = [];
	}

	function onReel(r: HighlightReel | null) {
		if (r?.id === reelId) return;
		reelId = r?.id ?? null;
		reset();
		if (!r || preview) return;
		if (startOf(r) === null && r.clips.length) $electronEmitter.emit('HighlightReelShown', r.key, r.id);
	}

	const once = (v: HTMLVideoElement, event: string) =>
		new Promise<void>((resolve, reject) => {
			const done = () => (cleanup(), resolve());
			const fail = () => (cleanup(), reject(new Error(v.error?.message || 'load failed')));
			const timer = setTimeout(fail, LOAD_TIMEOUT_MS);
			const cleanup = () => (clearTimeout(timer), v.removeEventListener(event, done), v.removeEventListener('error', fail));
			v.addEventListener(event, done, { once: true });
			v.addEventListener('error', fail, { once: true });
		});

	/** Load clip `index` into `slot` and seek to its start (paused). */
	async function load(slot: number, index: number) {
		const v = videos[slot];
		const clip = reel?.clips[index];
		if (!v || !clip) return;
		const gen = generation;
		slots[slot] = { clip: index, ready: false, failed: false };
		try {
			const src = srcOf(clip);
			if (v.getAttribute('src') !== src || v.error) {
				v.src = src;
				await once(v, 'loadedmetadata');
			}
			if (gen !== generation) return;
			bounds[index] = boundsOf(clip, v.duration);
			v.currentTime = bounds[index]!.start;
			await once(v, 'seeked');
			if (gen === generation) slots[slot] = { clip: index, ready: true, failed: false };
		} catch {
			if (gen === generation) slots[slot] = { clip: index, ready: false, failed: true };
		}
	}

	/** Browsers may block autoplay with sound (phones) — then play muted. */
	const play = (v: HTMLVideoElement) =>
		void v.play().catch(() => {
			v.muted = true;
			void v.play().catch(() => {});
		});

	/** Which clip and how far into it after `t` seconds, looping over the clip lengths. */
	function position(lengths: number[], t: number) {
		const total = lengths.reduce((a, b) => a + b, 0);
		if (total <= 0) return null;
		let rest = ((t % total) + total) % total;
		for (let index = 0; index < lengths.length; index++) {
			if (rest < lengths[index]) return { index, offset: rest };
			rest -= lengths[index];
		}
		return { index: lengths.length - 1, offset: 0 };
	}

	function tick() {
		if (!reel || isImage || !reel.clips.length || startOf(reel) === null || preview || videos.filter(Boolean).length < SLOTS) return;
		const lengths = reel.clips.map((c, i) => knownLength(c, i));
		const n = reel.clips.length;
		if (lengths.some((l) => l === null)) {
			// Lengths come from the videos (web links, whole files): load those first.
			for (let i = 0; i < n && i < SLOTS; i++) if (lengths[i] === null && !slots.some((s) => s.clip === i)) void load(slots.findIndex((s) => s.clip === -1), i);
			if (lengths.some((l) => l === null)) return;
		}
		const pos = position(lengths as number[], elapsed(reel));
		if (!pos) return;
		// One that couldn't be loaded gets another try when its turn is over.
		if (pos.index !== turn) slots = slots.map((s) => (s.failed && s.clip === turn ? { clip: -1, ready: false, failed: false } : s));
		turn = pos.index;
		// This clip and the next 2: each in a slot (loading or ready) — a free slot is one not on screen.
		const next = [...new Set(Array.from({ length: Math.min(SLOTS, n) }, (_, k) => (pos.index + k) % n))];
		// The clip before them can still be on screen: then there is room for one less (a list that grew in its last moment).
		const wanted = shown === -1 || next.includes(slots[shown].clip) ? next : next.slice(0, SLOTS - 1);
		if (under !== -1 && videos[shown]?.readyState >= 2 && !videos[shown].seeking) {
			const over = under;
			under = -1;
			if (wanted.includes(slots[over].clip)) void load(over, slots[over].clip); // its turn comes again soon: back to its start
		}
		for (const w of wanted) {
			if (slots.some((s) => s.clip === w)) continue;
			const free = slots.findIndex((s, i) => i !== shown && i !== under && !wanted.includes(s.clip));
			if (free !== -1) void load(free, w);
		}
		const own = slots.findIndex((s) => s.clip === pos.index);
		// Its file is gone: the clip before it plays again.
		const slot = slots[own]?.failed ? shown : own;
		// Its turn but not ready: freeze the previous clip's last frame rather than play past its end.
		if (slot !== shown && shown !== -1 && !slots[slot]?.ready) videos[shown]?.pause();
		if (!slots[slot]?.ready) return;
		const v = videos[slot];
		const { start, end } = bounds[slots[slot].clip]!;
		const target = start + (pos.offset % (end - start || 1));
		if (shown !== slot) {
			// After another clip it starts with the picture it stands on: going to `target` would hold it for a moment.
			if (shown === -1 || Math.abs(v.currentTime - target) > DRIFT) v.currentTime = target;
			play(v);
			if (shown !== -1) videos[shown]?.pause();
			under = shown;
			shown = slot;
		} else if (Math.abs(v.currentTime - target) > DRIFT) {
			v.currentTime = target;
		}
		if (v.paused) play(v);
	}

	let interval: ReturnType<typeof setInterval>;
	onMount(() => (interval = setInterval(tick, 200)));
	onDestroy(() => {
		clearInterval(interval);
		reset();
	});
	let settings = $derived(((data): Settings => data?.video ?? (data?.highlight ? { key: data.highlight.key, volume: data.highlight.sound ? 100 : 0 } : {}))(
		dataItem?.data as { video?: Settings; highlight?: { key?: string; sound?: boolean } },
	));
	let fit = $derived(settings.fit ?? 'cover');
	let key = $derived(settings.key?.trim() || 'game');
	let fileMode = $derived(settings.source === 'file');
	/** A flow's "Set media volume" wins over the element's own volume (key mode). */
	let volume = $derived((fileMode ? undefined : $videoVolumes[key]) ?? settings.volume ?? 0);
	let base = $derived(($isElectron ? $urls?.localResource : $urls?.externalResource) ?? '');
	let fileUrl = $derived(fileMode && settings.file ? `${base}/public/custom/${overlayId}/image/${encodeURI(settings.file)}` : null);
	let reel = $derived(fileMode ? null : ($highlightReels[key] ?? null));
	let isImage = $derived(reel?.kind === 'image');
	/** The picture can't be loaded: on stream nothing is there then, and not the sign of a broken one. */
	let broken = $state(false);
	let srcOf = $derived((clip: HighlightClip) => (/^https?:\/\//i.test(clip.url) ? clip.url : `${base}${clip.url}`));

	$effect(() => {
		for (const v of [...videos, fileVideo]) if (v) {
			v.volume = Math.min(1, Math.max(0, volume / 100));
			v.muted = volume <= 0;
		}
	});
	watch(() => reel, onReel);
</script>

{#snippet picture(src: string)}
	<img class="w-full h-full" style:object-fit={fit} style:visibility={broken ? 'hidden' : undefined} {src} alt="" onload={() => (broken = false)} onerror={() => (broken = true)} />
{/snippet}

<!-- data-trigger-value: element triggers fire when the key gets new media, not on every clip swap. -->
<div class={`w-full h-full relative isolate ${style.classValue}`} style={style.cssValue} data-trigger-value={fileMode ? settings.file ?? '' : reel?.id ?? ''}>
	{#if fileMode}
		{#if fileUrl}
			<div class="clip clip--shown">
				<Blurred blur={style.blur} {fit} stay>
					{#if isVideoFile(settings.file)}
						<!-- svelte-ignore a11y_media_has_caption, a11y_autoplay -->
						<video bind:this={fileVideo} class="w-full h-full" style:object-fit={fit} src={fileUrl} autoplay={!preview} loop playsinline disablepictureinpicture></video>
					{:else}
						{@render picture(fileUrl)}
					{/if}
				</Blurred>
			</div>
		{/if}
	{:else if isImage && reel?.clips[0]}
		<div class="clip clip--shown">
			<Blurred blur={style.blur} {fit} stay>{@render picture(srcOf(reel.clips[0]))}</Blurred>
		</div>
	{:else if !preview && reel?.clips.length}
		{#each Array.from({ length: SLOTS }, (_, i) => i) as i (i)}
			<div class="clip" class:clip--shown={shown === i} class:clip--under={under === i}>
				<Blurred blur={style.blur} {fit} stay>
					<!-- svelte-ignore a11y_media_has_caption -->
					<video bind:this={videos[i]} class="w-full h-full" style:object-fit={fit} preload="auto" playsinline disablepictureinpicture></video>
				</Blurred>
			</div>
		{/each}
	{/if}
</div>

<style>
	.clip { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; }
	.clip--shown { opacity: 1; z-index: 1; }
	.clip--under { opacity: 1; }
</style>
