<script lang="ts" context="module">
	import { Animation } from '$lib/models/enum';
	export const ANIMATION_NAMES: Partial<Record<Animation, string>> = {
		[Animation.None]: 'None',
		[Animation.Blur]: 'Blur',
		[Animation.Fade]: 'Fade',
		[Animation.Fly]: 'Fly',
		[Animation.Scale]: 'Scale',
		[Animation.FlyRandom]: 'Damage',
		[Animation.FlyAutomatic]: 'Fly automatic',
		[Animation.Slide]: 'Slide',
		[Animation.Count]: 'Count (numbers)',
	};
</script>

<script lang="ts">
	import type { AnimationSettings } from '$lib/models/types/overlay';
	import { SCENE_TRANSITION_DELAY } from '$lib/models/const';
	import { startCase } from 'lodash';
	import * as easingFunctions from 'svelte/easing';
	import NumberInput from './NumberInput.svelte';

	/** How something comes in or goes out. */
	export let animation: AnimationSettings;
	export let label: string;
	/** The longest it may take, waiting included, in ms. */
	export let max: number = SCENE_TRANSITION_DELAY;
	export let isSceneElementAnimation = false;
	/** "In" of a trigger animation can count its number instead of replaying the element. */
	export let allowCount = false;

	$: kinds = Object.entries(ANIMATION_NAMES).filter(
		([kind]) => (kind !== Animation.FlyAutomatic || isSceneElementAnimation) && (kind !== Animation.Count || allowCount),
	);
	$: moves = [Animation.Fly, Animation.FlyRandom, Animation.Slide].includes(animation?.type);

	const pickKind = () => {
		const { options } = animation;
		if (animation.type === Animation.None) options.delay = options.duration = 0;
		else if (!options.duration) {
			options.duration = 250;
			options.delay = 0;
		}
		animation = animation;
	};
	const fitWait = () => (animation.options.delay = Math.min(Number(animation.options.delay) || 0, max - animation.options.duration));
</script>

{#if animation}
	<label class="prop">
		<span>{label}</span>
		<select class="field" bind:value={animation.type} on:change={pickKind}>
			{#each kinds as [kind, name] (kind)}<option value={kind}>{name}</option>{/each}
		</select>
	</label>
	{#if animation.type !== Animation.None}
		<div class="prop">
			<span class="note">ms</span>
			<div class="insets">
				<NumberInput inset label="Time" step={max / 100} {max} bind:value={animation.options.duration} on:change={fitWait} />
				<NumberInput inset label="Wait" step={max / 100} max={max - (Number(animation.options.duration) || 0)} bind:value={animation.options.delay} />
			</div>
		</div>
		{#if moves}
			<div class="prop">
				<span class="note">From, px</span>
				<div class="insets">
					<NumberInput inset label="X" min={-5000} max={5000} bind:value={animation.options.x} />
					<NumberInput inset label="Y" min={-5000} max={5000} bind:value={animation.options.y} />
				</div>
			</div>
		{:else if animation.type === Animation.Scale}
			<NumberInput label="Start size" max={5} step={0.01} bind:value={animation.options.start} />
		{/if}
		<label class="prop">
			<span class="note">Speed curve</span>
			<select class="field" bind:value={animation.options.easing}>
				<option value={undefined}>Default</option>
				{#if animation.options.easing === ''}<option value="">Default</option>{/if}
				{#each Object.keys(easingFunctions) as name (name)}<option value={name}>{startCase(name)}</option>{/each}
			</select>
		</label>
	{/if}
{/if}
