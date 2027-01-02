<script lang="ts">
	// What the AI thinks while it works, quieter than what it says: three lines, a click shows the rest. In the window's chat and on a phone.
	let { text }: { text: string } = $props();
	let open = $state(false);
	let words = $derived(text.replace(/\*\*|^#+ /gm, '').replace(/\n{2,}/g, '\n').trim());
</script>

<button class="note" class:open aria-expanded={open} onclick={() => (open = !open)}>{words}</button>

<style>
	button { display: -webkit-box; overflow: hidden; width: 100%; margin: 0.35rem 0; text-align: left; white-space: pre-wrap; overflow-wrap: anywhere; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; }
	.open { display: block; }
</style>
