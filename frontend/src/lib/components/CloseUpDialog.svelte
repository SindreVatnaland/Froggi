<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import PackImage from '$lib/components/PackImage.svelte';
	import { CROP_RATIO, framedSkin, resolvePack, type AssetPack, type Crop } from '$lib/models/types/assetPack';
	import { MELEE_CHARACTER_SKINS, skinColor } from '$lib/models/constants/meleeCharacterSkins';

	/** Moves and sizes the frame of one character's close-up, and shows it as overlays will. The picture itself is never changed. */
	interface Props {
		packs: AssetPack[];
		pack: AssetPack;
		characterId: number;
		resourceBase: string;
		onclose: () => void;
		onsave: (crop: Crop | null) => void;
	}

	let {
		packs,
		pack,
		characterId,
		resourceBase,
		onclose,
		onsave
	}: Props = $props();
	const FOX = 2, MARTH = 9;

	// The picture the frame is made on, and the costumes it counts for.
	// svelte-ignore state_referenced_locally
	const framed = framedSkin(pack, characterId), counts = (skin: number) => !pack.apart?.[characterId] || !!pack.slots[characterId]?.[skin];
	let skinId = $state(framed), crop: Crop | undefined = $state(), size: { width: number; height: number } | undefined = $state(), board: SVGSVGElement = $state()!;
	let character = $derived(MELEE_CHARACTER_SKINS.find((c) => c.id === characterId));
	// As it will be with this frame. It counts for all costumes; in a few pictures the body is somewhere else, and the frame with it.
	let picture = $derived(resolvePack(crop ? [...packs.filter((p) => p.id !== pack.id), { ...pack, crops: { ...pack.crops, [characterId]: crop } }] : packs, pack.id, characterId, skinId, resourceBase));
	let frame = $derived(picture.crop);
	// Froggi's own frame, without what the person changed.
	let own = $derived(resolvePack(packs.filter((p) => !p.builtIn).map((p) => ({ ...p, crops: undefined })), pack.id, characterId, framed).crop);
	const measured = (e: Event) => {
		const { naturalWidth: width, naturalHeight: height } = e.currentTarget as HTMLImageElement;
		size = { width, height };
		crop ??= [...(picture.crop ?? [width / 2, 0, height])];
	};
	// Room around the picture: a frame may reach beyond it.
	let room = $derived(size ? Math.max(size.width, size.height) * 0.15 : 0);
	let changed = $derived(!!crop && String(crop.map(Math.round)) !== String((own ?? [(size?.width ?? 0) / 2, 0, size?.height ?? 0]).map(Math.round)));

	const move = (dx: number, dy: number) => crop && (crop = [crop[0] + dx, crop[1] - dy, crop[2]]);
	const drag = (e: PointerEvent) => {
		if (!(e.buttons & 1) || !size) return;
		const scale = (size.width + room * 2) / board.getBoundingClientRect().width;
		move(e.movementX * scale, e.movementY * scale);
	};
	const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
	const key = (e: KeyboardEvent) => {
		const way = ARROWS[e.key];
		if (!way || !crop) return;
		e.preventDefault();
		const step = crop[2] * (e.shiftKey ? 0.1 : 0.02);
		move(way[0] * step, way[1] * step);
	};
	/** Larger or smaller around its middle, the head stays where it is. */
	const resize = (height: number) => crop && (crop = [crop[0], crop[1] + crop[2] - height, height]);
	// Beside somebody else, to see whether both are equally big.
	let mirrored = $derived(pack.fallback.endsWith('-right'));
	let rival = $derived(resolvePack(packs, mirrored ? 'builtin-render-left' : 'builtin-render-right', characterId === FOX ? MARTH : FOX, 0));
</script>

