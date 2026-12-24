<script lang="ts">
	// Tailscale (*.ts.net) and ngrok links reach this machine from the internet — never shown until the host clicks (Copy still works).
	export let value: string;
	/** Hidden whatever address it is: a part of it is secret. */
	export let always = false;
	let shown = false;
	$: secret = always || /\.ts\.net\b|ngrok(-free)?\.(app|io|dev)\b/i.test(value ?? "");
</script>

{#if secret}
	<!-- data-secret: painted over in pictures an AI takes of Froggi's window (services/mcp/windowPicture.ts) -->
	<button type="button" class="link {$$props.class ?? ''}" data-secret={shown || undefined} on:click|stopPropagation={() => (shown = !shown)}>{shown ? value : 'Hidden, click to show'}</button>
{:else}
	<span class={$$props.class ?? ''} data-secret>{value}</span>
{/if}

<style>
	.link { text-align: start; text-decoration: underline; }
	.link:hover { color: var(--secondary-color); }
</style>
