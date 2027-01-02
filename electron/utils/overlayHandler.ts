import { replaceElement } from '../../frontend/src/lib/utils/replacedElements';
import { AnimationSettings, AspectRatio, ElementPayload, GridContentItem, Layer, Overlay, Scene } from "../../frontend/src/lib/models/types/overlay";
import { getDefaultElementPayload, popsAtOnce } from '../../frontend/src/lib/utils/overlayElementDefaults';
import { isEqual, merge, pick } from 'lodash';
import { Animation, LiveStatsScene, SceneBackground } from '../../frontend/src/lib/models/enum';
import { COL, SCENE_TRANSITION_DELAY } from "../../frontend/src/lib/models/const";
import { layerOverlaps } from "../../frontend/src/lib/utils/overlayWarnings";
import { touch } from "../../frontend/src/lib/utils/grid";
import { newId } from "./functions";

const getDefaultScene = (active: boolean = true): Scene => {
  return {
    id: undefined,
    active: active,
    // New overlays slide elements in/out on scene changes ("fly automatic") out of the box.
    animation: {
      duration: 250,
      in: getFlyAutomatic(),
      out: getFlyAutomatic(),
      layerRenderDelay: 60,
    },
    background: {
      color: '#000000',
      customImage: {
        src: undefined,
        name: undefined,
        objectFit: undefined,
      },
      image: { src: undefined, name: undefined, objectFit: undefined },
      opacity: 100,
      type: SceneBackground.None,
      animation: {
        in: getDefaultAnimations(SCENE_TRANSITION_DELAY),
        out: getDefaultAnimations(),
      },
    },
    fallback: LiveStatsScene.Menu,
    font: {
      family: 'Roboto Bold Italic', // clear numbers over a game; elements are "default" = this, so one choice changes them all
      src: '',
    },
    layers: [
      {
        id: undefined,
        items: [],
        preview: true,
        index: 0,
      },
    ],
  };
};

export function getNewOverlay(aspect: AspectRatio = { width: 16, height: 9 }): Overlay {
  const id = newId()
  return {
    id: id,
    defaultScene: LiveStatsScene.Menu,
    description: 'Scene Description',
    isDemo: false,
    title: `New Overlay - ${id}`,
    aspectRatio: aspect,
    froggiVersion: '',
    [LiveStatsScene.WaitingForDolphin]: getDefaultScene(),
    [LiveStatsScene.Menu]: getDefaultScene(),
    [LiveStatsScene.InGame]: getDefaultScene(),
    [LiveStatsScene.PostGame]: getDefaultScene(),
    [LiveStatsScene.PostSet]: getDefaultScene(false),
    [LiveStatsScene.RankChange]: getDefaultScene(),
    [LiveStatsScene.StrikePhase]: getDefaultScene(false),
  } as Overlay;
}

/**
 * Fills anything missing from an overlay built by another Froggi version (imported file): missing
 * scenes, missing scene settings, missing element payload fields. Without this a single absent field
 * (e.g. item.data.font) throws while rendering and the overlay shows up empty. Mutates + returns.
 */
