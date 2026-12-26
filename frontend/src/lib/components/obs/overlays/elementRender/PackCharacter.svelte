<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { CHARACTERS, CHARACTERS_INTERNAL_EXTERNAL } from '$lib/models/constants/characterData';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { resolvePack } from '$lib/models/types/assetPack';
	import PackImage from '$lib/components/PackImage.svelte';
	import { assetPacks, currentPlayer, gameFrame, gameSettings, isElectron, urls } from '$lib/utils/store.svelte';
	import { isLighterTeammate, playersForSlot } from '$lib/utils/teams';
	import { getSceneSides } from '$lib/utils/sceneSides.svelte';
	import { isNil } from 'lodash';

	// "Player 1 / Player 2 / Current Player Character": the player's character + skin from an asset
	// pack (data.assetPack; default = built-in stock icons). Pack lookup: skin → skin 0 → built-in.
	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
	}

	let { dataItem, defaultPreview, style }: Props = $props();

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
	let characterId = $derived(defaultPreview ? Number(CHARACTERS['fox']) : liveCharacterId ?? player?.characterId);
	let skinId = $derived(defaultPreview ? 0 : player?.characterColor ?? 0);

	let resourceBase = $derived(($isElectron ? $urls?.localResource : $urls?.externalResource) ?? '');
	let picture = $derived(isNil(characterId) ? undefined : resolvePack($assetPacks, dataItem.data.assetPack, characterId, skinId, resourceBase));
</script>

{#if picture}
	<div
		class={`w-full h-full flex ${style.classValue}`}
		style={`${style.cssValue}; ${dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''}; `}
	>
		<PackImage
			{...picture}
			fit={dataItem?.data.image.objectFit ?? 'contain'}
			tint={dataItem?.data.colorOverlay}
			blur={style.blur}
			style={`${lighter ? 'filter: brightness(1.35) saturate(0.85);' : ''} ${dataItem?.data.advancedStyling ? dataItem?.data.css.customImage ?? '' : ''}`}
		/>
	</div>
{/if}
