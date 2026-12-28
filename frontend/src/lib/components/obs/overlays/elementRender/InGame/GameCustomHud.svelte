<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { Stage } from '$lib/models/constants/stageData';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { FrameEntryType } from '../../../../../models/types/slippiTypes';
	import GameStage from '../../element/GameStage.svelte';
	import TextElement from '../../element/TextElement.svelte';
	import InGamePlayerRadar from '../../element/inGame/InGamePlayerRadar.svelte';
	import InGamePlayerRadarAnimated from '../../element/inGame/InGamePlayerRadarAnimated.svelte';
	import InGameLiveCamera from '../../element/inGame/InGameLiveCamera.svelte';
	import type { GameStartTypeExtended } from '$lib/models/types/slippiData';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		gameFrame: FrameEntryType | null | undefined;
		gameSettings: GameStartTypeExtended;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		gameFrame,
		gameSettings
	}: Props = $props();

	const getTimeSeconds = (
		startingTimer: number | null | undefined,
		frame: number | undefined,
	): number => {
		if (!startingTimer) return 480;
		if (!frame || frame <= 0) return startingTimer;
		const seconds = startingTimer - frame / 60;
		return seconds ? seconds : 1;
	};

	const addZero = (time: number) => {
		if (time < 0) return '00';
		return `${time < 10 ? '0' : ''}${time}`;
	};
</script>

{#if dataItem?.elementId === CustomElement.InGameTimerMinutes}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? '08'
			: addZero(
					Math.floor(
						getTimeSeconds(gameSettings?.startingTimerSeconds, gameFrame?.frame) / 60,
					),
			  )}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.InGameTimer}
	{@const left = getTimeSeconds(gameSettings?.startingTimerSeconds, gameFrame?.frame)}
	<TextElement {style} {dataItem}>{defaultPreview ? '8:00' : `${Math.floor(left / 60)}:${addZero(Math.floor(left % 60))}`}</TextElement>
{:else if dataItem?.elementId === CustomElement.InGameTimerSeconds}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? '00'
			: addZero(
					Math.floor(
						getTimeSeconds(gameSettings?.startingTimerSeconds, gameFrame?.frame) % 60,
					),
			  )}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.InGameTimerMilliseconds3}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? '000'
			: getTimeSeconds(gameSettings?.startingTimerSeconds, gameFrame?.frame)
					.toFixed(3)
					.split('.')
					.at(1)}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.InGameTimerMilliseconds2}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? '00'
			: getTimeSeconds(gameSettings?.startingTimerSeconds, gameFrame?.frame)
					.toFixed(2)
					.split('.')
					.at(1)}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.InGameTimerMilliseconds1}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? '0'
			: getTimeSeconds(gameSettings?.startingTimerSeconds, gameFrame?.frame)
					.toFixed(1)
					.split('.')
					.at(1)}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.InGameTimerSecondsCountdown}
	<TextElement {style} {dataItem}>
		{defaultPreview
			? '480'
			: Math.ceil(
					getTimeSeconds(gameSettings?.startingTimerSeconds, gameFrame?.frame),
			  ).toFixed(0)}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.InGameStage}
	{#key gameSettings}
		<GameStage
			{style}
			{dataItem}
			{defaultPreview}
			stageId={gameSettings?.stageId}
			fallbackStageId={Stage.BATTLEFIELD}
		/>
	{/key}
{:else if dataItem?.elementId === CustomElement.InGamePlayerRadar && dataItem.data.players === 'characters'}
	{#key gameSettings}
		<InGamePlayerRadarAnimated
			{style}
			{dataItem}
			{defaultPreview}
			settings={gameSettings}
			frame={gameFrame}
		/>
	{/key}
{:else if dataItem?.elementId === CustomElement.InGamePlayerRadar}
	{#key gameSettings}
		<InGamePlayerRadar
			{style}
			{dataItem}
			{defaultPreview}
			stageId={gameSettings?.stageId}
			fallbackStageId={Stage.BATTLEFIELD}
		/>
	{/key}
{:else if dataItem?.elementId === CustomElement.InGameLiveCamera}
	<InGameLiveCamera {style} {dataItem} {defaultPreview} settings={gameSettings} frame={gameFrame} />
{/if}
