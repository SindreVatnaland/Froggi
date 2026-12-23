<script lang="ts">
	import { page } from '$app/stores';
	import FileUpload from '$lib/components/input/FileUpload.svelte';
	import type { Font } from '$lib/models/types/overlay';
	import { isElectron, urls } from '$lib/utils/store.svelte';
	import { isNil } from 'lodash';
	import { addFont } from '../CustomFontHandler.svelte';

	export let font: Font;
	/** Your own font is registered under this name: the scene's, or the element's id. */
	export let fontId: string;
	/** What "default" means here. */
	export let standard = "The scene's font";

	const FONTS = ['Melee', 'Ultimate', 'A-OTF Folk Pro M', 'Roboto', 'Roboto Bold Italic', 'Wix'];

	$: overlayId = $page.params.overlay;
	$: url = $isElectron ? $urls?.localResource : $urls?.externalResource;
	$: if (!isNil(font.src)) addFont(`${url}/public/custom/${overlayId}/font/${font.src}`, fontId);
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
		on:change={(event) => (font.src = event.detail)}
	/>
{/if}
