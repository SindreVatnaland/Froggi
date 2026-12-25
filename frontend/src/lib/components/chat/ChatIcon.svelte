<script lang="ts">
	/** The chat bubble with the star that says it is an AI. */
	interface Props {
		size?: number;
		/** The chat is open. */
		active?: boolean;
	}

	let { size = 22, active = false }: Props = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
	<path
		d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"
		fill={active ? 'currentColor' : 'none'}
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	/>
	<path d="M12 6.3Q12.7 11.3 17.7 12Q12.7 12.7 12 17.7Q11.3 12.7 6.3 12Q11.3 11.3 12 6.3Z" fill={active ? 'var(--primary-color)' : 'currentColor'} />
</svg>
