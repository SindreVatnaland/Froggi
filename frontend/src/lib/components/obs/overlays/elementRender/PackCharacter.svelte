<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { CHARACTERS_INTERNAL_EXTERNAL } from '$lib/models/constants/characterData';
	import { Character } from '$lib/models/enum';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import CharacterPicture from '../element/CharacterPicture.svelte';
	import { currentPlayer, gameFrame, gameSettings } from '$lib/utils/store.svelte';
	import { isLighterTeammate, playersForSlot } from '$lib/utils/teams';
	import { getSceneSides } from '$lib/utils/sceneSides.svelte';
	import { isNil } from 'lodash';

	// "Player 1 / Player 2 / Current Player Character": who the player is on in the running or last game.
	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
	}

	let { dataItem, defaultPreview, style }: Props = $props();

	// The samples: everyone plays someone else, and a team's players wear its color (red, blue).
	const TEAMS: Record<string, [Character, skin: number]> = { t1p1: [Character.Fox, 1], t1p2: [Character.Falco, 1], t2p1: [Character.Marth, 0], t2p2: [Character.Sheik, 2] };
	let sample = $derived(TEAMS[dataItem.data.playerSlot ?? ''] ?? [dataItem.elementId === CustomElement.InGamePlayer2Character ? Character.Falco : Character.Fox, 0]);

	const sides = getSceneSides();
	let players = $derived(playersForSlot(sides.players, dataItem.data.playerSlot));
	let player =
		$derived(dataItem.elementId === CustomElement.InGamePlayer1Character
			? players.at(0)
			: dataItem.elementId === CustomElement.InGamePlayer2Character
				? players.at(1)
				: $currentPlayer);
	// Two teammates on the same character: the higher port is drawn lighter (not when recoloured).
	let lighter = $derived(!defaultPreview && !dataItem.data.colorOverlay?.enabled && isLighterTeammate($gameSettings?.players ?? [], player));

	// Live frame first (follows Sheik/Zelda transforms), else the character from game start.
	let postFrame = $derived($gameFrame?.players?.[player?.playerIndex ?? 0]?.post);
	let liveCharacterId = $derived(isNil(postFrame?.internalCharacterId) ? undefined : CHARACTERS_INTERNAL_EXTERNAL[postFrame.internalCharacterId]);
	let characterId = $derived(defaultPreview ? sample[0] : liveCharacterId ?? player?.characterId);
	let skinId = $derived(defaultPreview ? sample[1] : player?.characterColor ?? 0);
</script>

<CharacterPicture {dataItem} {style} {characterId} {skinId} {lighter} />
