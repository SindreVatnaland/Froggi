<script lang="ts">
	import { chooseLink, publicLink } from '$lib/utils/publicLink';
	// Under "From anywhere", only when Tailscale and ngrok are both on.
</script>

{#if $publicLink.both}
	<div class="choices">
		<button class="choice" aria-pressed={$publicLink.kind === 'permanent'} onclick={() => chooseLink('permanent')}>Permanent</button>
		<button class="choice" aria-pressed={$publicLink.kind === 'temporary'} onclick={() => chooseLink('temporary')}>Temporary</button>
	</div>
{/if}
