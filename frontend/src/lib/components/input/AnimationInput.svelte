<script lang="ts" module>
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
	import { SWITCHED_ON } from '$lib/utils/overlayElementDefaults';
	import { startCase } from 'lodash';
	import * as easingFunctions from 'svelte/easing';
	import NumberInput from './NumberInput.svelte';

	/** How something comes in or goes out. */
	interface Props {
		animation: AnimationSettings;
		label: string;
		/** The longest it may take, waiting included, in ms. */
		max?: number;
		/** What it waits in any case, ms (a scene, until the one before has left). The field shows the whole wait. */
		before?: number;
		isSceneElementAnimation?: boolean;
		/** "In" of a trigger animation can count its number instead of replaying the element. */
		allowCount?: boolean;
	}

	let {
		animation = $bindable(),
		label,
		max = SCENE_TRANSITION_DELAY,
		before = 0,
		isSceneElementAnimation = false,
		allowCount = false
	}: Props = $props();

	let kinds = $derived(Object.entries(ANIMATION_NAMES).filter(
		([kind]) => (kind !== Animation.FlyAutomatic || isSceneElementAnimation) && (kind !== Animation.Count || allowCount),
	));
	let moves = $derived([Animation.Fly, Animation.FlyRandom, Animation.Slide].includes(animation?.type));

	const pickKind = () => {
		const { options } = animation;
		if (animation.type === Animation.None) options.delay = options.duration = 0;
		else if (!options.duration) Object.assign(options, SWITCHED_ON);
	};
	const fitWait = () => (animation.options.delay = Math.min(Number(animation.options.delay) || 0, max - animation.options.duration));
</script>

{#if animation}
	<label class="prop">
		<span>{label}</span>
		<select class="field" bind:value={animation.type} onchange={pickKind}>
			{#each kinds as [kind, name] (kind)}<option value={kind}>{name}</option>{/each}
		</select>
	</label>
	{#if animation.type !== Animation.None}
		<div class="prop">
			<span class="note">ms</span>
			<div class="insets">
				<NumberInput inset label="Time" step={max / 100} {max} bind:value={animation.options.duration} onchange={fitWait} />
				<NumberInput inset label="Wait" step={max / 100} max={before + max - (Number(animation.options.duration) || 0)} value={Math.max(0, before + (Number(animation.options.delay) || 0))} onchange={(wait) => (animation.options.delay = wait - before)} />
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
