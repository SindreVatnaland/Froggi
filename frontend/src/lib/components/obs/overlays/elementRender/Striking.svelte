<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { StrikeState } from '$lib/models/types/stageStriking';
	import { CustomElement } from '$lib/models/constants/customElement';
	import { STAGE_DATA } from '$lib/models/constants/stageData';
	import { colorOverlay } from '$lib/utils/colorOverlay';
	import RpsIcon from './RpsIcon.svelte';
	import TextElement from '../element/TextElement.svelte';
	import { resolvePack } from '$lib/models/types/assetPack';
	import PackImage from '$lib/components/PackImage.svelte';
	import Blurred from '$lib/components/Blurred.svelte';
	import { assetPacks, isElectron, strikeSeconds, urls } from '$lib/utils/store.svelte';
	import { bansLeft, timerText } from '$lib/utils/strikeStageStatus';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		strikeState: StrikeState | undefined;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		strikeState
	}: Props = $props();

	const hideOnError = (e: Event) =>
		((e.currentTarget as HTMLImageElement).style.display = 'none');

	const RPS_LABELS: Record<string, string> = {
		rock: '✊ Rock',
		paper: '✋ Paper',
		scissors: '✌️ Scissors',
	};
	// Never reveal a pick on stream before both players have chosen (the opponent could see it).
	// All of these are `$:`: the set changes while the overlay is open, and a plain function wouldn't be asked again.
	let rpsText = $derived((choice: string | null | undefined) =>
		!choice ? '' : (strikeState?.rps?.p1 && strikeState?.rps?.p2) || strikeState?.phase !== 'rps' ? RPS_LABELS[choice] : '✓ Ready');

	let id = $derived(dataItem.elementId);
	let imageCss = $derived(dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : '');
	// Character picks come from the element's asset pack (Styling → Character images; default stock icons).
	let resourceBase = $derived(($isElectron ? $urls?.localResource : $urls?.externalResource) ?? '');
	let picture = $derived((charId: number) => resolvePack($assetPacks, dataItem.data.assetPack, charId, 0, resourceBase));

	let p1Rps = $derived(strikeState?.rps?.p1);
	let p2Rps = $derived(strikeState?.rps?.p2);
	let rpsWinner = $derived(strikeState?.rps?.winner);
	let currentStriker = $derived(strikeState?.currentStriker);
	// Set names (the players' tags when Froggi knows them).
	let nameOf = $derived((player: 1 | 2 | null | undefined) =>
		!player ? '' : player === 1 ? strikeState?.p1Name || 'Player 1' : strikeState?.p2Name || 'Player 2');
	let stages = $derived(strikeState?.stages ?? []);
	let finalStageId = $derived(strikeState?.finalStageId ?? undefined);
	let finalStageName = $derived(finalStageId != null ? (STAGE_DATA[finalStageId]?.name ?? '') : '');
	let p1Char = $derived(strikeState?.characters?.p1);
	let p2Char = $derived(strikeState?.characters?.p2);
	let p1PartnerChar = $derived(strikeState?.partnerCharacters?.p1);
	let p2PartnerChar = $derived(strikeState?.partnerCharacters?.p2);
	let dsrP1 = $derived(strikeState?.dsrStages?.p1 ?? []);
	let dsrP2 = $derived(strikeState?.dsrStages?.p2 ?? []);

	let strikeOrderText = $derived((() => {
		const order = strikeState?.strikeOrder ?? [];
		if (!order.length) return '';
		return order.map(([p, n]) => `P${p} bans ${n}`).join(' → ');
	})());

	// Slot-indexed helpers (StrikeStageSlot1–9)
	function getSlotIndex(elementId: CustomElement): number {
		return (elementId - CustomElement.StrikeStageSlot1) / 10;
	}

	let slotStageId = $derived((slotIdx: number): number | undefined => stages[slotIdx]);
	let isStruck = $derived((stageId: number | undefined) => stageId != null && (strikeState?.strikes?.includes(stageId) ?? false));
	let isFinalStage = $derived((stageId: number | undefined) => stageId != null && finalStageId === stageId);
	let isDsrBannedByP1 = $derived((stageId: number | undefined) => stageId != null && dsrP1.includes(stageId));
	let isDsrBannedByP2 = $derived((stageId: number | undefined) => stageId != null && dsrP2.includes(stageId));

	// Fixed-stage helpers (StrikeStageFoD/BF/FD/DL/YS/PS)
	const FIXED_STAGE_ID: Partial<Record<CustomElement, number>> = {
		[CustomElement.StrikeStageFoD]: 2,
		[CustomElement.StrikeStageBF]:  31,
		[CustomElement.StrikeStageFD]:  32,
		[CustomElement.StrikeStageDL]:  28,
		[CustomElement.StrikeStageYS]:  8,
		[CustomElement.StrikeStagePS]:  3,
	};

	const FIXED_STAGE_IDS = new Set(Object.values(FIXED_STAGE_ID));

	// Plain stage images: just the picture (styled as an image) — state comes from conditions.
	const PLAIN_STAGE_ID: Partial<Record<CustomElement, number>> = {
		[CustomElement.StrikeStageImageFoD]: 2,
		[CustomElement.StrikeStageImageBF]: 31,
		[CustomElement.StrikeStageImageFD]: 32,
		[CustomElement.StrikeStageImageDL]: 28,
		[CustomElement.StrikeStageImageYS]: 8,
		[CustomElement.StrikeStageImagePS]: 3,
	};

	function isFixedStage(elementId: CustomElement): boolean {
		return elementId in FIXED_STAGE_ID;
	}
