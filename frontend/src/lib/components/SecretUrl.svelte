<script lang="ts">
	// Tailscale (*.ts.net) and ngrok links reach this machine from the internet — never shown until the host clicks (Copy still works).
	interface Props {
		value: string;
		/** Hidden whatever address it is: a part of it is secret. */
		always?: boolean;
		/** What stands there instead. */
		hidden?: string;
		class?: string;
	}

	let { value, always = false, hidden = 'Hidden, click to show', class: _class = '' }: Props = $props();

	let shown = $state(false);
	let secret = $derived(always || /\.ts\.net\b|ngrok(-free)?\.(app|io|dev)\b/i.test(value ?? ""));
</script>

{#if secret}
	<!-- data-secret: painted over in pictures an AI takes of Froggi's window (services/mcp/windowPicture.ts) -->
	<button type="button" class="link {_class}" data-secret={shown || undefined} aria-label={shown ? undefined : 'Hidden, click to show'} onclick={(e) => { e.stopPropagation(); shown = !shown; }}>{shown ? value : hidden}</button>
{:else}
	<span class={_class} data-secret>{value}</span>
{/if}

<style>
	.link { text-align: start; text-decoration: underline; }
	.link:hover { color: var(--secondary-color); }
</style>
