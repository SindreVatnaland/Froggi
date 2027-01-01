import { replaceElement } from '../../frontend/src/lib/utils/replacedElements';
import { AnimationSettings, AspectRatio, ElementPayload, GridContentItem, Layer, Overlay, Scene } from "../../frontend/src/lib/models/types/overlay";
import { getDefaultElementPayload } from '../../frontend/src/lib/utils/overlayElementDefaults';
import { isEqual, merge, pick } from 'lodash';
import { Animation, LiveStatsScene, SceneBackground } from '../../frontend/src/lib/models/enum';
import { COL, SCENE_TRANSITION_DELAY } from "../../frontend/src/lib/models/const";
import { layerOverlaps } from "../../frontend/src/lib/utils/overlayWarnings";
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
 */
export function ontoFreeLayers(scene: Scene, stored: Scene | null | undefined): boolean {
  const before = layerOverlaps(stored);
  const boxOf = (item?: GridContentItem) => item && pick(item[COL], ['x', 'y', 'w', 'h']);
  const was = new Map((stored?.layers ?? []).flatMap((layer) => layer.items.map((item) => [item.id, boxOf(item)] as const)));
  const most = scene.layers.flatMap((layer) => layer.items).length; // each goes once at most
  for (let round = 0; round <= most; round++) {
    const pair = [...layerOverlaps(scene)].find((p) => !before.has(p));
    if (!pair) return true;
    const from = scene.layers.findIndex((layer) => pair.split('|').every((id) => layer.items.some((item) => item.id === id)));
    const moved = scene.layers[from].items.filter((item) => pair.split('|').includes(item.id) && !isEqual(boxOf(item), was.get(item.id)));
    if (moved.length !== 1) return false;
    const { x, y, w, h } = moved[0][COL];
    const free = (layer: Layer) => layer.preview !== false && !layer.items.some(({ [COL]: b }) => x < b.x + b.w && b.x < x + w && y < b.y + b.h && b.y < y + h);
    let to = from - 1;
    while (to >= 0 && !free(scene.layers[to])) to--;
    scene.layers[from].items = scene.layers[from].items.filter((item) => item !== moved[0]);
    if (to >= 0) scene.layers[to].items.push(moved[0]);
    else scene.layers.splice(from, 0, { index: 0, items: moved, id: undefined, preview: true, title: undefined } as unknown as Layer);
  }
  return false;
}

/** A layer whose last element just went to another one goes with it. One with a name stays, and so does one that is empty for another reason. Mutates. */
export function dropEmptied(scene: Scene, stored: Scene | null | undefined) {
  const here = new Set(scene.layers.flatMap((layer) => layer.items.map((item) => item.id)));
  const left = scene.layers.filter((layer) => {
    const was = !layer.items.length && !layer.title && stored?.layers.find((own) => own.id === layer.id);
    return !was || !was.items.length || !was.items.every((item) => here.has(item.id));
  });
  if (left.length) scene.layers = left;
}

/** Elements that are gone become the ones that took over (utils/replacedElements.ts). Mutates; true = something changed. */
export function replaceElements(overlay: Overlay): boolean {
  const items = Object.values(LiveStatsScene).flatMap((scene) => overlay[scene]?.layers?.flatMap((layer) => layer.items ?? []) ?? []);
  return items.filter((item) => replaceElement(item, overlay.aspectRatio)).length > 0;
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