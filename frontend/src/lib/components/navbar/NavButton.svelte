<script lang="ts">
	interface Props {
		click?: any;
		style?: string;
		disabled?: boolean;
		/** The page you are on. */
		active?: boolean;
		children?: import('svelte').Snippet;
	}

	let {
		click = () => {},
		style = '',
		disabled = false,
		active = false,
		children
	}: Props = $props();
</script>

<button {disabled} class="nav" class:active aria-current={active ? 'page' : undefined} {style} onclick={click}>
	{@render children?.()}
</button>

<style>
	.nav { display: flex; align-items: center; justify-content: center; width: 2.5rem; height: 2.5rem; border-radius: 0.375rem; color: var(--muted-color); }
	.nav:hover:not(:disabled) { background: var(--tint-color); color: var(--secondary-color); }
	.nav.active, .nav.active:hover:not(:disabled) { background: var(--secondary-color); color: var(--primary-color); }
	.nav:disabled { opacity: 0.45; cursor: default; }
</style>
