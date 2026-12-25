<script lang="ts" module>
	import { fly, type EasingFunction } from 'svelte/transition';
	import * as transitionFunctions from 'svelte/transition';
	import * as easingFunctions from 'svelte/easing';
	import type {
		AnimationSettings,
		AnimationOptions,
		GridContentItem,
	} from '$lib/models/types/overlay';
	import { Animation } from '$lib/models/enum';
	import { getRelativePixelSize } from '$lib/utils/helper';
	import type { AnimationConfig } from 'svelte/animate';
	import { COL, ROW } from '$lib/models/const';

	const animationFlyRandom = (
		node: any,
		option: AnimationOptions | any,
		additionalDelay = 0,
		windowHeight: number,
		windowWidth: number,
	) => {
		const multiplierX = Math.random() < 0.5 ? -1 : 1;
		const multiplierY = Math.random() < 0.5 ? -1 : 1;
		const x = getRelativePixelSize(
			multiplierX * Math.floor(Math.random() * option.x),
			windowWidth,
			windowHeight,
		);
		const y = getRelativePixelSize(
			multiplierY * Math.floor(Math.random() * option.x),
			windowWidth,
			windowHeight,
		);
		return fly(node, {
			delay: option.delay + additionalDelay,
			duration: option.duration,
			y: y,
			x: x,
			easing: getEasing(option.easing),
		});
	};

	const animationFlyAutomatic = (
		node: Element,
		option: AnimationOptions | any,
		additionalDelay: number,
		dataItem: GridContentItem | undefined,
		width: number,
		height: number,
	): transitionFunctions.TransitionConfig => {
		if (!dataItem) return fly(node, { duration: 0 });
		const delay =
			dataItem[COL]?.y +
			option.delay +
			Math.abs(dataItem[COL]?.x + dataItem[COL]?.w / 2 - COL / 2) +
			additionalDelay;
		const y = getRelativePixelSize(
			((dataItem[COL]?.y + dataItem[COL]?.h / 2 - ROW / 2) / ROW) * 50,
			width,
			height,
		);
		const x = getRelativePixelSize(
			((dataItem[COL]?.x + dataItem[COL]?.w / 2 - COL / 2) / COL) * 50,
			width,
			height,
		);
		return fly(node, { duration: option.duration, x: x, y: y, delay: delay });
	};

	function roundaboutTransform(
		t: number,
		startAngle: number,
		angleIncrement: number,
		radius: number,
		rotation: number,
		windowWidth: number,
		windowHeight: number,
	) {
		const currentAngle = startAngle + angleIncrement * t;
		const distance = t < 0.5 ? t * radius * 2 : (1 - t) * radius * 2;
		const x = Math.cos(currentAngle + rotation) * distance;
		const y = Math.sin(currentAngle + rotation) * distance;

		return `translate(${getRelativePixelSize(
			x,
			windowHeight,
			windowWidth,
		)}px, ${getRelativePixelSize(y, windowHeight, windowWidth)}px)`;
	}

	function animationRoundabout(
		node: Element,
		option: AnimationOptions | any,
		windowHeight: number,
		windowWidth: number,
	) {
		const startAngle = Math.random() * 2 * Math.PI; // Random starting angle
		const radius = Math.min(windowWidth, windowHeight) / 4; // Adjust the radius as needed
		const angleIncrement = (2 * Math.PI) / 100; // Number of steps for a full circle
		const multiplier = Math.random() < 0.5 ? -1 : 1;

		return {
			delay: option.delay,
			duration: option.duration,
			easing: getEasing(option.easing),
			css: (t: number) => {
				const transformed = roundaboutTransform(
					t,
					startAngle,
					angleIncrement,
					radius,
					multiplier * t,
					windowWidth,
					windowHeight,
				);
				return `transform: ${transformed};`;
			},
		};
	}

	const emptyAnimation = (node: Element, delay: number): AnimationConfig => {
		return fly(node, { delay: delay, duration: 0 });
	};

	const getEasing = (easing: string): EasingFunction => {
		return (easingFunctions as unknown as Record<string, EasingFunction>)[easing];
	};

	const getTransition = (
		transitionName: string | Animation | undefined,
	): ((node: Element, options: object) => AnimationConfig) | undefined => {
		if (!transitionName) return;
		return (transitionFunctions as unknown as Record<string, (node: Element, options: object) => AnimationConfig>)[transitionName];
	};

	const animationOf = (
		node: Element,
		animation: AnimationSettings | undefined,
		height: number,
		width: number,
		additionalDelay: number = 0,
		dataItem: GridContentItem | undefined = undefined,
	): AnimationConfig => {
		if (!animation) {
			return {
				tick: () => {},
			};
		}

		const transition = getTransition(animation?.type);

		if (transition)
			return transition(node, {
				start: Number(animation.options.start),
				x: getRelativePixelSize(animation?.options.x ?? 0, height, width).toFixed(),
				y: getRelativePixelSize(animation?.options.y ?? 0, height, width).toFixed(),
				scale: 0,
				duration: Number(Math.abs(animation.options.duration)),
				delay: Number((animation?.options.delay ?? 0) + additionalDelay),
				easing: getEasing(animation?.options.easing ?? ''),
			});

		// Custom Transitions

		switch (animation?.type) {
			case Animation.FlyRandom:
				return animationFlyRandom(node, animation.options, additionalDelay, height, width);

			case Animation.FlyAutomatic:
				return animationFlyAutomatic(
					node,
					animation.options,
					additionalDelay,
					dataItem,
					width,
					height,
				);

			case Animation.Percent:
				return animationRoundabout(node, animation.options, height, width);

			default:
				return emptyAnimation(node, animation?.options.delay ?? 0);
		}
	};

	/** How an element comes and goes. The delays of a scene add up, also to less than nothing, and Svelte takes no such times. */
	export const createAnimation = (...args: Parameters<typeof animationOf>): AnimationConfig => {
		const config = animationOf(...args);
		return { ...config, delay: Math.max(0, config.delay || 0), duration: Math.max(0, Number(config.duration) || 0) };
	};
</script>