export function fillOverlayDefaults(overlay: Overlay): Overlay {
  const template = getNewOverlay(overlay.aspectRatio);
  for (const scene of Object.values(LiveStatsScene)) {
    const { layers: defaultLayers, ...sceneDefaults } = template[scene];
    const imported = overlay[scene] as Partial<Scene> | undefined;
    if (imported) sceneDefaults.font = { family: 'default', src: '' }; // one from before scenes had a font looks as it did, not as a new one
    const layers = imported?.layers?.length ? imported.layers : defaultLayers;
    for (const layer of layers) {
      layer.items = (layer.items ?? []).map((item) => ({
        ...item,
        data: merge(getDefaultElementPayload(), item.data as Partial<ElementPayload> | undefined),
      }));
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (overlay as any)[scene] = { ...merge(sceneDefaults, { ...imported, layers: undefined }), layers };
  }
  overlay.aspectRatio ??= template.aspectRatio;
  replaceElements(overlay);
  uniqueItemIds(overlay);
  return overlay;
}

/**
 * An element somebody just moved, resized or typed onto another one goes to a layer above it: the nearest with room there, else one of its own.
 * The other one stays where it is (user, 2026-12-28; before that the editor pushed it away, and the arrow keys were refused). Mutates;
 * false = both moved, or none: then nobody can say which one lies on top.
 * `ai`: one it put on another layer counts as moved too, of two new ones the later goes, and one that is bigger than all it lies on goes below them: a plate behind a text.
 */
export function ontoFreeLayers(scene: Scene, stored: Scene | null | undefined, ai = false): boolean {
  const before = layerOverlaps(stored);
  const boxOf = (item?: GridContentItem) => item && pick(item[COL], ['x', 'y', 'w', 'h']);
  const was = new Map((stored?.layers ?? []).flatMap((layer) => layer.items.map((item) => [item.id, boxOf(item)] as const)));
  const home = new Map((stored?.layers ?? []).flatMap((layer) => layer.items.map((item) => [item.id, layer.id] as const)));
  const most = scene.layers.flatMap((layer) => layer.items).length; // each goes once at most
  for (let round = 0; round <= most; round++) {
    const pair = [...layerOverlaps(scene)].find((p) => !before.has(p));
    if (!pair) return true;
    const from = scene.layers.findIndex((layer) => pair.split('|').every((id) => layer.items.some((item) => item.id === id)));
    const moved = scene.layers[from].items.filter((item) => pair.split('|').includes(item.id) && (!isEqual(boxOf(item), was.get(item.id)) || (ai && home.get(item.id) !== scene.layers[from].id)));
    const one = ai ? moved.at(-1) : moved[0];
    if (!one || (moved.length > 1 && !ai)) return false;
    const { w, h } = one[COL];
    const on = (layer: Layer) => layer.items.filter((item) => item.id !== one.id && touch(one[COL], item[COL]));
    const step = ai && on(scene.layers[from]).every(({ [COL]: b }) => w * h > b.w * b.h) ? 1 : -1;
    let to = from + step;
    while (scene.layers[to] && (scene.layers[to].preview === false || on(scene.layers[to]).length)) to += step;
    scene.layers[from].items = scene.layers[from].items.filter((item) => item !== one);
    if (scene.layers[to]) scene.layers[to].items.push(one);
    else scene.layers.splice(step < 0 ? from : from + 1, 0, { index: 0, items: [one], id: undefined, preview: true, title: undefined } as unknown as Layer);
  }
  return false;
}

/** A layer whose last element just went to another one goes with it. One with a name stays, and so does one that is empty for another reason (of an AI only if it
 *  was empty before: it makes and removes, and would leave them behind). Mutates. */
export function dropEmptied(scene: Scene, stored: Scene | null | undefined, ai = false) {
  const here = new Set(scene.layers.flatMap((layer) => layer.items.map((item) => item.id)));
  const left = scene.layers.filter((layer) => {
    const was = !layer.items.length && !layer.title && stored?.layers.find((own) => own.id === layer.id);
    return !was || !was.items.length || !(ai || was.items.every((item) => here.has(item.id)));
  });
  scene.layers = left.length ? left : scene.layers.slice(0, 1);
}

/**
 * Joins layers that need not be apart (the AI's tidy_overlay_layers): when nothing on the one lies on anything of the other, or of a layer between them. The
 * picture stays the same: what was further down is drawn first. Empty layers go. Two that both have a name stay apart, they are somebody's folders, unless `named`.
 * A folder holds what its name says: the ones without a name go together, and one goes to a neighbor with a name only when it lies on every other without one.
 * Mutates; once more changes nothing.
 */
export function joinLayers(scene: Scene, named = false) {
  const layers = scene.layers.filter((layer) => layer.items.length);
  const joinOne = (may: (above: Layer, below: Layer, neighbors: boolean) => boolean): boolean => {
    for (let low = layers.length - 1; low > 0; low--) for (let high = low - 1; high >= 0; high--) {
      const [above, below] = [layers[high], layers[low]], between = layers.slice(high + 1, low).flatMap((layer) => layer.items);
      if ((above.preview ?? true) !== (below.preview ?? true) || !may(above, below, !between.length)) continue;
      const passes = ({ items }: Layer) => !items.some((item) => between.some((other) => touch(item[COL], other[COL])));
      const down = passes(above);
      if (!down && !passes(below)) continue;
      const items = [...below.items, ...above.items];
      if (layerOverlaps({ layers: [{ ...below, items }] } as Scene).size > layerOverlaps({ layers: [above, below] } as Scene).size) continue;
      const both = (key: 'title' | 'note', by: string) => [...new Set([above[key], below[key]].filter(Boolean))].join(by) || undefined;
      layers[down ? low : high] = { ...above, items, title: both('title', ', ')?.slice(0, 60), note: both('note', ' ') ?? null };
      layers.splice(down ? high : low, 1);
      return true;
    }
    return false;
  };
  while (joinOne((above, below) => !above.title && !below.title));
  while (joinOne((above, below, neighbors) => neighbors && (named || (!above.title !== !below.title ? layers.filter((layer) => !layer.title).length > 1 : above.title === below.title))));
  scene.layers = layers.length ? layers : scene.layers.slice(0, 1);
}

/** Elements that are gone become the ones that took over (utils/replacedElements.ts), and a score made with beta.113 to 115 pops at once. Mutates; true = something changed. */
export function replaceElements(overlay: Overlay): boolean {
  const items = Object.values(LiveStatsScene).flatMap((scene) => overlay[scene]?.layers?.flatMap((layer) => layer.items ?? []) ?? []);
  return items.filter((item) => replaceElement(item, overlay.aspectRatio) || popsAtOnce(item)).length > 0;
}

/**
 * Gives an element a new id when another one in its scene already has it (copies of the demo HUD came with two
 * such pairs). The edit history and undo find an element by its id, so they mixed the two up on every save.
 * Its own font is called after it: a copy made with beta.100 or older still has the first element's name there, and so
 * has one that just got its id. It gets its own, with the file it has been drawn with: the first one's.
 * Mutates; true = something changed.
 */
export function uniqueItemIds(overlay: Overlay): boolean {
  let changed = false;
  for (const scene of Object.values(LiveStatsScene)) {
    const items = overlay[scene]?.layers?.flatMap((layer) => layer.items) ?? [];
    const fontFiles = new Map<string, string | undefined>();
    for (const item of items) {
      if (fontFiles.has(item.id)) {
        item.id = newId();
        changed = true;
      }
      fontFiles.set(item.id, item.data?.font?.src);
    }
    for (const { id, data } of items) {
      const family = data?.font?.family;
      if (!family || family === id || !fontFiles.has(family)) continue;
      data.font = { ...data.font, family: id, src: fontFiles.get(family) || data.font.src };
      changed = true;
    }
  }
  return changed;
}

function getFlyAutomatic(): AnimationSettings {
  return {
    options: { delay: 0, duration: 250, easing: 'cubicOut', start: 0, x: 0, y: 0 },
    type: Animation.FlyAutomatic,
  };
}

function getDefaultAnimations(delay: number = 0): AnimationSettings {
  return {
    options: {
      delay: delay,
      duration: 0,
      easing: '',
      start: 0,
      x: 0,
      y: 0,
    },
    type: Animation.None,
  };
}