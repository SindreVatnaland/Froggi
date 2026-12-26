<script lang="ts" module>
	import { LiveStatsScene } from '$lib/models/enum';
	import type { Overlay } from '$lib/models/types/overlay';
	import { getIsElectron, getUrls } from '$lib/utils/fetchSubscriptions.svelte';
	import { ownFont } from '$lib/utils/overlayAssets';
	import { get, writable } from 'svelte/store';

	/** The own fonts this page has loaded, by the name they are drawn with. */
	export const ownFonts = writable<Record<string, FontFace>>({});

	/** The file last asked for under each name. */
	const asked = new Map<string, { src: string | undefined; done: Promise<void> }>();

	const load = async (overlayId: string, name: string, src: string | undefined) => {
		try {
			const urls = await getUrls();
			const url = (await getIsElectron()) ? urls.localResource : urls.externalResource;
			const face = src && (await new FontFace(name, `url(${url}/public/custom/${overlayId}/font/${src})`).load());
			if (asked.get(name)?.src !== src) return; // another file was chosen meanwhile
			const { [name]: before, ...others } = get(ownFonts);
			if (face) document.fonts.add(face);
			if (before) document.fonts.delete(before); // its letters stayed until the new ones are here
			ownFonts.set(face ? { ...others, [name]: face } : others);
			document.fonts.dispatchEvent(new Event('loadingdone')); // the texts are fitted to their boxes again
		} catch (err) {
			if (asked.get(name)?.src === src) asked.delete(name); // tried again with the next change
			console.error(err);
			console.log(src);
		}
	};

	/** Loads the own fonts of an overlay that this page doesn't have yet: at the start, and again whenever the overlay changes. */
	export const updateFont = async (overlay: Overlay | undefined) => {
		if (!overlay) return;
		const fonts = Object.values(LiveStatsScene).flatMap((statsScene) => {
			const scene = overlay[statsScene];
			const items = (scene?.layers ?? []).flatMap((layer) => layer.items ?? []);
			return [{ family: statsScene as string, src: scene?.font?.src }, ...items.map(({ id, data }) => ({ family: id, src: data?.font?.src }))];
		});
		await Promise.all(fonts.map(({ family, src }) => {
			const name = ownFont(overlay.id, family);
			if (asked.get(name)?.src !== src) asked.set(name, { src, done: load(overlay.id, name, src) });
			return asked.get(name)?.done;
		}));
	};
</script>
