<script lang="ts">
	import { copyText } from '$lib/utils/copyText';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { inShort, type SchemaRow } from '$lib/utils/flowKeys';
	import { showValue } from '$lib/utils/flowLabels';

	// "What it hands on": what fires the card (When cards), then every value the cards after it can use.
	interface Props {
		open: boolean;
		/** The card's text as HTML (keyHtml). */
		title: string;
		firesWhen?: string | undefined;
		rows?: SchemaRow[];
	}

	let {
		open = $bindable(),
		title,
		firesWhen = undefined,
		rows = []
	}: Props = $props();

	const copy = async (row: SchemaRow) => {
		await copyText(`{{${row.key}}}`);
		notifications.success(`Copied ${row.label}`, 1200);
	};
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="width: min(90vw, 34rem)">
		<p class="dialog-title">{@html title}</p>
		{#if firesWhen}<p><span class="note">Fires when</span> {firesWhen}</p>{/if}
		{#if rows.length}<div class="list">
			<p class="heading">The next cards can use</p>
			<!-- A list item by its position in [ ] is for formulas: the AI knows those. -->
			<table>
				<tbody>
					{#each rows.filter((row) => !row.key.includes('[')) as row (row.key)}
						<tr>
							<td><button class="value" title="Copy" onclick={() => copy(row)}>{row.label}</button></td>
							<td class="about">{inShort(row.meaning)}</td>
							<td class="example">{row.example === null || row.example === undefined ? '' : showValue(row.example)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>{/if}
		<div class="dialog-actions">
			<button class="btn" onclick={() => (open = false)}>Close</button>
		</div>
	</div>
</Modal>

<style>
	.list { max-height: 65vh; overflow: auto; }
	table { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
	td { padding: 0.3rem 0.4rem; vertical-align: baseline; }
	tr + tr { border-top: 1px solid var(--line-color); }
	.value { white-space: nowrap; }
	.about { width: 100%; color: var(--muted-color); }
	.example { max-width: 8rem; overflow: hidden; color: var(--muted-color); text-align: right; text-overflow: ellipsis; white-space: nowrap; }
	/* A phone: the meaning under the name. */
	@media (max-width: 34rem) {
		tr { display: grid; grid-template-columns: 1fr auto; }
		.value { white-space: normal; }
		.about { order: 1; grid-column: 1 / -1; width: auto; padding-top: 0; }
	}
</style>
