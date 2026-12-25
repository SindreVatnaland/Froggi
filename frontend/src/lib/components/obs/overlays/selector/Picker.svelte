<script lang="ts">
	import { tick } from 'svelte';
	import { watch } from '$lib/utils/watch.svelte';

	/**
	 * Groups left, what is in the chosen group right. The editor's three pickers: elements, conditions, triggers.
	 * A search goes through all groups. The slot draws one group: `let:shown`.
	 */
	interface Props {
		groups: string[];
		group: string;
		children?: import('svelte').Snippet<[any]>;
	}

	let { groups, group = $bindable(), children }: Props = $props();

	let query = $state('');
	let options: HTMLElement = $state()!;
	let found = $state(true);

	// Every option writes its own label, so the search reads them where they stand.
	async function search(words: string[], _groups: string[]) {
		await tick();
		const all = Array.from(options?.querySelectorAll<HTMLElement>('.option') ?? []);
		const headings = Array.from(options?.querySelectorAll<HTMLElement>('.heading') ?? []);
		// The heading an option stands under.
		const headingOf = (option: HTMLElement) => headings.filter((h) => h.closest('section') === option.closest('section') && h.compareDocumentPosition(option) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1);
		const has = (option: HTMLElement, part: HTMLElement | null) => {
			const text = `${option.closest('section')?.dataset.group} ${headingOf(option)?.textContent ?? ''} ${part?.textContent}`.toLowerCase();
			return words.every((word) => text.includes(word));
		};
		// In the names first; in the descriptions only when no name has it.
		let hits = all.filter((option) => has(option, option.querySelector('b')));
		if (!hits.length) hits = all.filter((option) => has(option, option));
		// Some stand in two groups: once is enough.
		hits = hits.filter((option, i) => !option.dataset.value || hits.findIndex((o) => o.dataset.value === option.dataset.value) === i);
		found = !!hits.length;
		all.forEach((option) => (option.hidden = !hits.includes(option)));
		headings.forEach((heading) => (heading.hidden = !hits.some((option) => headingOf(option) === heading)));
		options?.querySelectorAll('section').forEach((section) => (section.hidden = !section.querySelector('.option:not([hidden])')));
	}
	const pickFirst = () => query && options.querySelector<HTMLElement>('section:not([hidden]) .option:not([hidden])')?.click();
	const focus = (field: HTMLInputElement) => field.focus();
	let words = $derived(query.toLowerCase().split(/\s+/).filter(Boolean));
	watch(() => [options, words, groups] as const, ([list, ...now]) => { if (list) search(...now); });
</script>

<div class="picker">
	<input class="field" type="search" placeholder="Search" aria-label="Search" bind:value={query} use:focus onkeydown={(e) => e.key === 'Enter' && pickFirst()} />
	<nav>
		{#each groups as name (name)}
			<button aria-pressed={!query && group === name} onclick={() => ((group = name), (query = ''))}>{name}</button>
		{/each}
	</nav>
	{#key query ? '' : group}
		<div class="options" bind:this={options}>
			{#each query ? groups : [group] as name (name)}
				<section data-group={name}>
					{#if query}<p class="note">{name}</p>{/if}
					{@render children?.({ shown: name, })}
				</section>
			{/each}
			{#if query && !found}<p class="note">Nothing found</p>{/if}
		</div>
	{/key}
</div>

<style>
	.picker { display: grid; flex: 1; grid-template: auto minmax(0, 1fr) / 12.5rem minmax(0, 1fr); min-height: 0; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	.picker > input { grid-column: 1 / -1; width: auto; margin: 0.5rem; }
	input::-webkit-search-cancel-button { display: none; }
	nav { overflow-y: auto; border: 1px solid var(--line-color); border-width: 1px 1px 0 0; }
	nav button { display: block; overflow: hidden; width: 100%; padding: 0.3125rem 0.75rem; font-size: 0.8125rem; text-align: left; text-overflow: ellipsis; white-space: nowrap; }
	nav button:hover { background-color: var(--tint-color); }
	nav [aria-pressed='true'] { background-color: var(--secondary-color); color: var(--primary-color); font-weight: 600; }
	.options { overflow-y: auto; padding: 0.75rem; border-top: 1px solid var(--line-color); }
	section { display: flex; flex-direction: column; gap: 0.5rem; }
	section:not([hidden]) ~ section { margin-top: 1rem; }
	.options :global([hidden]) { display: none; }
	@media (max-width: 40rem) {
		.picker { grid-template: auto 9rem minmax(0, 1fr) / 1fr; }
		nav { border-width: 1px 0 0; }
	}
</style>
