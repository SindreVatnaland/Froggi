<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { Player } from '$lib/models/types/slippiData';
	import CharacterPicture from './CharacterPicture.svelte';

	/** One of the characters somebody plays the most in ranked. */
	interface Props {
		dataItem: GridContentItem;
		player: Player | undefined;
		preview?: boolean;
		style: GridContentItemStyle;
		characterNumber: number;
		defaultPreviewId: number;
	}

	let { dataItem, player, preview = false, style, characterNumber, defaultPreviewId }: Props = $props();
</script>

<CharacterPicture {dataItem} {style} characterId={preview ? defaultPreviewId : player?.rank?.current?.characters.at(characterNumber)?.characterId} />
