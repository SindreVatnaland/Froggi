<script lang="ts">
	import { encode } from 'uqr';

	/** A QR code. Black on white in every look: phones read nothing else reliably. */
	interface Props {
		value: string;
		/** White around it, in squares of the code. */
		border?: number;
	}

	let { value, border = 2 }: Props = $props();

	let code = $derived(encode(value, { border }));
	let squares = $derived(code.data.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : '')).join('')).join(''));
</script>

<svg viewBox="0 0 {code.size} {code.size}" shape-rendering="crispEdges" role="img" aria-label={value}>
	<rect width="100%" height="100%" fill="#fff" /><path d={squares} />
</svg>