</script>

{#if PLAIN_STAGE_ID[id] !== undefined}
	<div class="w-full h-full flex {style.classValue}" style={`${style.cssValue}; ${dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''}`}>
		<Blurred blur={style.blur} fit={imageCss ? undefined : dataItem?.data.image?.objectFit}>
			<img
				use:colorOverlay={dataItem?.data.colorOverlay}
				class="w-full h-full"
				style={`object-fit: ${dataItem?.data.image?.objectFit ?? 'cover'}; ${imageCss}`}
				src="/image/stages/{PLAIN_STAGE_ID[id]}.png"
				alt={STAGE_DATA[PLAIN_STAGE_ID[id] ?? 0]?.name ?? ''}
			/>
		</Blurred>
	</div>
{:else if id === CustomElement.StrikeRpsPlayer1Choice}
	<TextElement {style} {dataItem}>
		{defaultPreview ? RPS_LABELS.rock : rpsText(p1Rps)}
	</TextElement>

{:else if id === CustomElement.StrikeRpsPlayer1Icon || id === CustomElement.StrikeRpsPlayer2Icon}
	<RpsIcon {dataItem} {defaultPreview} {style} {strikeState} player={id === CustomElement.StrikeRpsPlayer1Icon ? 1 : 2} />

{:else if id === CustomElement.StrikeRpsPlayer2Choice}
	<TextElement {style} {dataItem}>
		{defaultPreview ? RPS_LABELS.paper : rpsText(p2Rps)}
	</TextElement>

{:else if id === CustomElement.StrikeRpsWinner}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 'Player 1' : nameOf(rpsWinner)}
	</TextElement>

{:else if id === CustomElement.StrikeCurrentStriker}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 'Player 1' : nameOf(currentStriker)}
	</TextElement>

{:else if id === CustomElement.StrikePlayer1Name || id === CustomElement.StrikePlayer2Name}
	<TextElement {style} {dataItem}>
		{defaultPreview ? (id === CustomElement.StrikePlayer1Name ? 'Player 1' : 'Player 2') : nameOf(id === CustomElement.StrikePlayer1Name ? 1 : 2)}
	</TextElement>

{:else if id === CustomElement.StrikePlayer1Score || id === CustomElement.StrikePlayer2Score}
	<TextElement {style} {dataItem}>
		{defaultPreview ? (id === CustomElement.StrikePlayer1Score ? 2 : 1) : (id === CustomElement.StrikePlayer1Score ? strikeState?.score?.p1 : strikeState?.score?.p2) ?? 0}
	</TextElement>

