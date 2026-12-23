<script lang="ts">
	import { ChevronRight } from 'lucide-svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { sampleObject, type SchemaRow } from '$lib/utils/flowKeys';

	// A card's output schema: what fires it (When cards), then every key it hands on — type, meaning,
	// example — and the same as a sample object. Extra sections: related state (e.g. {{state.strike}}).
	export let open: boolean;
	export let title: string;
	export let firesWhen: string | undefined = undefined;
	export let sections: { title: string; rows: SchemaRow[]; strip?: string }[] = [];

	const show = (v: unknown) => (v === null || v === undefined || v === '' ? 'empty' : typeof v === 'string' ? `"${v}"` : String(v));
	const copy = async (key: string) => {
		await navigator.clipboard.writeText(`{{${key}}}`);
		notifications.success(`Copied {{${key}}}`, 1200);
	};
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(90vw, 44rem)">
		<p class="dialog-title">{title}</p>
		{#if firesWhen}<p><span class="note">Fires when</span> {firesWhen}</p>{/if}
		<div class="list">
			{#each sections as section (section.title)}
				<p class="heading">{section.title}</p>
				{#if !section.rows.length}
					<p class="note">Nothing</p>
				{:else}
					<table>
						<thead><tr><th>Key</th><th>Type</th><th>Meaning</th><th>Example</th></tr></thead>
						<tbody>
							{#each section.rows as row (row.key)}
								<tr>
									<td><button class="key" title="Copy {'{{'}{row.key}{'}}'}" on:click={() => copy(row.key)}>{row.key}</button></td>
									<td class="type">{row.type}</td>
									<td>{row.meaning}</td>
									<td class="example">{show(row.example)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
					<details>
						<summary class="fold"><ChevronRight size={14} />Example</summary>
						<pre>{JSON.stringify(sampleObject(section.rows, section.strip), null, 2)}</pre>
					</details>
				{/if}
			{/each}
		</div>
		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>Close</button>
		</div>
	</div>
</Modal>

<style>
	.list { max-height: 65vh; overflow: auto; }
	table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
	th { text-align: left; font-weight: 600; color: var(--muted-color); padding: 0.2rem 0.4rem; }
	td { vertical-align: top; padding: 0.25rem 0.4rem; border-top: 1px solid var(--line-color); }
	.key { font-family: monospace; font-size: 0.75rem; text-align: left; }
	.key:hover { text-decoration: underline; }
	.type { color: var(--muted-color); white-space: nowrap; }
	.example { font-family: monospace; font-size: 0.75rem; color: var(--muted-color); max-width: 12rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	details { margin-top: 0.4rem; font-size: 0.75rem; }
	pre { margin-top: 0.4rem; padding: 0.5rem; border-radius: 0.25rem; background: var(--tint-color); overflow-x: auto; }
</style>
