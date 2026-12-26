<script lang="ts">
	import { tick } from 'svelte';
	import { searchPart } from '$lib/utils/searchPart';
	import { watch } from '$lib/utils/watch.svelte';

	/**
	 * Groups left, what is in the chosen group right. The editor's three pickers: elements, conditions, triggers.
	 * A search goes through all groups, the best hits first. The slot draws one group: `let:shown`.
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

	// Every option writes its own label, so the search reads them where they stand. Its results have three parts, the best first, each through all groups.
	async function search(query: string, _groups: string[]) {
		await tick();
		const seen = new Set<string>();
		for (const section of options?.querySelectorAll('section') ?? []) {
			let heading: HTMLElement | undefined; // the one an option stands under
			section.hidden = true;
			for (const line of section.querySelectorAll<HTMLElement>('.heading, .option')) {
				line.hidden = true;
				if (line.matches('.heading')) { heading = line; continue; }
				const { value = '' } = line.dataset, names = [section.dataset.group ?? '', heading?.textContent ?? '', line.querySelector('b')?.textContent ?? ''];
				// Some stand in two groups: once is enough.
				if (seen.has(value) || searchPart(query, names, line.textContent ?? '') !== Number(section.dataset.part)) continue;
				if (value) seen.add(value);
				for (const shown of [section, heading, line]) if (shown) shown.hidden = false;
			}
		}
		found = !!options?.querySelector('section:not([hidden])');
	}
	const pickFirst = () => query && options.querySelector<HTMLElement>('section:not([hidden]) .option:not([hidden])')?.click();
	const focus = (field: HTMLInputElement) => field.focus();
	watch(() => [options, query, groups] as const, ([list, ...now]) => { if (list) search(...now); });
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
			{#each query ? [0, 1, 2] : [0] as part (part)}
				{#each query ? groups : [group] as name (name)}
					<section data-group={name} data-part={part}>
						{#if query}<p class="note">{name}</p>{/if}
						{@render children?.({ shown: name, })}
					</section>
				{/each}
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
	nav button[aria-pressed='true'] { background-color: var(--secondary-color); color: var(--primary-color); font-weight: 600; }
	.options { overflow-y: auto; padding: 0.75rem; border-top: 1px solid var(--line-color); }
	section { display: flex; flex-direction: column; gap: 0.5rem; }
	section:not([hidden]) ~ section { margin-top: 1rem; }
	.options :global([hidden]) { display: none; }
	@media (max-width: 40rem) {
		.picker { grid-template: auto 9rem minmax(0, 1fr) / 1fr; }
		nav { border-width: 1px 0 0; }
	}
</style>