{:else if id === CustomElement.StrikeFinalStageName}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 'Battlefield' : finalStageName}
	</TextElement>

{:else if id === CustomElement.StrikeRound}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 'Winners Final' : (strikeState?.round ?? '')}
	</TextElement>

{:else if id === CustomElement.StrikeFinalStageImage}
	{@const sid = defaultPreview ? 31 : finalStageId}
	{#if sid != null}
		<div class="strike-stage-img-wrap" style={style.cssValue}>
			<Blurred blur={style.blur} fit={dataItem?.data.image?.objectFit ?? 'contain'}>
				<img
					class="strike-stage-img {style.classValue}"
					style={`object-fit: ${dataItem?.data.image?.objectFit ?? 'contain'}`}
					src="/image/stages/{sid}.png"
					alt={STAGE_DATA[sid]?.name ?? ''}
					onerror={hideOnError}
				/>
			</Blurred>
		</div>
	{/if}

{:else if id === CustomElement.StrikePlayer1Character}
	{@const charId = defaultPreview ? 9 : p1Char}
	{#if charId != null}
		<div class="w-full h-full {style.classValue}" style={style.cssValue}><PackImage {...picture(charId)} fit={dataItem?.data.image?.objectFit ?? 'contain'} blur={style.blur} /></div>
	{/if}

{:else if id === CustomElement.StrikePlayer2Character}
	{@const charId = defaultPreview ? 2 : p2Char}
	{#if charId != null}
		<div class="w-full h-full {style.classValue}" style={style.cssValue}><PackImage {...picture(charId)} fit={dataItem?.data.image?.objectFit ?? 'contain'} blur={style.blur} /></div>
	{/if}

{:else if id === CustomElement.StrikePlayer1PartnerCharacter || id === CustomElement.StrikePlayer2PartnerCharacter}
	{@const charId = defaultPreview ? (id === CustomElement.StrikePlayer1PartnerCharacter ? 20 : 15) : id === CustomElement.StrikePlayer1PartnerCharacter ? p1PartnerChar : p2PartnerChar}
	{#if charId != null}
		<div class="w-full h-full {style.classValue}" style={style.cssValue}><PackImage {...picture(charId)} fit={dataItem?.data.image?.objectFit ?? 'contain'} blur={style.blur} /></div>
	{/if}

{:else if id === CustomElement.StrikeOrderDisplay}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 'P2 bans 1 → P1 bans 2 → P2 bans 1' : strikeOrderText}
	</TextElement>

{:else if id === CustomElement.StrikeBansRemaining}
	<TextElement {style} {dataItem}>
		{defaultPreview ? '2' : (bansLeft(strikeState) ?? '')}
	</TextElement>

{:else if id === CustomElement.StrikeTimerSeconds}
	<TextElement {style} {dataItem}>
		{defaultPreview ? '30' : $strikeSeconds === null ? '' : timerText($strikeSeconds)}
	</TextElement>

{:else if isFixedStage(id)}
	{@const stageId = defaultPreview ? (FIXED_STAGE_ID[id] ?? 31) : (FIXED_STAGE_ID[id] ?? undefined)}
	{@const struck   = defaultPreview ? false : isStruck(stageId)}
	{@const isFinal  = defaultPreview ? false : isFinalStage(stageId)}
	{@const dsrP1Stage = defaultPreview ? false : isDsrBannedByP1(stageId)}
	{@const dsrP2Stage = defaultPreview ? false : isDsrBannedByP2(stageId)}
	{@const stageName  = stageId != null ? (STAGE_DATA[stageId]?.name ?? '') : ''}

	<div
		class="strike-slot {style.classValue}"
		class:strike-slot--struck={struck}
		class:strike-slot--final={isFinal}
		style={style.cssValue}
	>
		{#if stageId != null}
			<Blurred blur={style.blur}><img class="strike-slot-img" src="/image/stages/{stageId}.png" alt={stageName} onerror={hideOnError} /></Blurred>
		{/if}
		{#if stageName}
			<span class="strike-slot-name">{stageName}</span>
		{/if}
		{#if struck}
			<div class="strike-x">✕</div>
		{/if}
		{#if isFinal}
			<div class="strike-final-badge">✓</div>
		{/if}
		{#if dsrP1Stage || dsrP2Stage}
			<div class="strike-dsr" class:strike-dsr--p1={dsrP1Stage} class:strike-dsr--p2={dsrP2Stage} title="DSR">DSR</div>
		{/if}
	</div>

{:else}
	{@const slotIdx = getSlotIndex(id)}
	{@const stageId = defaultPreview ? [31, 8, 28, 2, 18, 6][slotIdx] : slotStageId(slotIdx)}
	{@const struck   = defaultPreview ? false : isStruck(stageId)}
	{@const isFinal  = defaultPreview ? slotIdx === 0 : isFinalStage(stageId)}
	{@const dsrP1Stage = defaultPreview ? false : isDsrBannedByP1(stageId)}
	{@const dsrP2Stage = defaultPreview ? false : isDsrBannedByP2(stageId)}
	{@const stageName  = stageId != null ? (STAGE_DATA[stageId]?.name ?? '') : ''}

	<div
		class="strike-slot {style.classValue}"
		class:strike-slot--struck={struck}
		class:strike-slot--final={isFinal}
		style={style.cssValue}
	>
		{#if stageId != null}
			<Blurred blur={style.blur}><img class="strike-slot-img" src="/image/stages/{stageId}.png" alt={stageName} onerror={hideOnError} /></Blurred>
		{/if}
		{#if stageName}
			<span class="strike-slot-name">{stageName}</span>
		{/if}
		{#if struck}
			<div class="strike-x">✕</div>
		{/if}
		{#if isFinal}
			<div class="strike-final-badge">✓</div>
		{/if}
		{#if dsrP1Stage || dsrP2Stage}
			<div class="strike-dsr" class:strike-dsr--p1={dsrP1Stage} class:strike-dsr--p2={dsrP2Stage} title="DSR">DSR</div>
		{/if}
	</div>
{/if}

<style>
	.strike-stage-img-wrap {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.strike-stage-img {
		width: 100%;
		height: 100%;
	}

	/* Fill the element box; contain keeps the icon centred under the player's name. */
	.strike-slot {
		position: relative;
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		border-radius: 4px;
		transition: opacity 0.2s;
	}

	.strike-slot--struck {
		opacity: 0.5;
	}

	.strike-slot--final {
		outline: 2px solid rgb(34, 197, 94);
	}

	.strike-slot-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.strike-slot-name {
		position: absolute;
		bottom: 2px;
		left: 0;
		right: 0;
		text-align: center;
		font-size: 0.55rem;
		font-weight: 600;
		background: rgba(0, 0, 0, 0.55);
		padding: 1px 2px;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.strike-x {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 2.5rem;
		font-weight: 900;
		line-height: 1;
		pointer-events: none;
		color: rgb(239, 68, 68);
		text-shadow: 0 0 8px rgba(239, 68, 68, 0.8);
	}

.strike-final-badge {
		position: absolute;
		top: 2px;
		right: 4px;
		font-size: 1rem;
		font-weight: 900;
		color: rgb(34, 197, 94);
		text-shadow: 0 0 6px rgba(34, 197, 94, 0.8);
	}

	.strike-dsr {
		position: absolute;
		top: 2px;
		left: 3px;
		font-size: 0.45rem;
		font-weight: 800;
		letter-spacing: 0.04em;
		padding: 1px 3px;
		border-radius: 2px;
		line-height: 1.2;
	}

	.strike-dsr--p1 {
		background: rgba(239, 68, 68, 0.85);
		color: #fff;
	}

	.strike-dsr--p2 {
		background: rgba(96, 165, 250, 0.85);
		color: #fff;
	}
</style>
