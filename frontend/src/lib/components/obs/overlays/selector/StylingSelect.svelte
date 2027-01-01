<script lang="ts">
	import { MINIGAME_BOX_ELEMENTS, MINIGAME_TEXT_ELEMENTS, STRIKE_TEXT_ELEMENTS, elementName } from '$lib/utils/elementKind';
	import { playerOptions, selectedPlayerOption } from '$lib/utils/playerVariants';
	import { stageLine } from '$lib/utils/viewer/stageLine';
	import { allPacks, DEFAULT_ASSET_PACK_ID } from '$lib/models/types/assetPack';
	import Select from '$lib/components/input/Select.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import type { ElementPayload, ElementTrigger, TriggerAnimation } from '$lib/models/types/overlay';
	import { Animation, StyleSetting } from '$lib/models/enum';
	import ColorInput from '$lib/components/input/ColorInput.svelte';
	import { CONTROLLER_STYLE_DEFAULTS } from '$lib/utils/controllerStyle';
	import { CONTROLLER_PREVIEW, type ControllerPreview } from '../element/controllerPreview';
	import { getContext } from 'svelte';
	import { CustomElement } from '$lib/models/constants/customElement';
	import CodeInput from '$lib/components/input/CodeInput.svelte';
	import ShadowSelect from './ShadowSelect.svelte';
	import BlurInput from './BlurInput.svelte';
	import { assetPacks, electronEmitter, flows, overlays, previewTestAnimation, sharedValues, statsScene } from '$lib/utils/store.svelte';
	import AnimationInput, { ANIMATION_NAMES } from '$lib/components/input/AnimationInput.svelte';
	import FontSelect from './FontSelect.svelte';
	import { getNewElementPayload } from '../edit/OverlayHandler.svelte';
	import Part from '../edit/Part.svelte';
	import NumberInput from '$lib/components/input/NumberInput.svelte';
	import { listOf, MAX_ROWS, rowsOf } from '$lib/utils/overlayRows';
	import { saveNow } from '../edit/panelDraft';
	import VisibilitySelect from './VisibilitySelect.svelte';
	import AnimationTriggerSelect from './AnimationTriggerSelect.svelte';
	import type { SelectedAnimationTriggerCondition } from '$lib/models/types/animationOption';
	import { COL, ELEMENT_TRANSITION_LIMIT } from '$lib/models/const';
	import { oldZoom } from '$lib/utils/pageZoom';
	import FileUpload from '$lib/components/input/FileUpload.svelte';
	import { page } from '$lib/utils/pageStore';
	import { flowVideoKeys, sceneWarnings } from '$lib/utils/overlayWarnings';
	import { textKey } from '$lib/utils/highlightReel';
	import KeyField from '$lib/components/flows/KeyField.svelte';
	import StateKeysModal from '$lib/components/flows/StateKeysModal.svelte';
	import { PLAIN_NAMES, type KeyNames } from '$lib/components/flows/keyText';
	import { resolveIndexKey } from '$lib/utils/flowList';
	import { sharedTokens } from '$lib/utils/sharedValues';
	import WarningList from '../WarningList.svelte';
	import { SELF, activeTriggers, elementTriggerKey, triggerAnimations } from '$lib/utils/elementTriggers';
	import { STAGE_BEHIND, STAGE_VIEWS, TRIGGER_CLICKS, getDefaultAnimations, CHARACTERS } from '$lib/utils/overlayElementDefaults';
	import { clamp, cloneDeep, omit, pick } from 'lodash';
	import { AlignCenter, AlignLeft, AlignRight, Plus } from 'lucide-svelte';
	import { watch } from '$lib/utils/watch.svelte';

	/** Every setting of an element but its place, in groups. Which groups there are depends on the kind of element. */
	interface Props {
		selectedItemId: string;
		selectedElementId: number;
		payload: ElementPayload;
	}

	let { selectedItemId, selectedElementId = $bindable(), payload = $bindable() }: Props = $props();

	const isStringSettings = (elementId: number) =>
		(elementId >= 4000 && elementId < 6000) || elementId === CustomElement.CustomString || elementId === CustomElement.FlowText || MINIGAME_TEXT_ELEMENTS.has(elementId) || STRIKE_TEXT_ELEMENTS.has(elementId);
	// Plain stage images for striking overlays (7600–7699) style like images.
	const isStrikeStageImage = (elementId: number) => elementId >= 7600 && elementId < 7700;
	const isBoxSettings = (elementId: number) =>
		(elementId >= 7000 && elementId < 8000 && !isStrikeStageImage(elementId) && !STRIKE_TEXT_ELEMENTS.has(elementId)) || elementId === CustomElement.CustomBox || MINIGAME_BOX_ELEMENTS.has(elementId);
	const isImageSettings = (elementId: number) =>
		(elementId >= 6000 && elementId < 7000) ||
		isStrikeStageImage(elementId) ||
		elementId === CustomElement.CustomImage ||
		elementId === CustomElement.SlippiRankCurrentPlayerRatingGraph;
	const isCustomBoxSettings = (elementId: number) => elementId >= 3000 && elementId < 4000;
	const isCustomImageSettings = (elementId: number) => elementId >= 2000 && elementId < 3000;
	const isCustomStringSettings = (elementId: number) => elementId >= 1000 && elementId < 2000;

	const getSettingsType = (elementId: number): StyleSetting | undefined => {
		if (isStringSettings(elementId) || isCustomStringSettings(elementId)) return StyleSetting.StringSettings;
		if (isBoxSettings(elementId) || isCustomBoxSettings(elementId)) return StyleSetting.BoxSettings;
		if (isImageSettings(elementId) || isCustomImageSettings(elementId)) return StyleSetting.ImageSettings;
	};

	// ---- Another kind of element: text settings mean nothing on a box, so those start fresh
	let prevSelectedElementId = selectedElementId;
	/** Only a character has a close-up. */
	const withoutCloseUp = () => {
		if (!isPackCharacter && payload?.image?.objectFit === 'crop') payload.image.objectFit = 'contain';
	};
	function updateStyle() {
		if (getSettingsType(selectedElementId) === getSettingsType(prevSelectedElementId)) return withoutCloseUp();
		payload = getNewElementPayload(selectedElementId);
		prevSelectedElementId = selectedElementId;
	}

	const pickPlayer = (value: string) => {
		const choice = playerChoices.find((o) => o.value === value);
		if (!choice) return;
		payload.playerSlot = choice.slot;
		prevSelectedElementId = choice.elementId;
		selectedElementId = choice.elementId;
	};

	// ---- Content
	// Media element (2100): payload.video {source, key, file, fit, volume}; older ones: payload.highlight {key, sound}.
	type MediaSettings = { source?: 'key' | 'file'; key?: string; file?: string; fit?: 'cover' | 'contain'; volume?: number };
	const setMedia = (patch: MediaSettings) => (payload.video = { key: 'game', volume: 0, ...media, ...patch });
	const RPS_HANDS: { value: 'rock' | 'paper' | 'scissors'; label: string }[] = [
		{ value: 'rock', label: 'Rock' },
		{ value: 'paper', label: 'Paper' },
		{ value: 'scissors', label: 'Scissors' },
	];
	const PICTURES = ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'];
	const setRows = (what: 'rows' | 'columns', field: HTMLInputElement) => {
		if (!lines) return;
		const number = clamp(Math.round(field.valueAsNumber || lines[what]), 1, Number(field.max));
		field.value = String(number);
		if (number === lines[what]) return;
		saveNow(); // Froggi changes the lines of what it has saved
		lines[what] = number;
		$electronEmitter.emit('OverlayRows', $page.params.overlay, $statsScene, selectedItemId, lines.rows, lines.columns);
	};
	/** They draw the game: the players, what they hold and what they do. */
	const GAME_VIEWS = [CustomElement.HighlightReplay, CustomElement.InGameLiveCamera, CustomElement.MinigameFriendLiveGame];
	let drawsGame = $derived(GAME_VIEWS.includes(selectedElementId) || (selectedElementId === CustomElement.InGamePlayerRadar && payload?.players === 'characters'));
	const controllerPreview = getContext<ControllerPreview | undefined>(CONTROLLER_PREVIEW);

	const ALIGN = [
		{ value: 'justify-start', label: 'Left', icon: AlignLeft },
		{ value: 'justify-center', label: 'Center', icon: AlignCenter },
		{ value: 'justify-end', label: 'Right', icon: AlignRight },
	];
	const SIDES = [
		{ key: 'borderLeft', label: 'L' },
		{ key: 'borderTop', label: 'T' },
		{ key: 'borderRight', label: 'R' },
		{ key: 'borderBottom', label: 'B' },
	] as const;

	// ---- Animations: 1 = payload.animationTrigger, 2… = payload.extraAnimationTriggers.
	// Each has its own in/out and triggers; a trigger belongs to one animation only.
	let animIndex = $state(0);
	const addAnimation = () => {
		const next: TriggerAnimation = { in: getDefaultAnimations(), out: getDefaultAnimations(), selectedOptions: {} as SelectedAnimationTriggerCondition, elementTriggers: [] };
		payload.extraAnimationTriggers = [...(payload.extraAnimationTriggers ?? []), next];
		animIndex = animations.length - 1;
	};
	const removeAnimation = () => {
		if (animIndex === 0) return;
		payload.extraAnimationTriggers = (payload.extraAnimationTriggers ?? []).filter((_, i) => i !== animIndex - 1);
		animIndex = 0;
	};
	const handleTriggerUpdate = (triggers: { selectedOptions: SelectedAnimationTriggerCondition; elementTriggers: ElementTrigger[] }) => {
		const t = triggerAnimations(payload)[animIndex];
		if (!t) return;
		Object.assign(t, triggers);
	};
	const namesOf = (list: TriggerAnimation[]) =>
		[...new Set(list.flatMap((t) => [t.in, t.out]).filter((a) => a && a.type !== Animation.None).map((a) => ANIMATION_NAMES[a.type] ?? a.type))].join(', ');
	/** Plays on the canvas. */
	const test = (only: 'shown' | 'trigger') => previewTestAnimation.set({ n: Date.now(), overlayId: $page.params.overlay, itemId: selectedItemId, only });

	/** What the flows have to offer, as suggestions for the field. */
	const keysOf = (kind: 'media' | 'replay' | 'text', filled: typeof filledKeys) => [...filled.keys()].filter((key) => key.startsWith(`${kind}:`)).map((key) => key.slice(kind.length + 1));

	// ---- Saved style: one per scene and kind of element. What the element shows is not part of it.
	const CONTENT = ['string', 'text', 'url', 'video', 'highlight', 'replay', 'playerSlot', 'row', 'assetPack', 'rpsIcons', 'description', 'effectColors', 'players', 'stageBehind', 'camera', 'sound'];
	const saveStyle = () => {
		// Your own font belongs to this element, so it stays here.
		const family = payload.font.family === selectedItemId ? undefined : payload.font.family;
		savedStyle = cloneDeep({ ...omit(payload, CONTENT), image: omit(payload.image, ['src', 'name']), font: { family } }) as unknown as ElementPayload;
		localStorage.setItem(styleKey, JSON.stringify(savedStyle));
		notifications.success('Style saved. You can use it on another element of this kind.', 3000);
	};
	const useStyle = () => {
		if (!savedStyle) return;
		payload = {
			...payload,
			...omit(cloneDeep(savedStyle), CONTENT), // older ones have it
			...pick(payload, CONTENT),
			image: { ...savedStyle.image, ...pick(payload.image, ['src', 'name']) },
			font: { ...payload.font, family: savedStyle.font?.family ?? payload.font.family },
			controller: savedStyle.controller && { shape: payload.controller?.shape, ...savedStyle.controller }, // an A button's style has none
		};
		withoutCloseUp();
	};
	// ---- What kind of element it is
	let customStringSettings = $derived(isCustomStringSettings(selectedElementId));
	let customImageSettings = $derived(isCustomImageSettings(selectedElementId));
	let stringSettings = $derived(isStringSettings(selectedElementId));
	let imageSettings = $derived(isImageSettings(selectedElementId));
	let boxSettings = $derived(isBoxSettings(selectedElementId));
	let isPackCharacter = $derived(CHARACTERS.has(selectedElementId));
	let rpsIconSettings = $derived(selectedElementId === CustomElement.StrikeRpsPlayer1Icon || selectedElementId === CustomElement.StrikeRpsPlayer2Icon);
	let controllerSettings = $derived(selectedElementId >= 3100 && selectedElementId < 3170);
	let isTriggerBar = $derived(selectedElementId >= 3150 && selectedElementId < 3160);
	let isStick = $derived(selectedElementId >= 3160 && selectedElementId < 3170);
	let customPercentSettings = $derived(selectedElementId >= 1007 && selectedElementId <= 1012);
	let percentSettings = $derived(customPercentSettings || (selectedElementId >= 1001 && selectedElementId <= 1006) || (selectedElementId >= 1013 && selectedElementId <= 1015));
	// Player (utils/playerVariants): the players this element exists for and the second players in doubles.
	// Picking one switches the element id (and the doubles slot), the styling stays.
	let playerChoices = $derived(playerOptions(selectedElementId));
	let playerChoice = $derived(selectedPlayerOption(selectedElementId, payload?.playerSlot));
	let media = $derived((payload?.video ?? (payload?.highlight ? { key: payload.highlight.key, volume: payload.highlight.sound ? 100 : 0 } : {})) as MediaSettings);
	// A line of a list: which one, and how many there are.
	let list = $derived(listOf({ elementId: selectedElementId, data: payload }));
	let lines = $derived(list ? rowsOf($overlays[$page.params.overlay]?.[$statsScene]?.layers ?? [], list) : null);
	/** What it draws them in as long as nobody chose a color. */
	let stageColor = $derived(stageLine(payload?.css?.stroke, selectedElementId === CustomElement.HighlightReplay && !payload?.stageBehind ? '#450d21' : '#ffffff'));
	let hasContent =
		$derived(playerChoices.length > 0 ||
		!!list ||
		isPackCharacter ||
		rpsIconSettings ||
		[CustomElement.CustomString, CustomElement.FlowText, CustomElement.CustomBoxIframe, CustomElement.CustomImage, CustomElement.PostGameHighlightVideo, ...STAGE_VIEWS].includes(selectedElementId));
	let fontName = $derived({ [selectedItemId]: 'Your own', default: '' }[payload.font.family ?? 'default'] ?? payload.font.family ?? '');
	let animations = $derived(triggerAnimations(payload));
	let currentAnimation = $derived(animations[animIndex]);
	let takenByOthers = $derived(new Set(
		animations.filter((_, i) => i !== animIndex).flatMap((t) => [...activeTriggers(t.selectedOptions), ...(t.elementTriggers ?? []).map(elementTriggerKey)]),
	));
	// Elements a trigger can watch: this one, then every other element of the scene.
	let overlay = $derived($overlays[$page.params.overlay]);
	let scene = $derived(overlay?.[$statsScene]);
	let filledKeys = $derived(flowVideoKeys($flows));
	// A text can hold the values of the page Values.
	let textField: KeyField = $state()!;
	let valuesOpen = $state(false);
	let valueNames: KeyNames = $derived.by(() => {
		const tokens = sharedTokens($sharedValues);
		return {
			...PLAIN_NAMES,
			known: (key) => resolveIndexKey(key, tokens) in tokens,
			keyOf: (name) => Object.keys(tokens).find((key) => PLAIN_NAMES.label(key).toLowerCase() === name.toLowerCase()),
		};
	});
	let itemWarnings = $derived(sceneWarnings(scene, filledKeys)[selectedItemId] ?? []);
	let triggerElements = $derived([
		{ value: SELF, label: 'This element' },
		...(scene?.layers ?? []).flatMap((layer, i) =>
			(layer.items ?? []).filter((item) => item.id !== selectedItemId).map((item) => ({ value: item.id, label: `${elementName(item)} (${layer.title || `Layer ${i + 1}`})` })),
		),
	]);
	let box = $derived(scene?.layers.flatMap((layer) => layer.items ?? []).find((item) => item.id === selectedItemId)?.[COL]);
	let zoom = $derived(payload.zoom ?? (box ? oldZoom(box, overlay.aspectRatio) : 100));
	let styleKey = $derived(`${$statsScene}-${getSettingsType(selectedElementId)}`);
	let savedStyle: ElementPayload | null = $derived(JSON.parse(localStorage.getItem(styleKey) ?? 'null'));

	// ---- Fields older elements don't have yet
	// What this kind of element needs and an older one doesn't have.
	watch(() => [selectedElementId, payload] as const, () => {
		updateStyle();
		if (!payload) return;
		if (isPackCharacter && !payload.assetPack) payload.assetPack = DEFAULT_ASSET_PACK_ID;
		if ((imageSettings || customImageSettings) && !payload.colorOverlay) payload.colorOverlay = { enabled: false, color: '#ffffff', strength: 100 };
		if (controllerSettings && (!payload.controller || payload.controller.fillPressed === undefined))
			payload.controller = { ...CONTROLLER_STYLE_DEFAULTS, ...(payload.controller ?? {}) };
	});
	watch(() => animations.length, (length) => {
		if (animIndex >= length) animIndex = 0;
	});
