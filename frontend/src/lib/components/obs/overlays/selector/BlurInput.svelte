<script lang="ts">
	import { MAX_BLUR } from '$lib/models/const';

	/** The blur of an element, or of a scene's background picture. */
	interface Props {
		value: number | undefined;
		onchange: (blur: number) => void;
	}

	let { value = 0, onchange }: Props = $props();
</script>

<label class="prop">
	<span>Blur</span>
	<span class="slider"><input type="range" min="0" max={MAX_BLUR} {value} oninput={(e) => onchange(e.currentTarget.valueAsNumber)} /><span class="note">{value} px</span></span>
</label>
