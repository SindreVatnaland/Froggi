<script lang="ts">
	import { goto } from '$app/navigation';
	import { currentOverlayEditor, electronEmitter, flows, overlays, statsScene } from '$lib/utils/store.svelte';
	import Page from '$lib/components/Page.svelte';
	import BoardEdit from './BoardEdit.svelte';
	import ElementPanel from './ElementPanel.svelte';
	import EmbedModal from './EmbedModal.svelte';
	import LayerPanel from './LayerPanel.svelte';
	import PreviewModal from './PreviewModal.svelte';
	import ScenePanel from './ScenePanel.svelte';
	import ElementSelectModal from '../selector/ElementSelectModal.svelte';
	import { generateNewItem, getNewElementPayload, select, updateScene } from './OverlayHandler.svelte';
	import { CONTROLLER_PREVIEW, controllerPreviewStore } from '../element/controllerPreview';
	import { fixTransition } from './fixTransition';
	import { panelDraft, saveNow } from './panelDraft';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { HUD_REFERENCES } from '$lib/content/hudReferences';
	import { COL, MIN, ROW } from '$lib/models/const';
	import type { CustomElement } from '$lib/models/constants/customElement';
	import { LiveStatsScene } from '$lib/models/enum';
	import { SCENE_NAMES } from '$lib/utils/flowProblems';
	import { offText } from '$lib/utils/overlayAssets';
	import { flowVideoKeys, sceneWarnings } from '$lib/utils/overlayWarnings';
	import type { GridContentItem } from '$lib/models/types/overlay';
	import { clamp, isEqual, pick } from 'lodash';
	import { MonitorSmartphone, PanelLeft, PanelRight, Redo2, Undo2 } from 'lucide-svelte';
	import { onDestroy, onMount, setContext } from 'svelte';

	// Layers left, the canvas in the middle, settings right. Every change is saved as it is made.
	export let overlayId: string;

	// "Show pressed" in the settings of a controller element.
	setContext(CONTROLLER_PREVIEW, controllerPreviewStore());

	$: overlay = $overlays[overlayId];
	$: scene = overlay[$statsScene];
	$: layerIndex = clamp($currentOverlayEditor?.layerIndex ?? 0, 0, Math.max(0, (scene?.layers.length ?? 1) - 1));
	$: itemId = $currentOverlayEditor?.itemId;
	$: item = scene?.layers[layerIndex]?.items.find((i) => i.id === itemId);
	$: warnings = sceneWarnings(scene, flowVideoKeys($flows));
	$: $statsScene, select(0);
	onMount(() => $electronEmitter.emit('FlowsRequest')); // the warnings check the flows' video keys

	// Froggi's examples can be looked at, not changed. A copy opens by itself as soon as it is there.
	$: fixed = !!overlay.isDemo;
	let known: string[] | undefined;
	const copy = () => {
		known = Object.keys($overlays);
		$electronEmitter.emit('OverlayDuplicate', overlayId);
	};
	$: fresh = known && Object.keys($overlays).find((id) => !known?.includes(id));
	$: if (fresh) goto(`/obs/overlay/${fresh}`);

	/** Where one element stands, saved like the panels' settings: an older version that comes in doesn't undo a newer step. */
	const boxOf = (at: GridContentItem) => pick(at[COL], ['x', 'y', 'w', 'h']);
	function boxDraft(live: LiveStatsScene, id: string) {
		let box: ReturnType<typeof boxOf> | undefined;
		const find = () => $overlays[overlayId]?.[live]?.layers.flatMap((l) => l.items).find((i) => i.id === id);
		const put = () => {
			const at = find();
			if (!at) return;
			at[COL] = { ...at[COL], ...box };
			$overlays = $overlays;
			return boxOf(at);
		};
		const send = () => $electronEmitter.emit('SceneUpdate', overlayId, live, $overlays[overlayId][live]);
		const draft = panelDraft(put, send, () => (box = undefined), true); // refused when it would overlap another element
		return {
			incoming: () => {
				const at = find();
				if (at) draft.incoming(boxOf(at));
			},
			step: (to: ReturnType<typeof boxOf>) => {
				box = to;
				draft.touch();
				draft.changed(to);
			},
		};
	}
	$: standing = itemId ? boxDraft($statsScene, itemId) : undefined;
	$: if (overlay) standing?.incoming();

	/** Move or resize the selected element. It stops at the edges. */
	function place(change: { x?: number; y?: number; w?: number; h?: number }) {
		if (!item || fixed) return;
		const box = { ...boxOf(item), ...change };
		box.w = clamp(box.w, MIN, 'w' in change ? COL - item[COL].x : COL);
		box.h = clamp(box.h, MIN, 'h' in change ? ROW - item[COL].y : ROW);
		box.x = clamp(box.x, 0, COL - box.w);
		box.y = clamp(box.y, 0, ROW - box.h);
		if (!isEqual(box, boxOf(item))) standing?.step(box);
	}
	/** The open scene's own tab: its settings, in place of the selected element's. */
	const pickScene = (live: LiveStatsScene) => (live === $statsScene ? select(layerIndex) : statsScene.set(live)); // only here: the stream stays as it is
	const saveScene = () => updateScene($overlays[overlayId], $statsScene);
	const duplicate = () => {
		if (!item || fixed) return;
		saveNow(); // Froggi copies what it has saved
		$electronEmitter.emit('SceneItemDuplicate', overlayId, $statsScene, layerIndex, item.id);
	};
	const remove = () => {
		if (!item || fixed) return;
		saveNow();
		const layer = scene.layers[layerIndex];
		layer.items = layer.items.filter((i) => i.id !== itemId);
		$overlays = $overlays;
		saveScene();
		select(layerIndex);
	};

	let adding = false;
	let picked: CustomElement | undefined;
	$: if (picked) add(picked);
	function add(elementId: CustomElement) {
		picked = undefined;
		const layer = scene.layers[layerIndex];
		if (!layer) return;
		const next = fixTransition(generateNewItem(elementId, getNewElementPayload(elementId), layer.items, overlay.aspectRatio));
		if (next[COL].y + next[COL].h > ROW) {
			notifications.warning('This layer is full. Choose another layer or add a new one.', 5000);
			return;
		}
		layer.items = [...layer.items, next];
		$overlays = $overlays;
		saveScene();
		select(layerIndex, next.id);
	}

	// Froggi keeps the history; the result comes back as a new version of the scene.
	const history = (event: 'OverlayUndo' | 'OverlayRedo') => {
		saveNow();
		$electronEmitter.emit(event, overlayId, $statsScene);
	};
	const download = () => {
		saveNow();
		$electronEmitter.emit('OverlayDownload', overlayId);
	};

	let sharing = false;
	let elsewhere = false;
	const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
	/** Text fields keep their keys. A switch, a slider, a colour or a list has nothing to type: only its arrow keys. */
	const keeps = (e: KeyboardEvent) => {
		const field = (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]');
		return !!field && (!field.matches('[type="checkbox"], [type="range"], [type="color"], select') || !!ARROWS[e.key]);
	};
	function onKeydown(e: KeyboardEvent) {
		if (e.altKey || document.querySelector('.dialog') || keeps(e)) return;
		const key = e.key.toLowerCase();
		if (e.ctrlKey || e.metaKey) {
			if (key === 'c' && getSelection()?.toString()) return; // words marked in the chat
			if (key === 'z' || key === 'y') history(key === 'y' || e.shiftKey ? 'OverlayRedo' : 'OverlayUndo');
			else if (item && (key === 'c' || key === 'd')) duplicate();
			else if (item && key === 'backspace') remove();
			else return;
		} else if (item && ARROWS[e.key]) {
			const [x, y] = ARROWS[e.key];
			const box = item[COL];
			place(e.shiftKey ? (x ? { w: box.w + x } : { h: box.h + y }) : x ? { x: box.x + x } : { y: box.y + y });
		} else if (item && (key === 'delete' || key === 'backspace')) remove();
		else if (item && key === 'escape') select(layerIndex);
		else return;
		e.preventDefault();
	}

	// Try it on a real game: the newest replay runs behind the canvas and drives the elements.
	let replay = false;
	function toggleReplay() {
		replay = !replay;
		$electronEmitter.emit(replay ? 'SimulateGameStart' : 'SimulateGameEnd');
	}
	onDestroy(() => {
		saveNow();
		if (replay) $electronEmitter.emit('SimulateGameEnd');
		if (own.url) URL.revokeObjectURL(own.url);
	});

	// What stands behind the canvas while editing; never part of the overlay.
	let backdrop = 'dark';
	let lastBackdrop = 'dark';
	let own = { name: '', url: '' };
	let file: HTMLInputElement;
	$: picture = backdrop === 'own' ? own.url : HUD_REFERENCES.find((r) => r.id === backdrop) ? `/image/hud-references/${HUD_REFERENCES.find((r) => r.id === backdrop)?.image}` : '';
	const pickBackdrop = () => {
		if (backdrop !== 'file') return void (lastBackdrop = backdrop);
		backdrop = lastBackdrop;
		file.click();
	};
	const useFile = () => {
		const chosen = file.files?.[0];
		if (!chosen) return;
		if (own.url) URL.revokeObjectURL(own.url);
		own = { name: chosen.name, url: URL.createObjectURL(chosen) };
		backdrop = lastBackdrop = 'own';
		file.value = '';
	};

	// The largest canvas of the overlay's shape that fits.
	let areaWidth = 0;
	let areaHeight = 0;
	$: shape = overlay.aspectRatio ?? { width: 16, height: 9 };
	$: width = Math.floor(Math.min(areaWidth - 32, ((areaHeight - 32) * shape.width) / shape.height));
	$: height = Math.floor((width * shape.height) / shape.width);

	// Folded panels stay folded.
	let panels = { left: true, right: true, ...JSON.parse(localStorage.getItem('editorPanels') ?? '{}') };
	const fold = (side: 'left' | 'right') => {
		panels = { ...panels, [side]: !panels[side] };
		localStorage.setItem('editorPanels', JSON.stringify(panels));
	};
	let editorWidth = 0;
	$: narrow = editorWidth > 0 && editorWidth < 1000; // the chat is beside it, or a small window
