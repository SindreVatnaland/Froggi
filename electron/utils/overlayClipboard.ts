import fs from 'fs';
import path from 'path';
import { kebabCase } from 'lodash';
import { COL } from '../../frontend/src/lib/models/const';
import type { GridContentItem, Layer, OverlayClip, Scene } from '../../frontend/src/lib/models/types/overlay';
import { touch } from '../../frontend/src/lib/utils/grid';
import { newId } from './functions';

/** These elements, layer by layer (the one on top first), as they stand. */
export const takeItems = (scene: Scene | undefined, itemIds: string[]): GridContentItem[][] =>
	(scene?.layers ?? []).map((layer) => layer.items.filter((item) => itemIds.includes(item.id))).filter((items) => items.length);

/** The name and the note of each layer of takeItems that was taken whole. */
export const foldersOf = (scene: Scene | undefined, itemIds: string[]): NonNullable<OverlayClip['folders']> =>
	(scene?.layers ?? []).filter((layer) => layer.items.some((item) => itemIds.includes(item.id)))
		.map(({ title, note, items }) => ((title || note) && items.every((item) => itemIds.includes(item.id)) ? { title, note } : null));

/**
 * Puts copied elements where they stood, `layers` as takeItems gives them. They go on the layer at `at`, the ones that lay above others go above
 * them again. Where something is in the way: the nearest layer above with room, else a new one. Of an AI (`ai`) one that is bigger than all it
 * lies on goes below them, as in ontoFreeLayers. `folders`: a whole layer that has one to itself again, without a name, brings its name and note. Mutates the scene.
 */
export function putItems(scene: Scene, layers: GridContentItem[][], at: number, folders: OverlayClip['folders'] = [], ai = false): void {
	const chosen = scene.layers[at];
	const put: GridContentItem[] = []; // from the layers below
	for (const items of [...layers].reverse()) {
		for (const item of items) {
			const covers = (other: GridContentItem) => touch(item[COL], other[COL]);
			const below = put.filter(covers).map((other) => scene.layers.findIndex((layer) => layer.items.includes(other)));
			const lowest = Math.min(scene.layers.indexOf(chosen), ...below.map((index) => index - 1));
			const on = scene.layers[Math.max(0, lowest)].items.filter(covers), size = ({ [COL]: { w, h } }: GridContentItem) => w * h;
			const step = ai && !below.length && on.length && on.every((other) => size(item) > size(other)) ? 1 : -1;
			let to = lowest;
			while (scene.layers[to] && ((scene.layers[to].preview === false && scene.layers[to] !== chosen) || scene.layers[to].items.some(covers))) to += step;
			if (to >= scene.layers.length) {
				to = lowest + 1;
				scene.layers.splice(to, 0, { index: 0, items: [], id: undefined, preview: true, title: undefined } as unknown as Layer);
			} else if (to < 0) {
				to = Math.max(0, below.length ? lowest + 1 : lowest);
				scene.layers.splice(to, 0, { index: 0, items: [], id: undefined, preview: true, title: undefined } as unknown as Layer);
			}
			scene.layers[to].items = [...scene.layers[to].items, item];
		}
		put.push(...items);
	}
	for (const [i, items] of layers.entries()) {
		const on = scene.layers.filter((layer) => layer.items.some((item) => items.includes(item)));
		if (folders[i] && on.length === 1 && on[0].items.length === items.length && !on[0].title && !on[0].note) Object.assign(on[0], folders[i]);
	}
}

const isSame = (a: string, b: string) => fs.statSync(a).size === fs.statSync(b).size && fs.readFileSync(a).equals(fs.readFileSync(b));

/**
 * Gives elements that go to another place their new ids (`ids`: old → new, also where one of them watches another) and brings the files they name
 * from one overlay's folder to the other's. A file called after its element gets the new name; one whose name is taken there by another file too.
 */
export function bringItems(layers: GridContentItem[][], ids: Map<string, string>, from: string, to: string): GridContentItem[][] {
	const renamed = (text: string) => [...ids].reduce((now, [old, id]) => now.split(kebabCase(old)).join(kebabCase(id)).split(old).join(id), text);
	const before = JSON.stringify(layers.flat().map((item) => item.data));
	const names = new Map<string, string>();
	for (const folder of fs.existsSync(from) ? fs.readdirSync(from, { withFileTypes: true }) : []) {
		if (!folder.isDirectory()) continue;
		for (const file of fs.readdirSync(path.join(from, folder.name))) {
			if (!before.includes(file)) continue;
			const source = path.join(from, folder.name, file), wanted = renamed(file);
			let name = wanted;
			if (path.join(to, folder.name, name) === source) continue;
			const { name: base, ext } = path.parse(name);
			if (fs.existsSync(path.join(to, folder.name, name)) && !isSame(source, path.join(to, folder.name, name))) name = `${base}-${newId()}${ext}`;
			fs.mkdirSync(path.join(to, folder.name), { recursive: true });
			fs.copyFileSync(source, path.join(to, folder.name, name), fs.constants.COPYFILE_FICLONE);
			if (name !== wanted) names.set(wanted, name);
		}
	}
	const data = (item: GridContentItem) => JSON.parse([...names].reduce((text, [wanted, name]) => text.split(JSON.stringify(wanted)).join(JSON.stringify(name)), renamed(JSON.stringify(item.data))));
	return layers.map((items) => items.map((item) => ({ ...item, [COL]: { ...item[COL] }, id: ids.get(item.id) ?? item.id, data: data(item) })));
}
