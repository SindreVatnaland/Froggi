<script lang="ts">
	import ControllerGraphic from '$lib/components/obs/overlays/element/ControllerGraphic.svelte';
	import { CustomElement } from '$lib/models/constants/customElement';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { getButtonPressesGame } from '$lib/utils/helper';
	import type { FrameEntryType } from '../../../../../models/types/slippiTypes';
	import { memoryReadController } from '$lib/utils/store.svelte';
	import { getControllerIndex } from '$lib/utils/controllerCommandHelper';

	interface Props {
		dataItem: GridContentItem;
		style: GridContentItemStyle;
		gameFrame: FrameEntryType | null | undefined;
		playerIndex: number;
	}

	let {
		dataItem,
		style,
		gameFrame,
		playerIndex
	}: Props = $props();

	let slippiPre = $derived(gameFrame?.players?.[playerIndex ?? 0]?.pre ?? null);
	let memPort = $derived($memoryReadController?.[getControllerIndex($memoryReadController)]);
	let buttonPresses = $derived(slippiPre ? getButtonPressesGame(slippiPre.buttons ?? 0) : memPort?.buttons);
	let analogL = $derived(slippiPre?.physicalLTrigger ?? memPort?.analogL ?? 0);
	let analogR = $derived(slippiPre?.physicalRTrigger ?? memPort?.analogR ?? 0);
	let joystickX = $derived(slippiPre?.joystickX ?? memPort?.analogJoystickX ?? 0);
	let joystickY = $derived(slippiPre?.joystickY ?? memPort?.analogJoystickY ?? 0);
	let cStickX = $derived(slippiPre?.cStickX ?? memPort?.analogCStickX ?? 0);
	let cStickY = $derived(slippiPre?.cStickY ?? memPort?.analogCStickY ?? 0);
</script>

{#if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerButtonA}
	<ControllerGraphic {dataItem} {style} part="A" pressed={!!buttonPresses?.isAPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerButtonB}
	<ControllerGraphic {dataItem} {style} part="B" pressed={!!buttonPresses?.isBPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerButtonX}
	<ControllerGraphic {dataItem} {style} part="X" pressed={!!buttonPresses?.isXPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerButtonY}
	<ControllerGraphic {dataItem} {style} part="Y" pressed={!!buttonPresses?.isYPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerButtonL}
	<ControllerGraphic {dataItem} {style} part="L" pressed={!!buttonPresses?.isLPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerButtonR}
	<ControllerGraphic {dataItem} {style} part="R" pressed={!!buttonPresses?.isRPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerButtonZ}
	<ControllerGraphic {dataItem} {style} part="Z" pressed={!!buttonPresses?.isZPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerDPad}
	<ControllerGraphic {dataItem} {style} part="DPad" buttons={buttonPresses} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerAnalogL}
	<ControllerGraphic {dataItem} {style} part="Trigger" analog={analogL} pressed={!!buttonPresses?.isLPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerAnalogR}
	<ControllerGraphic {dataItem} {style} part="Trigger" analog={analogR} pressed={!!buttonPresses?.isRPressed} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerAnalogStickL}
	<ControllerGraphic {dataItem} {style} part="Stick" x={joystickX} y={joystickY} />
{:else if dataItem?.elementId === CustomElement.InGameCurrentPlayerControllerAnalogStickR}
	<ControllerGraphic {dataItem} {style} part="CStick" x={cStickX} y={cStickY} />
{/if}
