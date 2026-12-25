<script lang="ts">
	interface Props {
		label: string;
		value: string | undefined;
	}

	let { label, value = $bindable() }: Props = $props();
</script>

<label class="block">
	<span class="note">{label}</span>
	<textarea class="field w-full" rows="3" spellcheck="false" bind:value></textarea>
</label>

<style>
	textarea { font-family: ui-monospace, 'Cascadia Code', monospace; font-size: 0.75rem; }
</style>
