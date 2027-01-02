<script lang="ts" module>
	const images = Object.keys(import.meta.glob('../../../../../../static/image/backgrounds/**.png')).map((path) => path.split('/').pop() ?? '');
</script>

<script lang="ts">
	import { LiveStatsScene, SceneBackground } from '$lib/models/enum';
	import type { Scene } from '$lib/models/types/overlay';
	import { electronEmitter, overlays, statsScene } from '$lib/utils/store.svelte';
	import Select from '$lib/components/input/Select.svelte';
	import ColorInput from '$lib/components/input/ColorInput.svelte';
	import NumberInput from '$lib/components/input/NumberInput.svelte';
	import FileUpload from '$lib/components/input/FileUpload.svelte';
	import AnimationInput from '$lib/components/input/AnimationInput.svelte';
	import { SCENE_NAMES } from '$lib/utils/flowProblems';
	import { shownScene } from '$lib/utils/overlayAssets';
	import { SCENE_TRANSITION_DELAY } from '$lib/models/const';
	import FontSelect from '../selector/FontSelect.svelte';
	import BlurInput from '../selector/BlurInput.svelte';
	import { cloneDeep, pick } from 'lodash';
	import { onDestroy } from 'svelte';
	import Part from './Part.svelte';
	import { changeScene, sendScene } from './OverlayHandler.svelte';
	import { panelDraft, saveNow } from './panelDraft';
	import { watch } from '$lib/utils/watch.svelte';

	/** The scene's own settings, shown while no element is selected. Made anew for every scene. */
	interface Props {
		overlayId: string;
	}

	let { overlayId }: Props = $props();

	const live = $statsScene;
	const own = (scene: Scene) => pick(scene, ['active', 'fallback', 'font', 'background', 'animation']);
	let overlay = $derived($overlays[overlayId]);
	// svelte-ignore state_referenced_locally
	let scene = $state(cloneDeep(own($overlays[overlayId][live])));

	const put = () => {
		changeScene(overlayId, live, () => $state.snapshot(scene));
		return scene;
	};
	const send = () => sendScene(overlayId, live);
	const load = () => {
		scene = cloneDeep(own($overlays[overlayId][live]));
	};
	const draft = panelDraft(put, send, load, false, (both) => (scene = cloneDeep(both) as typeof scene));
	onDestroy(saveNow);

	let others = $derived(Object.values(LiveStatsScene).filter((s) => s !== live && overlay[s]?.active));
	let shown = $derived(shownScene({ ...overlay, [live]: { ...overlay[live], ...scene } }, live));
	/** Its own name = nothing. */
	const showInstead = (e: Event) => (scene.fallback = (e.currentTarget as HTMLSelectElement).value as LiveStatsScene);
	let background = $derived(scene.background);
	const BACKGROUNDS = [
		{ value: SceneBackground.None, label: 'None' },
		{ value: SceneBackground.Color, label: 'Color' },
		{ value: SceneBackground.Image, label: 'Picture' },
		{ value: SceneBackground.ImageCustom, label: 'Your own picture' },
		...(live === LiveStatsScene.InGame ? [{ value: SceneBackground.InGameImageStage, label: 'The stage' }] : []),
		...([LiveStatsScene.PostGame, LiveStatsScene.PostSet].includes(live) ? [{ value: SceneBackground.PostGameImageStage, label: 'The stage' }] : []),
	];

	const rename = (title: string) => {
		const name = title.trim();
		if (name && name !== overlay.title) $electronEmitter.emit('OverlayUpdate', { ...overlay, title: name });
	};

	watch(() => own(overlay[live]), draft.incoming);
	watch(() => $state.snapshot(scene), draft.changed);
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="settings" oninputcapture={draft.touch} onchangecapture={draft.touch} onclickcapture={draft.touch}>
		<header>{SCENE_NAMES[live]}</header>
		<div class="top">
			<label class="show"><span>Show this scene</span><input type="checkbox" class="switch" bind:checked={scene.active} /></label>
			{#if !scene.active}
				<label class="prop">
					<span>Show instead</span>
					<select class="field" onchange={showInstead}>
						<option value={live} selected={!shown}>Nothing</option>
						{#each others as other}<option value={other} selected={other === shown}>{SCENE_NAMES[other]}</option>{/each}
					</select>
				</label>
			{/if}
			<p class="note">Select an element to change it, or add one from the layers.</p>
		</div>
		<Part name="Font" value={scene.font?.family === live ? 'Your own' : scene.font?.family ?? ''} open>
			<FontSelect bind:font={scene.font} fontId={live} standard="Default" />
		</Part>
		<Part name="Background" value={BACKGROUNDS.find((b) => b.value === background.type)?.label ?? ''} open>
			<Select bind:selected={scene.background.type} label="Kind">
				{#each BACKGROUNDS as { value, label } (value)}<option {value}>{label}</option>{/each}
			</Select>
			{#if background.type === SceneBackground.Image}
				<Select bind:selected={scene.background.image.src} label="Picture">
					{#each images as image}<option value={image}>{image.split('.')[0]}</option>{/each}
				</Select>
			{:else if background.type === SceneBackground.ImageCustom}
				<FileUpload
					fileName={live}
					directory="image"
					label="Picture"
					acceptedExtensions={['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp']}
					onchange={(name) => (scene.background.customImage.name = name)}
				/>
				<Select bind:selected={scene.background.customImage.objectFit} label="Fit">
					<option value="cover">Fill, crop the rest</option>
					<option value="contain">Whole picture</option>
				</Select>
			{:else if background.type === SceneBackground.Color}
				<ColorInput bind:value={scene.background.color} label="Color" />
			{/if}
			{#if background.type !== SceneBackground.None}
				<NumberInput bind:value={scene.background.opacity} label="Opacity, %" />
				{#if background.type !== SceneBackground.Color}<BlurInput value={background.blur} onchange={(blur) => (scene.background.blur = blur)} />{/if}
				<AnimationInput bind:animation={scene.background.animation.in} before={SCENE_TRANSITION_DELAY} label="Comes in" />
				<AnimationInput bind:animation={scene.background.animation.out} label="Goes out" />
			{/if}
		</Part>
		<Part name="Animations" value="When the scene changes">
			<AnimationInput bind:animation={scene.animation.in} isSceneElementAnimation={true} before={SCENE_TRANSITION_DELAY} label="Comes in" />
			<AnimationInput bind:animation={scene.animation.out} isSceneElementAnimation={true} label="Goes out" />
			<NumberInput bind:value={scene.animation.layerRenderDelay} max={SCENE_TRANSITION_DELAY} label="Between layers and rows, ms" />
		</Part>
	<Part name="Overlay" value={overlay.title}>
		<label class="prop"><span>Name</span><input class="field" value={overlay.title} maxlength="80" onchange={(e) => rename(e.currentTarget.value)} /></label>
	</Part>
</div>

<style>
	.settings { flex: 1; min-height: 0; overflow-y: auto; }
	header { padding: 0.875rem 0.75rem 0.625rem; font-weight: 700; line-height: 1.25; }
	.show { display: flex; align-items: center; justify-content: space-between; font-size: 0.8125rem; }
	.top { display: flex; flex-direction: column; gap: 0.5rem; padding: 0 0.75rem 0.75rem; }
</style>
