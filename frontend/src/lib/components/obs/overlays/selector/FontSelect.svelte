<script lang="ts">
	import FileUpload from '$lib/components/input/FileUpload.svelte';
	import type { Font } from '$lib/models/types/overlay';

	interface Props {
		font: Font;
		/** What an own font is called: the scene, or the element's id. */
		fontId: string;
		/** What "default" means here. */
		standard?: string;
	}

	let { font = $bindable(), fontId, standard = "The scene's font" }: Props = $props();

	const FONTS = ['Melee', 'Ultimate', 'A-OTF Folk Pro M', 'Roboto', 'Roboto Bold Italic', 'Wix'];
</script>

<label class="prop">
	<span>Font</span>
	<select class="field" bind:value={font.family}>
		<option value="default">{standard}</option>
		{#each FONTS as name (name)}<option value={name}>{name}</option>{/each}
		<option value="sans-serif">Sans serif</option>
		<option value={fontId}>Your own</option>
	</select>
</label>
{#if font.family === fontId}
	<FileUpload
		directory="font"
		fileName={fontId}
		label={font.src ? 'Another file' : 'Font file'}
		acceptedExtensions={['woff2', 'woff', 'otf', 'ttf']}
		onchange={(name) => (font.src = name)}
	/>
{/if}
