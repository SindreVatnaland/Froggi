import { COL, ROW } from '../models/const';

/** The short side of every overlay in OBS, and how wide a web page was drawn before it had a zoom. */
const SHORT_SIDE = 1080;
const OLD_WIDTH = 1920;

/**
 * How much a web page in an overlay is scaled. At 100 % it looks as in an OBS source of that size, however big the
 * overlay is shown. `width` and `height`: the element on screen, `box`: its place on the grid.
 * Elements from before the setting (no zoom) keep their look: a page 1920 px wide, shrunk into the box.
 */
export const pageScale = (width: number, height: number, box: { w: number; h: number }, zoom: number | undefined) =>
	zoom === undefined ? width / OLD_WIDTH : (Math.min((width * COL) / box.w, (height * ROW) / box.h) / SHORT_SIDE) * (zoom / 100);

/** The zoom that looks like an element without one. */
export const oldZoom = (box: { w: number }, { width, height }: { width: number; height: number }) =>
	Math.round((((100 * box.w) / COL) * SHORT_SIDE * Math.max(1, width / height)) / OLD_WIDTH);
