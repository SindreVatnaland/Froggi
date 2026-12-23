<script lang="ts">
	export let label: string;
	export let value: string | undefined;
</script>

<label class="block">
	<span class="note">{label}</span>
	<textarea class="field w-full" rows="3" spellcheck="false" bind:value />
</label>

<style>
	textarea { font-family: ui-monospace, 'Cascadia Code', monospace; font-size: 0.75rem; }
</style>
