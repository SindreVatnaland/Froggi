<script lang="ts">
	import { findSettingsPlayer } from '$lib/utils/gamePredicates';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { Character } from '$lib/models/enum';
	import type { PlayerType } from '../../../../models/types/slippiTypes';
	import { gameSettings } from '$lib/utils/store.svelte';
	import { isLighterTeammate } from '$lib/utils/teams';
	import CharacterPicture from './CharacterPicture.svelte';

	/** Who somebody played in one of the set's games. */
	interface Props {
		dataItem: GridContentItem;
		player: PlayerType | undefined;
		defaultPreview?: boolean;
		defaultPreviewId: Character;
		style: GridContentItemStyle;
	}

	let { dataItem, player, defaultPreview = false, defaultPreviewId, style }: Props = $props();

	// Costume unknown (e.g. right after a restart, no game settings yet): the default one, never a broken image.
	let skinId = $derived(defaultPreview ? 0 : player?.characterColor ?? findSettingsPlayer($gameSettings?.players, player?.playerIndex ?? 0)?.characterColor ?? 0);
	// Two teammates on the same character: the higher port is drawn lighter (not when recoloured).
	let lighter = $derived(!defaultPreview && !dataItem?.data.colorOverlay?.enabled && isLighterTeammate($gameSettings?.players ?? [], player ?? undefined));
</script>

<CharacterPicture {dataItem} {style} characterId={defaultPreview ? defaultPreviewId : player?.characterId} {skinId} {lighter} />