</script>

{#if itemWarnings.length}<div class="warnings"><WarningList warnings={itemWarnings} /></div>{/if}

{#if hasContent}
	<Part name="Content" value={playerChoices.find((o) => o.value === playerChoice)?.label ?? ''} open>
		{#if selectedElementId === CustomElement.CustomString}
			<div class="prop"><span>Text</span><KeyField bind:this={textField} bind:value={payload.string} names={valueNames} placeholder="Your text" /></div>
			<button class="btn-quiet self-start" onclick={() => (valuesOpen = true)}>Insert a value</button>
			<StateKeysModal bind:open={valuesOpen} sharedOnly names={valueNames} onpick={(key) => textField.field.insert(key)} onclose={() => textField.field.focus()} />
		{:else if selectedElementId === CustomElement.FlowText}
			<label class="prop"><span>Named</span><input class="field" list="text-keys" value={textKey(payload.text?.key)} onchange={(e) => (payload.text = { key: textKey(e.currentTarget.value) })} /></label>
			<datalist id="text-keys">{#each keysOf('text', filledKeys) as key}<option value={key}></option>{/each}</datalist>
			<label class="prop"><span>Until then</span><input class="field" type="text" placeholder="Nothing" bind:value={payload.string} /></label>
		{:else if selectedElementId === CustomElement.CustomBoxIframe}
			<!-- An alert box's address is a key to it: painted over in pictures. -->
			<label class="prop"><span>Web page</span><input class="field" type="text" placeholder="https://" data-secret bind:value={payload.url} /></label>
			<NumberInput label="Zoom, %" min={10} max={500} step={10} value={zoom} onchange={(zoom) => (payload.zoom = zoom)} />
			<label class="prop"><span>Sound</span><input type="checkbox" class="switch" checked={payload.sound !== false} onchange={(e) => (payload.sound = e.currentTarget.checked)} /></label>
			{#if payload.sound === false}<p class="note">In OBS, use its audio mixer.</p>{/if}
		{:else if selectedElementId === CustomElement.PostGameHighlightVideo}
			<div class="choices">
				<button class="choice" aria-pressed={media.source !== 'file'} onclick={() => setMedia({ source: 'key' })}>From a flow</button>
				<button class="choice" aria-pressed={media.source === 'file'} onclick={() => setMedia({ source: 'file' })}>A file</button>
			</div>
			{#if media.source === 'file'}
				<FileUpload
					fileName={`${selectedItemId}-media`}
					directory="image"
					label="File"
					acceptedExtensions={['mp4', 'webm', 'jpg', 'jpeg', 'png', 'gif', 'webp']}
					onchange={(file) => setMedia({ file })}
				/>
				{#if !media.file}<p class="note">A picture, or a video up to 50 MB</p>{/if}
			{:else}
				<label class="prop"><span>Named</span><input class="field" list="media-keys" value={media.key ?? 'game'} onchange={(e) => setMedia({ key: e.currentTarget.value.trim() || 'game' })} /></label>
				<datalist id="media-keys">{#each keysOf('media', filledKeys).filter((name) => !name.includes(',')) as key}<option value={key}></option>{/each}</datalist>
			{/if}
			<label class="prop">
				<span>Fit</span>
				<select class="field" value={media.fit ?? 'cover'} onchange={(e) => setMedia({ fit: e.currentTarget.value === 'contain' ? 'contain' : 'cover' })}>
					<option value="cover">Fill, crop the rest</option>
					<option value="contain">Whole picture</option>
				</select>
			</label>
			<label class="prop">
				<span>Volume</span>
				<span class="slider"><input type="range" min="0" max="100" step="5" value={media.volume ?? 0} oninput={(e) => setMedia({ volume: Number(e.currentTarget.value) })} /><span class="note">{media.volume ?? 0}</span></span>
			</label>
		{:else if selectedElementId === CustomElement.HighlightReplay}
			<label class="prop">
				<span>List</span>
				<input class="field" list="flow-lists" value={payload.replay?.list ?? 'slippiReplayHighlights'} onchange={(e) => (payload.replay = { list: e.currentTarget.value.trim() || 'slippiReplayHighlights' })} />
			</label>
			<datalist id="flow-lists">{#each keysOf('replay', filledKeys) as key}<option value={key}></option>{/each}</datalist>
			<Select label="Camera" selected={payload.camera ?? 'players'} onchange={(camera) => (payload.camera = camera)}>
				<option value="players">Follows the players</option>
				<option value="stage">Whole stage</option>
			</Select>
		{:else if selectedElementId === CustomElement.CustomImage}
			<FileUpload fileName={selectedItemId} directory="image" label="Picture" acceptedExtensions={[...PICTURES, 'mp4', 'webm']} onchange={(name) => (payload.image.name = name)} />
		{/if}
		{#if selectedElementId === CustomElement.InGamePlayerRadar}
			<Select label="Players" selected={payload.players ?? 'dots'} onchange={(players) => (payload.players = players)}>
				<option value="dots">Dots</option>
				<option value="characters">Characters</option>
			</Select>
		{/if}
		{#if drawsGame}
			<Select label="Items and effects" selected={payload.effectColors ?? 'player'} onchange={(colors) => (payload.effectColors = colors)}>
				<option value="player">Player's color</option>
				<option value="own">Own colors</option>
			</Select>
		{/if}
		{#if STAGE_VIEWS.has(selectedElementId)}
			<ColorInput label="Stage" value={stageColor} onchange={(color) => (payload.css.stroke = color)} />
			{#if selectedElementId === CustomElement.InGamePlayerRadar}
				<NumberInput label="Line size" step={0.1} bind:value={payload.css.strokeWidth} />
			{/if}
			{#if selectedElementId === CustomElement.InGamePlayerRadar && !drawsGame}
				<NumberInput label="Dot size" min={2} max={40} value={payload.dotSize ?? 5} onchange={(size) => (payload.dotSize = size)} />
			{/if}
			{#if STAGE_BEHIND.has(selectedElementId)}
				<label class="prop"><span>Blurred stage behind</span><input type="checkbox" class="switch" checked={!!payload.stageBehind} onchange={(e) => (payload.stageBehind = e.currentTarget.checked)} /></label>
			{/if}
		{/if}
		{#if playerChoices.length}
			<Select label="Player" selected={playerChoice} onchange={pickPlayer}>
				{#each playerChoices as choice (choice.value)}<option value={choice.value}>{choice.label}</option>{/each}
			</Select>
		{/if}
		{#if drawsGame}<p class="note">Characters drawn with <a class="underline" href="https://slippilab.com" target="_blank" rel="noopener">SlippiLab</a></p>{/if}
		{#if list}
			<NumberInput label="Row" min={1} max={MAX_ROWS} value={payload.row ?? 1} onchange={(row) => (payload.row = Math.round(row))} />
			<p class="note">{list}</p>
			{#if lines}
				<div class="prop">
					<span>The list</span>
					<div class="insets">
						<!-- Not while typing: the 1 of 16 would leave one line. -->
						<label class="inset" title="How many lines it has"><span>Rows</span><input type="number" min="1" max={MAX_ROWS} value={lines.rows} onchange={(e) => setRows('rows', e.currentTarget)} /></label>
						<label class="inset" title="How many columns they stand in"><span>Columns</span><input type="number" min="1" max="4" value={lines.columns} onchange={(e) => setRows('columns', e.currentTarget)} /></label>
					</div>
				</div>
			{/if}
		{/if}
		{#if isPackCharacter}
			<Select label="Pictures" bind:selected={payload.assetPack}>
				{#each allPacks($assetPacks) as pack (pack.id)}<option value={pack.id}>{pack.title}</option>{/each}
			</Select>
			<Select label="Show" bind:selected={payload.image.objectFit}>
				<option value="crop">Close-up</option>
				<option value="contain">Whole picture</option>
				<option value="cover">Fill, crop the rest</option>
			</Select>
			<a class="note underline" href="/obs/overlay/assets">Your asset packs</a>
		{/if}
		{#if rpsIconSettings}
			<Select label="Look" selected={payload.rpsIconStyle ?? 'outline'} onchange={(look) => (payload.rpsIconStyle = look)}>
				<option value="outline">Outline</option>
				<option value="color">Colored</option>
			</Select>
			{#if (payload.rpsIconStyle ?? 'outline') === 'outline'}<ColorInput bind:valueConcat={payload.css.color} opacity />{/if}
			{#each RPS_HANDS as { value, label } (value)}
				<div class="hand">
					<FileUpload fileName={`${selectedItemId}-${value}`} directory="image" {label} acceptedExtensions={PICTURES} onchange={(name) => (payload.rpsIcons = { ...payload.rpsIcons, [value]: name })} />
					{#if payload.rpsIcons?.[value]}
						<button class="btn-quiet" onclick={() => (payload.rpsIcons = { ...payload.rpsIcons, [value]: undefined })}>Use Froggi's</button>
					{/if}
				</div>
			{/each}
		{/if}
	</Part>
{/if}

{#if stringSettings || customStringSettings}
	<Part name="Text" value={fontName} open>
		<FontSelect bind:font={payload.font} fontId={selectedItemId} />
		{#if stringSettings}<ColorInput bind:valueConcat={payload.css.color} opacity />{/if}
		{#if percentSettings}
			<ColorInput label="At 0%" bind:value={payload.percent.startColor} />
			<ColorInput label="At 300%" bind:value={payload.percent.endColor} />
		{/if}
		{#if stringSettings || percentSettings}
			{@const align = percentSettings ? (payload.percent.align ?? 'justify-end') : (payload.class.alignment ?? 'justify-center')}
			<div class="prop">
				<span>Align</span>
				<div class="choices">
					{#each ALIGN as { value, label, icon } (value)}
						{@const SvelteComponent = icon}
						<button class="choice" title={label} aria-label={label} aria-pressed={align === value} onclick={() => (percentSettings ? (payload.percent.align = value) : (payload.class.alignment = value))}><SvelteComponent size={16} /></button>
					{/each}
				</div>
			</div>
			<NumberInput label="Spacing" min={-50} max={200} value={payload.letterSpacing ?? 0} onchange={(percent) => (payload.letterSpacing = percent)} />
		{/if}
		{#if stringSettings}
			<label class="prop"><span>Capitals</span><input type="checkbox" class="switch" checked={!!payload.capitals} onchange={(e) => (payload.capitals = e.currentTarget.checked)} /></label>
		{/if}
		{#if stringSettings || percentSettings}
			<ColorInput label="Outline" bind:valueConcat={payload.textStroke.color} opacity />
			<NumberInput label="Outline size" step={0.1} bind:value={payload.textStroke.size} />
		{/if}
	</Part>
{/if}

{#if imageSettings || customImageSettings}
	<Part name="Image" open>
		{#if imageSettings}
			{#if !isPackCharacter}
				<Select label="Fit" bind:selected={payload.image.objectFit}>
					<option value="contain">Whole picture</option>
					<option value="cover">Fill, crop the rest</option>
				</Select>
			{/if}
			<div class="prop">
				<span>Align</span>
				<div class="choices">
					{#each ALIGN as { value, label, icon } (value)}
						{@const SvelteComponent_1 = icon}
						<button class="choice" title={label} aria-label={label} aria-pressed={(payload.class.alignment ?? 'justify-center') === value} onclick={() => (payload.class.alignment = value)}><SvelteComponent_1 size={16} /></button>
					{/each}
				</div>
			</div>
		{/if}
		{#if payload.colorOverlay}
			<label class="prop">
				<span>One color</span><input type="checkbox" class="switch" bind:checked={payload.colorOverlay.enabled} />
			</label>
			{#if payload.colorOverlay.enabled}
				<ColorInput bind:value={payload.colorOverlay.color} />
				<NumberInput label="Strength, %" bind:value={payload.colorOverlay.strength} />
			{/if}
		{/if}
	</Part>
{/if}

{#if controllerSettings && payload.controller}
	<Part name="Controller" open>
		{#if controllerPreview}
			<label class="prop"><span>Show pressed</span><input type="checkbox" class="switch" bind:checked={$controllerPreview} /></label>
		{/if}
		{#if TRIGGER_CLICKS.has(selectedElementId)}
			<Select label="Shape" selected={payload.controller.shape ?? 'shoulder'} onchange={(shape) => (payload.controller!.shape = shape)}>
				<option value="circle">Circle</option>
				<option value="shoulder">Shoulder button</option>
			</Select>
		{/if}
		{#if isTriggerBar}
			<!-- The analog L/R bar: its frame and corners are in Box, its track is the box's background. -->
			<ColorInput label="Bar" bind:valueConcat={payload.controller.fillPressed} opacity />
		{:else}
			<ColorInput label="Outline" bind:valueConcat={payload.controller.outline} opacity />
			{#if !isStick}<ColorInput label="Pressed" bind:valueConcat={payload.controller.outlinePressed} opacity />{/if}
			<NumberInput label="Outline size" max={20} step={0.5} bind:value={payload.controller.width} />
			<ColorInput label="Fill" bind:valueConcat={payload.controller.fill} opacity />
			{#if !isStick}<ColorInput label="Pressed" bind:valueConcat={payload.controller.fillPressed} opacity />{/if}
		{/if}
	</Part>
{/if}

<Part name="Box">
	<ColorInput label="Background" bind:valueConcat={payload.css.background} opacity />
	<ColorInput label="Border" bind:valueConcat={payload.css.borderColor} opacity />
	<div class="prop">
		<span class="note">Border size</span>
		<div class="insets">
			{#each SIDES as { key, label } (key)}
				<NumberInput inset {label} step={0.1} value={parseFloat(payload.css[key] ?? '') || 0} bind:valueConcat={payload.css[key]} stringFormat={'{0}rem solid'} />
			{/each}
		</div>
	</div>
	<Select label="Corners" bind:selected={payload.class.rounded}>
		<option value="">Square</option>
		<option value="rounded-sm">Small</option>
		<option value="rounded-md">Medium</option>
		<option value="rounded-lg">Large</option>
		<option value="rounded-full">Round</option>
	</Select>
</Part>

<Part name="Turn and flip" value={payload.transform.rotate ? `${payload.transform.rotate}°` : ''}>
	<div class="prop">
		<span>Turn, °</span>
		<span class="slider">
			<input type="range" min="-180" max="180" aria-label="Turn" bind:value={payload.transform.rotate} />
			<NumberInput inset min={-180} max={180} bind:value={payload.transform.rotate} />
		</span>
	</div>
	<Select label="Flip" bind:selected={payload.transform.scale}>
		<option value="1, 1">No</option>
		<option value="-1, 1">Left to right</option>
		<option value="1, -1">Upside down</option>
		<option value="-1, -1">Both</option>
	</Select>
	<div class="prop">
		<span>Shift</span>
		<div class="insets">
			<NumberInput inset label="X" min={-100} step={0.1} bind:value={payload.transform.translate.x} />
			<NumberInput inset label="Y" min={-100} step={0.1} bind:value={payload.transform.translate.y} />
		</div>
	</div>
</Part>

<Part name="Opacity, blur and shadow" value={[(payload.css.opacity ?? 1) < 1 && `${Math.round((payload.css.opacity ?? 1) * 100)}%`, payload.blur && `${payload.blur} px`].filter(Boolean).join(', ')}>
	<label class="prop">
		<span>Opacity</span>
		<span class="slider"><input type="range" min="0" max="1" step="0.01" bind:value={payload.css.opacity} /><span class="note">{Math.round((payload.css.opacity ?? 1) * 100)}%</span></span>
	</label>
	<BlurInput value={payload.blur} onchange={(blur) => (payload.blur = blur)} />
	<ShadowSelect bind:value={payload.shadow} />
</Part>

<Part name="Shown when" value={payload.visibility.selectedOptions.length ? `${payload.visibility.selectedOptions.length} condition${payload.visibility.selectedOptions.length > 1 ? 's' : ''}` : 'Always'}>
	<VisibilitySelect conditions={payload.visibility.selectedOptions} onupdate={(conditions) => (payload.visibility.selectedOptions = conditions)} />
	{#if payload.visibility.selectedOptions.length}
		<AnimationInput bind:animation={payload.visibility.in} label="Comes in" max={ELEMENT_TRANSITION_LIMIT} />
		<AnimationInput bind:animation={payload.visibility.out} label="Goes out" max={ELEMENT_TRANSITION_LIMIT} />
		<button class="btn" onclick={() => test('shown')}>Test animation</button>
	{/if}
</Part>

<Part name="Animations" value={customPercentSettings ? 'Built in' : namesOf(animations) || 'None'}>
	{#if customPercentSettings}
		<p class="note">This percent shakes by itself when it changes.</p>
	{:else}
		<div class="choices">
			{#each animations as _, i}
				<button class="choice" aria-pressed={animIndex === i} onclick={() => (animIndex = i)}>{animations.length > 1 ? i + 1 : 'Animation'}</button>
			{/each}
			<button class="choice" title="Another animation that plays at other moments" aria-label="Add an animation" onclick={addAnimation}><Plus size={14} /></button>
			{#if animIndex > 0}<button class="choice" onclick={removeAnimation}>Remove {animIndex + 1}</button>{/if}
		</div>
		{#key animIndex}
			{#if currentAnimation}
				<AnimationTriggerSelect
					selectedOption={currentAnimation.selectedOptions}
					elementTriggers={currentAnimation.elementTriggers ?? []}
					taken={takenByOthers}
					elements={triggerElements}
					onupdate={handleTriggerUpdate}
				/>
			{/if}
			{#if animIndex === 0}
				<AnimationInput bind:animation={payload.animationTrigger.out} label="Goes out" max={ELEMENT_TRANSITION_LIMIT} />
				<AnimationInput bind:animation={payload.animationTrigger.in} label="Comes back" max={ELEMENT_TRANSITION_LIMIT} allowCount />
			{:else}
				{#each payload.extraAnimationTriggers ?? [] as extra, i}
					{#if i + 1 === animIndex}
						<AnimationInput bind:animation={extra.out} label="Goes out" max={ELEMENT_TRANSITION_LIMIT} />
						<AnimationInput bind:animation={extra.in} label="Comes back" max={ELEMENT_TRANSITION_LIMIT} allowCount />
					{/if}
				{/each}
			{/if}
		{/key}
	{/if}
	<button class="btn" onclick={() => test('trigger')}>Test animation</button>
</Part>

<Part name="Own CSS" value={payload.advancedStyling ? 'On' : 'Off'}>
	<label class="prop"><span>Use it</span><input type="checkbox" class="switch" bind:checked={payload.advancedStyling} /></label>
	{#if payload.advancedStyling}
		{#if stringSettings || imageSettings}<CodeInput bind:value={payload.css.customParent} label="Around it (width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;)" />{/if}
		{#if boxSettings || imageSettings}<CodeInput bind:value={payload.css.customBox} label="Box (width: 100%; height: 100%;)" />{/if}
		{#if stringSettings}<CodeInput bind:value={payload.css.customText} label="Text" />{/if}
		{#if imageSettings}<CodeInput bind:value={payload.css.customImage} label="Image (width: 100%; height: 100%; object-fit: contain;)" />{/if}
	{/if}
</Part>

<div class="saved">
	<button class="btn" onclick={saveStyle}>Save style</button>
	<button class="btn" disabled={!savedStyle} title={savedStyle ? undefined : 'Save a style first'} onclick={useStyle}>Use saved style</button>
</div>

<style>
	.warnings { display: flex; flex-direction: column; gap: 0.25rem; margin: 0 0.75rem 0.75rem; padding: 0.5rem 0.625rem; border: 1px solid var(--danger-color); border-radius: 0.25rem; font-size: 0.8125rem; line-height: 1.45; }
	.hand { display: flex; flex-direction: column; align-items: flex-end; gap: 0.25rem; }
	.hand > :global(*) { width: 100%; }
	.hand .btn-quiet { width: auto; }
	.saved { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; padding: 0.75rem; border-top: 1px solid var(--line-color); }
	.saved .btn { padding: 0 0.25rem; }
</style>
