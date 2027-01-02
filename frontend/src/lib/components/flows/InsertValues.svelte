<script lang="ts">
	// "Insert" on a card: the values of each card that leads here, the nearest first, then what is always there.
	import { Search } from 'lucide-svelte';
	import type { valuesByCard } from '$lib/utils/flowEngine';
	import { fromClass, treeKey, valueTree, type KeyNames } from './keyText';
	import StateTree from './StateTree.svelte';

	interface Props {
		groups: ReturnType<typeof valuesByCard>;
		names: KeyNames;
		/** The values this card has in it already. */
		used: string[];
		/** A whole structure makes sense here. */
		whole: boolean;
		onpick: (key: string) => void;
		/** "Insert a value", with one group of it open. */
		onsearch: (group?: string) => void;
		onsecret?: () => void;
	}

	let { groups, names, used, whole, onpick, onsearch, onsecret }: Props = $props();

	const FEW = 3, ROWS = 30;
	const ALWAYS: [string, string][] = [['Player 1', 'Player 1'], ['Player 2', 'Player 2'], ['Set', 'Set'], ['Time', 'Date and time']];
	let open: Record<string, boolean | undefined> = $state({});
	let shown = $derived(groups.map(({ card, keys }, i) => {
		const all = keys.filter((key) => !/^(players|rules)\./.test(key)); // those of every player are in the window
		const tree = treeKey(card), from = names.from?.(all[0])?.find((f) => f.card === card.id);
		// With more than two cards only the nearest is open.
		const few = i === 0 || groups.length < 3 ? FEW : 0;
		const isOpen = open[card.id] ?? (tree ? few > 0 && all.length <= ROWS : all.length <= FEW);
		return {
			id: card.id, from, tree: tree && valueTree(all, tree, names), isOpen, count: all.length,
			title: all[0]?.startsWith('item.') ? 'Each item in the list' : from?.text ?? '',
			keys: isOpen ? all : [...all.filter((key) => used.includes(key)), ...all.filter((key) => !used.includes(key))].slice(0, few),
			hasMore: all.length > (tree ? 0 : FEW),
		};
	}));
</script>

{#snippet chip(key: string)}<button class="choice" class:used={used.includes(key)} data-value={key} onclick={() => onpick(key)}>{names.label(key)}</button>{/snippet}

<div class="insert">
	<p class="heading">Insert</p>
	{#each shown as group (group.id)}
		<section>
			<div class="top">
				{#if group.from}<span class="from {fromClass(group.from)}"></span>{/if}
				<b>{group.title}</b>
				{#if group.hasMore}<button class="btn-quiet more" aria-expanded={group.isOpen} onclick={() => (open[group.id] = !group.isOpen)}>{group.isOpen ? 'Show less' : group.keys.length && !group.tree ? `Show all ${group.count}` : `Show ${group.count}`}</button>{/if}
			</div>
			{#if group.tree}
				{#if group.isOpen}<div class="tree"><StateTree {...group.tree} unfolded={group.count <= ROWS} {whole} {onpick} /></div>{/if}
			{:else if group.keys.length}
				<div class="choices">{#each group.keys as key (key)}{@render chip(key)}{/each}</div>
			{/if}
		</section>
	{/each}
	<section>
		<div class="top">
			<span class="from from-always"></span><b>Always available</b>
			<button class="btn-quiet more" onclick={() => onsearch()}>Show all</button>
		</div>
		<div class="choices">
			{#each ALWAYS as [label, group] (group)}<button class="choice" onclick={() => onsearch(group)}>{label}</button>{/each}
			{#if onsecret}<button class="choice" onclick={onsecret}>Secret…</button>{/if}
		</div>
	</section>
	<button class="btn btn-main search" onclick={() => onsearch()}><Search size={16} /> Search all values</button>
</div>

<style>
	.insert { display: flex; flex-direction: column; }
	.heading { margin: 0.25rem 0 0; color: var(--muted-color); font-size: 0.8125rem; }
	section { display: flex; flex-direction: column; gap: 0.5rem; padding: 0.625rem 0; border-top: 1px solid var(--line-color); }
	.top { display: flex; align-items: center; gap: 0.5rem; }
	.top b { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	.more { text-decoration: underline; text-underline-offset: 0.2em; }
	.choice { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
	.used { background-color: var(--tint-color); }
	.tree { max-height: 20rem; overflow-y: auto; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	.search { display: flex; align-items: center; justify-content: center; gap: 0.5rem; width: 100%; }
</style>
