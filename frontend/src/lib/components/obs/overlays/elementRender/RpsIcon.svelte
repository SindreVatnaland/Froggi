<script lang="ts">
	import { page } from '$lib/utils/pageStore';
	import { onDestroy } from 'svelte';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { StrikeState } from '$lib/models/types/stageStriking';
	import { isElectron, urls } from '$lib/utils/store.svelte';
	import RpsHand from '$lib/components/rps/RpsHand.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// A player's rock / paper / scissors pick as an icon. Never shown before both have picked (the
	// opponent could see it) — until then a ✓ says the player is ready. On the reveal the icon shuffles
	// for ~1.5 s (a new hand every 100 ms) and lands on the real pick. Already revealed on mount: no shuffle. After a draw the
	// next round can come straight behind it (strikeShown): it shuffles again.
	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		strikeState: StrikeState | undefined;
		player: 1 | 2;
		overlayId?: string | undefined;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		strikeState,
		player,
		overlayId = $page.params.overlay
	}: Props = $props();

	type Hand = 'rock' | 'paper' | 'scissors';
	const HANDS: Hand[] = ['rock', 'paper', 'scissors'];
	const SHUFFLE_MS = 1500;
	const FLICK_MS = 100;

	let shown: Hand | null = $state(null);
	/** What the element settles on — element triggers see this, not every flick of the shuffle. */
	let landed: Hand | null = $state(null);
	let timer: ReturnType<typeof setInterval> | undefined;
	let prevRound: string | undefined;

	/** Lands on what this player has by then: the host can swap the sides meanwhile, or take the step back. */
	function shuffle() {
		clearInterval(timer);
		const started = Date.now();
		landed = null;
		shown = HANDS[(HANDS.indexOf(pick as Hand) + 1) % 3];
		timer = setInterval(() => {
			if (Date.now() - started >= SHUFFLE_MS) {
				clearInterval(timer);
				timer = undefined;
				shown = landed = round ? (pick ?? null) : null;
				return;
			}
			const others = HANDS.filter((h) => h !== shown);
			shown = others[Math.floor(Math.random() * others.length)];
		}, FLICK_MS);
	}

	function update(now: string, hand: Hand | null) {
		if (prevRound !== undefined && now && now !== prevRound && hand) shuffle();
		else if (!timer) shown = landed = now ? hand : null;
		prevRound = now;
	}
	onDestroy(() => clearInterval(timer));

	let pick = $derived((player === 1 ? strikeState?.rps?.p1 : strikeState?.rps?.p2) as Hand | null | undefined);
	let revealed = $derived(!!(strikeState?.rps?.p1 && strikeState?.rps?.p2) || (!!strikeState?.phase && strikeState.phase !== 'rps'));
	/** What the two had (the same when they swap sides), and after how many draws. Empty until both have picked. */
	let round = $derived(revealed ? [...[strikeState?.rps?.p1, strikeState?.rps?.p2].sort(), strikeState?.rps?.draws?.length].join() : '');
	let base = $derived(($isElectron ? $urls?.localResource : $urls?.externalResource) ?? '');
	let custom: Partial<Record<Hand, string>> = $derived(dataItem?.data?.rpsIcons ?? {});
	let hand: Hand | null = $derived(defaultPreview ? (player === 1 ? 'rock' : 'paper') : shown);
	let customSrc = $derived(hand && custom[hand] ? `${base}/public/custom/${overlayId}/image/${encodeURI(custom[hand] ?? '')}` : null);

	watch(() => [round, pick ?? null] as const, (now) => update(...now));
</script>

<div class={`w-full h-full flex items-center justify-center ${style.classValue}`} style={style.cssValue} data-trigger-value={landed ?? (pick ? 'ready' : '')}>
	{#if hand}
		{#if customSrc}
			<img class="w-full h-full" style={`object-fit: ${dataItem?.data.image?.objectFit ?? 'contain'};`} src={customSrc} alt={hand} />
		{:else}
			<RpsHand {hand} variant={dataItem?.data?.rpsIconStyle ?? 'outline'} />
		{/if}
	{:else if pick}
		<svg class="ready" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="ready"><path d="M4 12.5l5 5L20 6.5" /></svg>
	{/if}
</div>

<style>
	.ready { width: 45%; height: 45%; opacity: 0.85; }
</style>