<Modal open {onclose}>
	<div class="dialog close-up">
		<p class="dialog-title">{character?.name}</p>
		<img class="hidden" src={picture.src} alt="" onload={measured} />
		{#if crop && frame && size}
			<div class="parts">
				<div class="part">
					<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
					<svg
						bind:this={board}
						class="board"
						viewBox={`${-room} ${-size.height - room} ${size.width + room * 2} ${size.height + room * 2}`}
						role="application"
						aria-label="Frame, move it with the mouse or the arrow keys"
						tabindex="0"
						onpointerdown={(e) => board.setPointerCapture(e.pointerId)}
						onpointermove={drag}
						onkeydown={key}
					>
						<image href={picture.src} y={-size.height} width={size.width} height={size.height} />
						<path
							class="shade"
							fill-rule="evenodd"
							d={`M${-room} ${-size.height - room}h${size.width + room * 2}v${size.height + room * 2}h${-size.width - room * 2}z M${frame[0] - (frame[2] * CROP_RATIO) / 2} ${-frame[1] - frame[2]}h${frame[2] * CROP_RATIO}v${frame[2]}h${-frame[2] * CROP_RATIO}z`}
						/>
						<rect class="edge" x={frame[0] - (frame[2] * CROP_RATIO) / 2} y={-frame[1] - frame[2]} width={frame[2] * CROP_RATIO} height={frame[2]} />
					</svg>
					<label class="size">
						<span>Size</span>
						<input type="range" min={size.height * 0.12} max={size.height * 1.5} step="1" value={crop[2]} oninput={(e) => resize(Number(e.currentTarget.value))} />
					</label>
				</div>
				<div class="part">
					<div class="versus" class:mirrored>
						<div><PackImage {...picture} fit="crop" /></div>
						<div><PackImage {...rival} fit="crop" /></div>
					</div>
					<div class="shapes">
						<div class="wide"><PackImage {...picture} fit="crop" /></div>
						<div class="high"><PackImage {...picture} fit="crop" /></div>
					</div>
					<div class="skins">
						{#each character?.skins ?? [] as name, id}
							{#if counts(id)}<button class="skin" title={name} aria-label={name} aria-pressed={id === skinId} style:background={skinColor(characterId, id) ?? 'var(--primary-color)'} onclick={() => (skinId = id)}></button>{/if}
						{/each}
					</div>
				</div>
			</div>
		{/if}
		<div class="dialog-actions">
			{#if changed}<button class="btn-quiet reset" onclick={() => onsave(null)}>{own ? "Use Froggi's" : 'Whole picture'}</button>{/if}
			<button class="btn" onclick={onclose}>Cancel</button>
			<button class="btn btn-main" disabled={!crop} onclick={() => crop && onsave(crop)}>Save</button>
		</div>
	</div>
</Modal>

<style>
	.close-up { width: min(94vw, 46rem); }
	.parts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: 1rem; }
	.part { display: flex; flex-direction: column; gap: 0.75rem; min-width: 0; }
	.board { width: 100%; height: 22rem; border-radius: 0.25rem; background: var(--tint-color); cursor: grab; touch-action: none; }
	.board:active { cursor: grabbing; }
	.shade { fill: var(--primary-color); opacity: 0.75; }
	.edge { fill: none; stroke: var(--secondary-color); stroke-width: 2; vector-effect: non-scaling-stroke; }
	.size { display: flex; align-items: center; gap: 0.75rem; font-size: 0.8125rem; }
	.size input { flex: 1; accent-color: var(--secondary-color); }
	/* As in an overlay: two plates, and the same frame in a wide and a high element. */
	.versus { display: grid; grid-template-columns: 1fr 1fr; height: 11rem; }
	.versus.mirrored > :first-child { order: 2; }
	.versus div, .wide, .high { overflow: hidden; }
	.versus div:nth-child(1), .wide { background: var(--secondary-color); }
	.versus div:nth-child(2), .high { background: var(--primary-color); }
	.high { border: 1px solid var(--line-color); }
	.shapes { display: flex; gap: 0.75rem; height: 10.25rem; }
	.wide { flex: 1; height: 5.5rem; }
	.high { width: 5.6rem; }
	.skins { display: flex; gap: 0.375rem; }
	.skin { width: 1.25rem; height: 1.25rem; border: 1px solid var(--line-color); border-radius: 50%; }
	.skin[aria-pressed='true'] { outline: 2px solid var(--secondary-color); outline-offset: 1px; }
	.reset { margin-right: auto; }
</style>
