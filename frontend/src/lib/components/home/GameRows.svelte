<script lang="ts">
	import { Play } from 'lucide-svelte';
	import { characterNameByExternalId, stageNameByExternalId } from '$lib/models/constants/ids';
	import type { RecentGame } from '$lib/models/types/history';

	/** Games in a list. A click plays one with the drawn characters (routes/live). */
	let { games }: { games: RecentGame[] } = $props();

	const MODE_LABEL: Record<string, string> = { ranked: 'Ranked', unranked: 'Unranked', direct: 'Direct', teams: 'Doubles', local: 'Local' };
	const stageName = (id: number | null | undefined) => id == null ? '' : (stageNameByExternalId[id] ?? `Stage ${id}`);
	const charName = (id: number | null | undefined) => id == null ? '?' : (characterNameByExternalId[id] ?? `Char ${id}`);
	function timeAgo(ts: string): string {
		const m = Math.floor((Date.now() - new Date(ts).getTime()) / 60000);
		if (m < 1) return 'just now';
		if (m < 60) return `${m} min ago`;
		const h = Math.floor(m / 60);
		return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`;
	}</script>

{#each games as { path, at, mine, theirs, opponent, result, mode, stage, score }}
	<svelte:element this={path ? 'a' : 'div'} class="row" href={path ? `/live?game=${encodeURIComponent(path)}` : undefined} title={path ? 'Watch this game' : undefined}>
		<span class="result"><span class="dot" class:dot-ok={result === 'Won'} class:dot-danger={result === 'Lost'}></span> {result}</span>
		{#if mine != null}<img src="/image/characters/css/{mine}.png" alt={charName(mine)} title={charName(mine)} />{/if}
		{#if theirs != null}<span class="note">vs</span><img src="/image/characters/css/{theirs}.png" alt={charName(theirs)} title={charName(theirs)} />{/if}
		<span class="grow"><b>{opponent || 'Unknown'}</b><span class="note">{stageName(stage)}</span></span>
		{#if mode}<span class="tag">{MODE_LABEL[mode] ?? mode}</span>{/if}
		<span class="when">{#if score}<b>{score[0]}-{score[1]}</b>{/if}<span class="note">{timeAgo(at)}</span></span>
		{#if path}<Play size={16} />{/if}
	</svelte:element>
{/each}

<style>
	.row { min-height: 0; padding-block: 0.375rem; }
	img { width: 1.5rem; height: 1.5rem; object-fit: contain; }
	.result { display: flex; align-items: center; gap: 0.5rem; width: 3.5rem; }
	.when { min-width: 5rem; text-align: right; }
	.grow { overflow-wrap: anywhere; }
	@media (max-width: 480px) { /* the names get what is left on a phone */
		.row { gap: 0.375rem; }
		.result { gap: 0.25rem; width: 2.5rem; }
		.when { min-width: 0; }
	}</style>
