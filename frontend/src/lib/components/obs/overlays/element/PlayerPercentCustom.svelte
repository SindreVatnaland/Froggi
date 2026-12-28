<script lang="ts">
	import { percentColor } from '$lib/utils/percentColor';

	import { Animation } from '$lib/models/enum';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { Player } from '$lib/models/types/slippiData';
	import { gameFrame, gameShown, previewTestAnimation } from '$lib/utils/store.svelte';
	import type { FrameEntryType } from '../../../../models/types/slippiTypes';
	import { createAnimation } from './animations/Animations.svelte';
	import type { TransitionConfig } from 'svelte/transition';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		player: Player | undefined;
		numberOfDecimals: number;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		player,
		numberOfDecimals
	}: Props = $props();

	let frame = $derived($gameFrame?.players?.[player?.playerIndex ?? -1]?.post);

	let framePercent = $derived(frame && $gameShown ? Math.floor(frame.percent ?? 0).toFixed() : '0');

	let decimals =
		$derived(numberOfDecimals && $gameShown
			? frame?.percent?.toFixed(numberOfDecimals).split('.').at(1) ?? '0'
			: '0');

	let percentageColor = $derived(percentColor(dataItem.data.percent, parseInt(framePercent)));
	let trigger = $state(0);
	let prevFrame: FrameEntryType;

	// TODO: Fix
	const animationTrigger = (
		player: Player | undefined,
		gameFrame: FrameEntryType | null | undefined,
	) => {
		if (!player || !gameFrame) return;
		let trigger = false;
		trigger =
			(gameFrame?.players?.[player.playerIndex]?.pre.percent ?? 0) >
				(prevFrame?.players?.[player.playerIndex]?.pre.percent ?? 0) || trigger;
		prevFrame = gameFrame;
		return trigger;
	};

	const animation = (node: Element): TransitionConfig =>
		createAnimation(
			node,
			{
				type: Animation.Percent,
				options: {
					duration: 11 * 16,
					x: 500,
					y: 500,
					delay: 0,
					easing: 'cubicOut',
					start: 0,
				},
			},
			(parent?.clientHeight ?? 0) * 2,
			(parent?.clientWidth ?? 0) * 2,
			0,
			dataItem,
		);

	// "Test animation" in the editor: as if the percent had changed.
	let lastTest = $previewTestAnimation?.n ?? 0;

	let parent: HTMLElement | undefined = $state();

	let clientWidth: number = $state(0);
	let clientHeight: number = $state(0);

	watch(() => [player, $gameFrame] as const, (now) => { if (animationTrigger(...now)) trigger = Math.random(); });
	watch(() => $previewTestAnimation, (test) => {
		if (!defaultPreview || !test || test.n === lastTest) return;
		lastTest = test.n;
		if (test.itemId !== dataItem.id) return;
		const real = framePercent;
		framePercent = `${Math.random()}`;
		setTimeout(() => (framePercent = real));
	});
</script>

<!-- data-trigger-value: every digit stands in its own box, triggers need the number. -->
<div class="w-full h-full relative" bind:clientWidth bind:clientHeight>
	{#if $gameShown || defaultPreview}
		{#key clientHeight * clientWidth}
			<div class={`w-full h-full absolute`}>
				<div
					class={`digits ${style.classValue.replace(/justify-\w+/, '')} flex aspect-[23/9] max-h-full w-full items-end ${dataItem.data.percent?.align ?? 'justify-end'}`}
					style={`${style.cssValue}; transform: translate(0,25%); ${dataItem?.data.advancedStyling}; color: ${percentageColor}; ${style.textStroke}`}
					bind:this={parent}
					data-trigger-value={defaultPreview ? '300%' : `${framePercent}${numberOfDecimals ? `.${decimals}` : ''}%`}
				>
					{#if parent}
						{#key framePercent}
							<div
								in:animation
								class="flex h-full items-end justify-center"
								style={`font-size: ${parent?.clientHeight ?? 0}px`}
							>
								{defaultPreview ? 3 : framePercent.at(-3) ?? ''}
							</div>
							<div
								in:animation
								class="flex h-full items-end justify-center"
								style={`font-size: ${parent?.clientHeight ?? 0}px`}
							>
								{defaultPreview ? 0 : framePercent.at(-2) ?? ''}
							</div>
							<div
								in:animation
								class="flex h-full items-end justify-center"
								style={`font-size: ${parent?.clientHeight ?? 0}px`}
							>
								{defaultPreview ? 0 : framePercent.at(-1) ?? ''}
							</div>
							{#if !numberOfDecimals}
								<div
									in:animation
									class="flex h-full items-end justify-center pb-[2.25%]"
									style={`font-size: ${parent?.clientHeight * 0.8}px`}
								>
									%
								</div>
							{/if}
						{/key}
						{#if numberOfDecimals}
							{#key framePercent}
								<div
									in:animation
									class="flex h-full items-end justify-center pb-[6%]"
									style={`font-size: ${parent?.clientHeight * 0.55}px`}
								>
									.
								</div>
								<div
									in:animation
									class="flex h-full items-end justify-center pb-[6%]"
									style={`font-size: ${parent?.clientHeight * 0.55}px`}
								>
									{defaultPreview ? 0 : decimals.at(0) ?? ''}
								</div>
								<div
									in:animation
									class="flex h-full items-end justify-center pb-[6%]"
									style={`font-size: ${parent?.clientHeight * 0.55}px`}
								>
									%
								</div>
							{/key}
						{/if}
					{/if}
				</div>
			</div>
		{/key}
	{/if}
</div>

<style>
	/* Every digit is a box of its own, with its own size. */
	.digits > div:not(:last-child) { letter-spacing: var(--letter-spacing, normal); }
</style>