</script>

<svelte:window on:keydown={onKeydown} />

<Page title={overlay.title} fill>
	<svelte:fragment slot="actions">
		<button class="btn btn-icon" title="Undo (Ctrl+Z)" aria-label="Undo" disabled={fixed} on:click={() => history('OverlayUndo')}><Undo2 size={16} /></button>
		<button class="btn btn-icon" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" disabled={fixed} on:click={() => history('OverlayRedo')}><Redo2 size={16} /></button>
		<button class="btn" disabled={fixed} on:click={download}>Export</button>
		<button class="btn btn-main" on:click={() => (sharing = true)}>Add to OBS</button>
	</svelte:fragment>

	{#if fixed}
		<div class="frame row"><span class="grow">An example from Froggi. Duplicate it to change it.</span><button class="btn btn-main" disabled={!!known} on:click={copy}>Duplicate</button></div>
	{/if}
	<div class="editor frame" class:narrow class:no-left={!panels.left} class:no-right={!panels.right} bind:clientWidth={editorWidth}>
		{#if panels.left}
			<aside class="left">
				<LayerPanel {overlay} {layerIndex} {itemId} {warnings} {fixed} />
				<div class="add"><button class="btn btn-main" disabled={fixed || !scene.layers.length} on:click={() => (adding = true)}>Add element</button></div>
			</aside>
		{/if}

		<div class="middle">
			<div class="tabs">
				<button class="fold" title={panels.left ? 'Hide the layers' : 'Show the layers'} aria-label="Layers" aria-pressed={panels.left} on:click={() => fold('left')}><PanelLeft size={16} /></button>
				<div class="scenes" role="tablist">
					{#each Object.values(LiveStatsScene) as live (live)}
						<button
							role="tab"
							aria-selected={$statsScene === live}
							class:off={!overlay[live]?.active}
							title={offText(overlay, live)}
							on:click={() => pickScene(live)}
							>{SCENE_NAMES[live]}{#if overlay[live]?.layers?.some((l) => l.items?.length)}<i />{/if}</button
						>
					{/each}
				</div>
				<button class="fold" title={panels.right ? 'Hide the settings' : 'Show the settings'} aria-label="Settings" aria-pressed={panels.right} on:click={() => fold('right')}><PanelRight size={16} /></button>
			</div>
			<div class="stage" bind:clientWidth={areaWidth} bind:clientHeight={areaHeight}>
				{#if width > 0 && height > 0}
					<BoardEdit {overlayId} {width} {height} {layerIndex} {itemId} {picture} light={backdrop === 'light'} showReplay={replay} />
				{/if}
			</div>
			<div class="foot">
				<button class="btn" aria-pressed={replay} title="Your newest replay runs behind the canvas and fills the elements" on:click={toggleReplay}>{replay ? 'Stop replay' : 'Run replay'}</button>
				<label title="Only while you edit">
					<span class="note">Background</span>
					<select class="field" bind:value={backdrop} on:change={pickBackdrop}>
						<option value="dark">Dark</option>
						<option value="light">Light</option>
						{#if own.url}<option value="own">{own.name}</option>{/if}
						<option value="file">Your own picture…</option>
						<optgroup label="The game">
							{#each HUD_REFERENCES as { id, title } (id)}<option value={id}>{title}</option>{/each}
						</optgroup>
					</select>
				</label>
				<input type="file" accept=".jpg,.jpeg,.png,.gif,.svg,.webp" hidden bind:this={file} on:change={useFile} />
				<button class="btn btn-icon" title="Open on another screen" aria-label="Open on another screen" on:click={() => (elsewhere = true)}><MonitorSmartphone size={16} /></button>
				<span class="note grid-size">Grid {shape.width * 2} × {shape.height * 2}</span>
			</div>
		</div>

		{#if panels.right}
			<aside class="right">
				<fieldset disabled={fixed}>
					{#if item}
						{#key item.id}<ElementPanel {overlayId} {item} {place} {duplicate} {remove} />{/key}
					{:else}
						{#key $statsScene}<ScenePanel {overlayId} />{/key}
					{/if}
				</fieldset>
			</aside>
		{/if}
	</div>
</Page>

<ElementSelectModal bind:selectedElementId={picked} bind:open={adding} />
<PreviewModal bind:open={elsewhere} />
<EmbedModal bind:open={sharing} />

<style>
	.editor { display: grid; grid-template: 'left middle right' minmax(0, 1fr) / 14rem minmax(0, 1fr) 17.5rem; flex: 1; min-height: 0; overflow: hidden; }
	.no-left { grid-template-columns: 0 minmax(0, 1fr) 17.5rem; }
	.no-right { grid-template-columns: 14rem minmax(0, 1fr) 0; }
	.no-left.no-right { grid-template-columns: 0 minmax(0, 1fr) 0; }
	aside { display: flex; flex-direction: column; min-height: 0; background-color: var(--primary-color); }
	fieldset { display: contents; }
	.left { grid-area: left; border-right: 1px solid var(--line-color); }
	.right { grid-area: right; border-left: 1px solid var(--line-color); }
	.add { padding: 0.625rem 0.75rem; border-top: 1px solid var(--line-color); }
	.add .btn { width: 100%; }

	.middle { grid-area: middle; display: flex; flex-direction: column; min-width: 0; min-height: 0; background-color: var(--tint-color); }
	.tabs, .foot { display: flex; align-items: center; gap: 0.5rem; background-color: var(--primary-color); }
	.tabs { border-bottom: 1px solid var(--line-color); }
	.fold { display: grid; flex: none; align-self: stretch; width: 2.25rem; place-items: center; color: var(--muted-color); }
	.fold[aria-pressed='true'], .fold:hover { color: var(--secondary-color); }
	.scenes { display: flex; flex: 1; min-width: 0; margin-bottom: -1px; padding-top: 0.5rem; overflow-x: auto; scrollbar-width: none; }
	.scenes button { flex: none; height: 2rem; padding: 0 0.6875rem; border: 1px solid transparent; border-bottom: 0; border-radius: 0.25rem 0.25rem 0 0; color: var(--muted-color); font-size: 0.8125rem; white-space: nowrap; }
	.scenes button:hover { color: var(--secondary-color); }
	.scenes [aria-selected='true'] { border-color: var(--line-color); background-color: var(--tint-color); color: var(--secondary-color); font-weight: 700; }
	.scenes .off { text-decoration: line-through; }
	.scenes i { display: inline-block; width: 0.375rem; height: 0.375rem; margin-left: 0.375rem; border-radius: 50%; background-color: var(--secondary-color); vertical-align: 0.125rem; }
	.stage { display: flex; flex: 1; align-items: center; justify-content: center; min-height: 0; overflow: hidden; }
	.foot { padding: 0.5rem 0.75rem; border-top: 1px solid var(--line-color); font-size: 0.8125rem; }
	.foot label { display: flex; align-items: center; gap: 0.5rem; min-width: 0; }
	.foot .field { max-width: 11rem; font-size: 0.8125rem; }
	.grid-size { margin-left: auto; white-space: nowrap; }

	/* Too narrow for three columns: the panels stand under the canvas. */
	.narrow { grid-template: 'middle middle' minmax(0, 1.4fr) 'left right' minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1.2fr); }
	.narrow.no-left { grid-template: 'middle' minmax(0, 1.4fr) 'right' minmax(0, 1fr) / minmax(0, 1fr); }
	.narrow.no-right { grid-template: 'middle' minmax(0, 1.4fr) 'left' minmax(0, 1fr) / minmax(0, 1fr); }
	.narrow.no-left.no-right { grid-template: 'middle' minmax(0, 1fr) / minmax(0, 1fr); }
	.narrow aside { border-top: 1px solid var(--line-color); }
	.narrow .grid-size { display: none; }
</style>
