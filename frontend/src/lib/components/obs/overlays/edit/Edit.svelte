<script lang="ts">
	import { goto } from '$app/navigation';
	import { currentOverlayEditor, electronEmitter, flows, isElectron, localEmitter, overlayClips, overlays, statsScene } from '$lib/utils/store.svelte';
	import Page from '$lib/components/Page.svelte';
	import BoardEdit from './BoardEdit.svelte';
	import ElementMenu from './ElementMenu.svelte';
	import ElementPanel from './ElementPanel.svelte';
	import EmbedModal from './EmbedModal.svelte';
	import LayerPanel from './LayerPanel.svelte';
	import ManyPanel from './ManyPanel.svelte';
	import LiveWindow, { keepLive, livePlace } from './LiveWindow.svelte';
	import PreviewModal from './PreviewModal.svelte';
	import ScenePanel from './ScenePanel.svelte';
	import ElementSelectModal from '../selector/ElementSelectModal.svelte';
	import { changeItem, changeLayers, changeScene, generateNewItem, getNewElementPayload, keepSelected, select, sendScene } from './OverlayHandler.svelte';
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
	import { elementName } from '$lib/utils/elementKind';
	import { toLayer, type Boxes } from '$lib/utils/arrange';
	import { stepInside } from '$lib/utils/grid';
	import { editorPath } from '$lib/utils/overlayPath';
	import { flowVideoKeys, sceneWarnings } from '$lib/utils/overlayWarnings';
	import type { GridContentItem, Layer } from '$lib/models/types/overlay';
	import { clamp, isEqual, pick } from 'lodash';
	import { MonitorSmartphone, PanelLeft, PanelRight, Redo2, Undo2 } from 'lucide-svelte';
	import { onDestroy, onMount, setContext } from 'svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// Layers left, the canvas in the middle, settings right. Every change is saved as it is made.
	interface Props {
		overlayId: string;
	}

	let { overlayId }: Props = $props();

	// "Show pressed" in the settings of a controller element.
	setContext(CONTROLLER_PREVIEW, controllerPreviewStore());

	onMount(() => $electronEmitter.emit('FlowsRequest')); // the warnings check the flows' video keys

	let known: string[] | undefined = $state.raw();
	const copy = () => {
		known = Object.keys($overlays);
		$electronEmitter.emit('OverlayDuplicate', overlayId);
	};

	const itemsOf = (live: LiveStatsScene) => $overlays[overlayId]?.[live]?.layers.flatMap((l) => l.items) ?? [];
	/** Where the selected elements stand, saved like the panels' settings: an older version that comes in doesn't undo a newer step. */
	const boxOf = (at: GridContentItem) => pick(at[COL], ['x', 'y', 'w', 'h']);
	function boxDraft(live: LiveStatsScene, ids: string[]) {
		let boxes: Record<string, ReturnType<typeof boxOf>> = {};
		const find = () => Object.fromEntries(itemsOf(live).filter((i) => ids.includes(i.id)).map((i) => [i.id, boxOf(i)]));
		const put = () => {
			for (const [id, box] of Object.entries(boxes)) changeItem(overlayId, live, id, (at) => ({ ...at, [COL]: { ...at[COL], ...box } }));
			return find();
		};
		const send = () => sendScene(overlayId, live);
		const draft = panelDraft(put, send, () => (boxes = {}), true); // refused when it would overlap another element
		return {
			incoming: () => {
				const now = find();
				if (Object.keys(now).length) draft.incoming(now);
			},
			step: (to: typeof boxes) => {
				boxes = to;
				draft.touch();
				draft.changed(to);
			},
		};
	}

	/** Move or resize the selected element. It stops at the edges. */
	function place(change: { x?: number; y?: number; w?: number; h?: number }) {
		if (!item || fixed) return;
		const box = { ...boxOf(item), ...change };
		box.w = clamp(box.w, MIN, 'w' in change ? COL - item[COL].x : COL);
		box.h = clamp(box.h, MIN, 'h' in change ? ROW - item[COL].y : ROW);
		box.x = clamp(box.x, 0, COL - box.w);
		box.y = clamp(box.y, 0, ROW - box.h);
		if (chosen.length > 1) {
			const all = itemsOf($statsScene).filter((i) => chosen.includes(i.id));
			const [right, down] = stepInside(all.map((i) => i[COL]), (change.x ?? item[COL].x) - item[COL].x, (change.y ?? item[COL].y) - item[COL].y);
			if (right || down) standing?.step(Object.fromEntries(all.map((i) => [i.id, { ...boxOf(i), x: i[COL].x + right, y: i[COL].y + down }])));
		} else if (!isEqual(box, boxOf(item))) standing?.step({ [item.id]: box });
	}
	/** The open scene's own tab: its settings, in place of the selected element's. */
	const pickScene = (live: LiveStatsScene) => (live === $statsScene ? select(layerIndex) : statsScene.set(live)); // only here: the stream stays as it is
	const saveScene = () => sendScene(overlayId, $statsScene);
	const duplicate = () => {
		if (!item || fixed) return;
		saveNow(); // Froggi copies what it has saved
		awaitNew(itemsOf($statsScene).filter((i) => chosen.includes(i.id)));
		$electronEmitter.emit('SceneItemDuplicate', overlayId, $statsScene, $state.snapshot(chosen));
	};
	/** Several lined up. One that comes onto another element goes on a layer above, as when it is dragged there. */
	const arrange = (boxes: Boxes) => {
		if (fixed) return;
		saveNow();
		changeLayers(overlayId, $statsScene, (layer) => (layer.items.some((at) => boxes[at.id]) ? { ...layer, items: layer.items.map((at) => (boxes[at.id] ? { ...at, [COL]: { ...at[COL], ...boxes[at.id] } } : at)) } : layer));
		saveScene();
	};
	/** What the scene had before these were pasted or duplicated: the copies are selected as soon as they are there, not what an AI adds in the same moment. */
	const awaitNew = (these: GridContentItem[]) => (before = { live: $statsScene, ids: itemsOf($statsScene).map((i) => i.id), kinds: these.map(kindOf), at: Date.now() });
	const kindOf = ({ elementId, [COL]: { w, h } }: GridContentItem) => `${elementId} ${w} ${h}`;
	let before: { live: LiveStatsScene; ids: string[]; kinds: string[]; at: number } | undefined;
	const copyItems = (cut: boolean) => {
		if (!item || (cut && fixed)) return;
		saveNow();
		$electronEmitter.emit('OverlayCopy', overlayId, $statsScene, $state.snapshot(chosen), cut);
		notifications.success(`${cut ? 'Cut' : 'Copied'}: ${chosen.length > 1 ? `${chosen.length} elements` : elementName(item)}`, 2000);
		if (!cut) return;
		// Gone here at once: one that is pasted right after it is a new one.
		const gone = [...chosen];
		changeLayers(overlayId, $statsScene, (layer) => ({ ...layer, items: layer.items.filter((at) => !gone.includes(at.id)) }));
		select(layerIndex);
	};
	const paste = (clipId?: string, at = layerIndex) => {
		if (fixed) return;
		if (!$overlayClips.length) return void notifications.info('Copy an element first.', 3000);
		saveNow();
		awaitNew(($overlayClips.find(({ id }) => id === clipId) ?? $overlayClips[0]).layers.flat());
		$electronEmitter.emit('OverlayPaste', overlayId, $statsScene, at, clipId, scene.layers[at]?.id);
	};
	const remove = () => {
		if (!item || fixed) return;
		saveNow();
		changeLayers(overlayId, $statsScene, (layer) => (layer.items.some((at) => chosen.includes(at.id)) ? { ...layer, items: layer.items.filter((at) => !chosen.includes(at.id)) } : layer));
		saveScene();
		select(layerIndex);
	};

	let menu: { x: number; y: number } | undefined = $state();
	const openMenu = (e: MouseEvent) => { if (!fixed || item) menu = { x: e.clientX, y: e.clientY }; };
	const moveTo = (to: number | 'new') => {
		if (!item || fixed) return;
		saveNow();
		changeScene(overlayId, $statsScene, ({ layers }) => ({ layers: toLayer(layers, chosen, to) }));
		saveScene();
	};

	let adding = $state(false);
	let picked: CustomElement | undefined = $state();
	function add(elementId: CustomElement) {
		picked = undefined;
		const layer = scene.layers[layerIndex];
		if (!layer) return;
		const next = fixTransition(generateNewItem(elementId, getNewElementPayload(elementId), layer.items, overlay.aspectRatio));
		if (next[COL].y + next[COL].h > ROW) {
			notifications.warning('This layer is full. Choose another layer or add a new one.', 5000);
			return;
		}
		changeLayers(overlayId, $statsScene, (at, i) => (i === layerIndex ? { ...at, items: [...at.items, next] } : at));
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

	let sharing = $state(false);
	let elsewhere = $state(false);
	const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
	/** Text fields keep their keys. A switch, a slider, a colour or a list has nothing to type: only its arrow keys. */
	const keeps = (e: KeyboardEvent) => {
		const field = (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]');
		return !!field && (!field.matches('[type="checkbox"], [type="range"], [type="color"], select') || !!ARROWS[e.key]);
	};
	/** Everything on the layer. */
	const selectLayer = () => {
		const [first, ...rest] = scene.layers[layerIndex]?.items ?? [];
		if (first) select(layerIndex, first.id, rest.map(({ id }) => id));
	};
	function onKeydown(e: KeyboardEvent) {
		if (e.altKey || document.querySelector('.dialog') || keeps(e)) return;
		const key = e.key.toLowerCase();
		if (e.ctrlKey || e.metaKey) {
			if (key === 'c' && getSelection()?.toString()) return; // words marked in the chat
			if (e.repeat && 'cxvd'.includes(key)) return e.preventDefault(); // held down: once
			if (key === 'z' || key === 'y') history(key === 'y' || e.shiftKey ? 'OverlayRedo' : 'OverlayUndo');
			else if (item && (key === 'c' || key === 'x')) copyItems(key === 'x');
			else if (key === 'v') paste();
			else if (item && key === 'd') duplicate();
			else if (key === 'a') selectLayer();
			else if (item && key === 'backspace') remove();
			else return;
		} else if (item && ARROWS[e.key]) {
			const [x, y] = ARROWS[e.key];
			const box = item[COL];
			place(e.shiftKey && chosen.length < 2 ? (x ? { w: box.w + x } : { h: box.h + y }) : x ? { x: box.x + x } : { y: box.y + y });
		} else if (item && (key === 'delete' || key === 'backspace')) remove();
		else if (item && key === 'escape' && !document.querySelector('.menu')) select(layerIndex); // an open menu closes first
		else return;
		e.preventDefault();
	}

	// Try it on a real game: the newest replay runs behind the canvas and drives the elements.
	let replay = $state(false);
	function toggleReplay() {
		replay = !replay;
		$electronEmitter.emit(replay ? 'SimulateGameStart' : 'SimulateGameEnd');
	}
	// Froggi says that it is over, or that a real game is played.
	const replayOver = () => (replay = false);
	onMount(() => void $localEmitter.on('SimulateGameEnd', replayOver));
	onDestroy(() => {
		saveNow();
		$localEmitter.off('SimulateGameEnd', replayOver);
		if (replay) $electronEmitter.emit('SimulateGameEnd');
		if (own.url) URL.revokeObjectURL(own.url);
	});

	// What stands behind the canvas while editing; never part of the overlay.
	let backdrop = $state('dark');
	let lastBackdrop = 'dark';
	let own = $state({ name: '', url: '' });
	let file: HTMLInputElement = $state()!;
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

	// The largest canvas of the overlay's shape that fits, beside or above the live preview as long as that stands in its own place.
	let board: BoardEdit | undefined = $state();
	let areaWidth = $state(0);
	let areaHeight = $state(0);
	let live = $state.raw(livePlace());
	let liveHeight = $state(0);
	let liveWidth = $state(0);

	// Folded panels stay folded.
	let panels: { left: boolean; right: boolean; only: boolean } = $state({ left: true, right: true, only: false, ...JSON.parse(localStorage.getItem('editorPanels') ?? '{}') });
	const fold = (side: 'left' | 'right') => (panels[side] = !panels[side]);
	watch(() => JSON.stringify(panels), (now) => localStorage.setItem('editorPanels', now));
	let editorWidth = $state(0);
	let overlay = $derived($overlays[overlayId]);
	let scene = $derived(overlay[$statsScene]);
	/** All that were selected. As one text: a new version of the scene is no other choice. */
	let picks = $derived([$currentOverlayEditor?.itemId, ...($currentOverlayEditor?.also ?? [])].filter(Boolean).join(' '));
	/** Those of them that are there, `item` first. */
	let chosenIds = $derived(picks.split(' ').filter((id) => scene?.layers.some((l) => l.items.some((i) => i.id === id))).join(' '));
	let chosen = $derived(chosenIds ? chosenIds.split(' ') : []);
	let itemId = $derived(chosen[0] ?? $currentOverlayEditor?.itemId);
	/** The selected element's own layer, also after Froggi moved it to a free one. */
	let itsLayer = $derived(scene?.layers.findIndex((l) => l.items.some((i) => i.id === itemId)) ?? -1);
	let layerIndex = $derived(itsLayer >= 0 ? itsLayer : clamp($currentOverlayEditor?.layerIndex ?? 0, 0, Math.max(0, (scene?.layers.length ?? 1) - 1)));
	let item = $derived(scene?.layers[layerIndex]?.items.find((i) => i.id === itemId));
	let boxes = $derived(Object.fromEntries((scene?.layers ?? []).flatMap((l) => l.items).filter((i) => chosen.includes(i.id)).map((i) => [i.id, boxOf(i)])));
	let warnings = $derived(sceneWarnings(scene, flowVideoKeys($flows)));
	// Froggi's examples can be looked at, not changed. A copy opens by itself as soon as it is there.
	let fixed = $derived(!!overlay.isDemo);
	let fresh = $derived(known && Object.keys($overlays).find((id) => !known?.includes(id)));
	let standing = $derived(picks ? boxDraft($statsScene, picks.split(' ')) : undefined);
	let picture = $derived(backdrop === 'own' ? own.url : HUD_REFERENCES.find((r) => r.id === backdrop) ? `/image/hud-references/${HUD_REFERENCES.find((r) => r.id === backdrop)?.image}` : '');
	let shape = $derived(overlay.aspectRatio ?? { width: 16, height: 9 });
	const widest = (wide: number, high: number) => Math.floor(Math.min(wide - 32, ((high - 32) * shape.width) / shape.height));
	/** With the space between it and the canvas. */
	let liveRoom = $derived(liveHeight + 12);
	let docked = $derived(live.open && !live.x && !live.y);
	let above = $derived(docked ? widest(areaWidth, areaHeight - liveRoom) : 0);
	let beside = $derived(docked ? widest(areaWidth - liveWidth - 12, areaHeight) : 0);
	let width = $derived(docked ? Math.max(above, beside) : widest(areaWidth, areaHeight));
	let height = $derived(Math.floor((width * shape.height) / shape.width));
	let narrow = $derived(editorWidth > 0 && editorWidth < 1000); // the chat is beside it, or a small window

	watch(() => $statsScene, () => select(0));
	/** The layer that is picked, as it was last. Its number changes when a layer comes or goes above it, as an AI makes them: it stays picked. Gone itself, the one
	 *  that took over what was on it. */
	let stood: { said: string; layer: Layer | undefined } | undefined;
	watch(() => [scene, $currentOverlayEditor], () => {
		const layers = scene?.layers ?? [], said = (at = 0) => `${$statsScene} ${at} ${itemId}`, at = $currentOverlayEditor?.layerIndex;
		let now = layerIndex;
		if (itsLayer < 0 && stood?.layer && stood.said === said(at)) {
			const { id, items } = stood.layer, same = layers.findIndex((l) => l.id === id);
			const took = same < 0 ? layers.findIndex((l) => l.items.some((i) => items.some((was) => was.id === i.id))) : same;
			if (took >= 0) now = took;
		}
		stood = { said: said(now), layer: layers[now] };
		// An AI deleted one of several: the others stay selected, with the step they were just moved.
		if (chosen.length && chosenIds !== picks) {
			standing?.incoming();
			select(now, itemId, chosen.slice(1));
		} else if (now !== at) keepSelected({ ...$currentOverlayEditor, layerIndex: now });
	});
	watch(() => fresh, (id) => { if (id) goto(editorPath(id, !!$isElectron)); });
	watch(() => [overlay, standing], () => { if (overlay) standing?.incoming(); });
	watch(() => scene, () => {
		if (!before || before.live !== $statsScene) return;
		const [first, ...rest] = itemsOf($statsScene).filter((i) => !before!.ids.includes(i.id) && before!.kinds.includes(kindOf(i)));
		if (!first && Date.now() - before.at < 3000) return;
		before = undefined;
		if (first) select(layerIndex, first.id, rest.map(({ id }) => id));
	});
	watch(() => picked, (kind) => { if (kind) add(kind); });
</script>

<svelte:window onkeydown={onKeydown} />

<Page title={overlay.title} fill>
	{#snippet actions()}
	
			<button class="btn btn-icon" title="Undo (Ctrl+Z)" aria-label="Undo" disabled={fixed} onclick={() => history('OverlayUndo')}><Undo2 size={16} /></button>
			<button class="btn btn-icon" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" disabled={fixed} onclick={() => history('OverlayRedo')}><Redo2 size={16} /></button>
			{#if $isElectron}<button class="btn" disabled={fixed} onclick={download}>Export</button>{/if}
			<button class="btn btn-main" onclick={() => (sharing = true)}>Add to OBS</button>
		
	{/snippet}

	{#if fixed}
		<div class="frame row"><span class="grow">An example from Froggi. Duplicate it to change it.</span><button class="btn btn-main" disabled={!!known} onclick={copy}>Duplicate</button></div>
	{/if}
	<div class="editor frame" class:narrow class:no-left={!panels.left} class:no-right={!panels.right} bind:clientWidth={editorWidth}>
		{#if panels.left}
			<aside class="left">
				<LayerPanel {overlay} {layerIndex} {itemId} {chosen} bind:only={panels.only} {warnings} {fixed} onmenu={openMenu} onpaste={(at) => paste(undefined, at)} />
				<div class="add"><button class="btn btn-main" disabled={fixed || !scene.layers.length} onclick={() => (adding = true)}>Add element</button></div>
			</aside>
		{/if}

		<div class="middle">
			<div class="tabs">
				<button class="fold" title={panels.left ? 'Hide the layers' : 'Show the layers'} aria-label="Layers" aria-pressed={panels.left} onclick={() => fold('left')}><PanelLeft size={16} /></button>
				<div class="scenes" role="tablist">
					{#each Object.values(LiveStatsScene) as live (live)}
						<button
							role="tab"
							aria-selected={$statsScene === live}
							class:off={!overlay[live]?.active}
							title={offText(overlay, live)}
							onclick={() => pickScene(live)}
							>{SCENE_NAMES[live]}{#if overlay[live]?.layers?.some((l) => l.items?.length)}<i></i>{/if}</button
						>
					{/each}
				</div>
				<button class="fold" title={panels.right ? 'Hide the settings' : 'Show the settings'} aria-label="Settings" aria-pressed={panels.right} onclick={() => fold('right')}><PanelRight size={16} /></button>
			</div>
			<!-- svelte-ignore a11y_no_static_element_interactions: a frame can begin beside the canvas too -->
			<div class="stage" style={!docked ? '' : above >= beside ? `padding-bottom:${liveRoom}px` : `padding-right:${liveWidth + 12}px`} bind:clientWidth={areaWidth} bind:clientHeight={areaHeight} onpointerdown={(e) => e.target === e.currentTarget && board?.press(e)}>
				{#if width > 0 && height > 0}
					<BoardEdit bind:this={board} {overlayId} {width} {height} {layerIndex} {itemId} {chosen} only={panels.only} {picture} light={backdrop === 'light'} showReplay={replay} onmenu={openMenu} />
				{/if}
			</div>
			<div class="foot">
				<button class="btn" aria-pressed={replay} title="Your newest replay runs behind the canvas and fills the elements" onclick={toggleReplay}>{replay ? 'Stop replay' : 'Run replay'}</button>
				<button class="btn" aria-pressed={live.open} title="The whole overlay, with a sample game" onclick={() => keepLive((live = { ...live, open: !live.open }))}>Live preview</button>
				<label title="Only while you edit">
					<span class="note">Background</span>
					<select class="field" bind:value={backdrop} onchange={pickBackdrop}>
						<option value="dark">Dark</option>
						<option value="light">Light</option>
						{#if own.url}<option value="own">{own.name}</option>{/if}
						<option value="file">Your own picture</option>
						<optgroup label="The game">
							{#each HUD_REFERENCES as { id, title } (id)}<option value={id}>{title}</option>{/each}
						</optgroup>
					</select>
				</label>
				<input type="file" accept=".jpg,.jpeg,.png,.gif,.svg,.webp" hidden bind:this={file} onchange={useFile} />
				<button class="btn btn-icon" title="Open on another screen" aria-label="Open on another screen" onclick={() => (elsewhere = true)}><MonitorSmartphone size={16} /></button>
				<span class="note grid-size">Grid {shape.width * 2} × {shape.height * 2}</span>
			</div>
		</div>

		{#if live.open}<LiveWindow {overlay} room={areaHeight} bind:place={live} bind:height={liveHeight} bind:width={liveWidth} />{/if}

		{#if panels.right}
			<aside class="right">
				<fieldset disabled={fixed}>
					{#if item && chosen.length > 1}
						<ManyPanel layers={scene.layers} {chosen} {boxes} onplace={arrange} onmove={moveTo} oncopy={copyItems} onduplicate={duplicate} onremove={remove} />
					{:else if item}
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

{#if menu}
	<ElementMenu {...menu} layers={scene?.layers ?? []} {item} {chosen} {fixed} onmove={moveTo} oncopy={copyItems} onpaste={(clipId) => paste(clipId)} onduplicate={duplicate} onremove={remove} onclose={() => (menu = undefined)} />
{/if}

<style>
	.editor { position: relative; display: grid; grid-template: 'left middle right' minmax(0, 1fr) / 14rem minmax(0, 1fr) 17.5rem; flex: 1; min-height: 0; overflow: hidden; }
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
	.stage { user-select: none; display: flex; flex: 1; align-items: center; justify-content: center; min-height: 0; overflow: hidden; }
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
