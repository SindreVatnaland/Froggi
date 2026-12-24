import type { Crop, High } from '../types/assetPack';

/**
 * Froggi's close-ups of its own renders: from the chest up, the head high and in the middle side to side, small characters nearly whole, all in proportion to each other.
 * Character id: middle, lower edge and height of the frame, in the picture's pixels from its lower left corner.
 */
export const RENDER_CROPS: Record<'left' | 'right', Record<string, Crop>> = {
	left: {
		0: [386, 354, 332], // Captain Falcon
		1: [214, 183, 372], // Donkey Kong
		2: [378, 303, 396], // Fox
		3: [344, 125, 439], // Mr. Game & Watch
		4: [218, 82, 406], // Kirby
		5: [390, 184, 419], // Bowser
		6: [293, 337, 367], // Link
		7: [309, 202, 410], // Luigi
		8: [221, 256, 441], // Mario
		9: [367, 375, 239], // Marth
		10: [290, 301, 410], // Mewtwo
		11: [184, 93, 387], // Ness
		12: [196, 585, 411], // Peach
		13: [324, 42, 486], // Pikachu
		14: [214, 77, 400], // Ice Climbers
		15: [228, 76, 420], // Jigglypuff
		16: [153, 259, 301], // Samus
		17: [300, 162, 407], // Yoshi
		18: [270, 495, 356], // Zelda
		19: [178, 219, 295], // Sheik
		20: [367, 170, 349], // Falco
		21: [210, 162, 328], // Young Link
		22: [219, 253, 438], // Dr. Mario
		23: [186, 215, 299], // Roy
		24: [222, 105, 434], // Pichu
		25: [413, 332, 279], // Ganondorf
	},
	right: {
		0: [101, 238, 325], // Captain Falcon
		1: [251, 137, 508], // Donkey Kong
		2: [198, 341, 409], // Fox
		3: [332, 123, 432], // Mr. Game & Watch
		4: [262, 52, 610], // Kirby
		5: [406, 243, 538], // Bowser
		6: [274, 363, 396], // Link
		7: [262, 302, 521], // Luigi
		8: [278, 297, 493], // Mario
		9: [121, 272, 339], // Marth
		10: [228, 468, 491], // Mewtwo
		11: [348, 131, 541], // Ness
		12: [253, 558, 401], // Peach
		13: [182, 98, 492], // Pikachu
		14: [272, 152, 577], // Ice Climbers
		15: [350, 130, 744], // Jigglypuff
		16: [241, 356, 328], // Samus
		17: [161, 325, 479], // Yoshi
		18: [201, 561, 403], // Zelda
		19: [558, 190, 354], // Sheik
		20: [220, 411, 441], // Falco
		21: [218, 225, 455], // Young Link
		22: [259, 276, 475], // Dr. Mario
		23: [205, 385, 361], // Roy
		24: [385, 175, 770], // Pichu
		25: [314, 513, 369], // Ganondorf
	},
};

/**
 * Costumes whose picture has the body somewhere else, because a ribbon or an ear reaches out on the left or below: how far right and up, in pixels.
 * All others are within 6 pixels of costume 0.
 */
export const RENDER_SHIFT: Record<'left' | 'right', Record<string, [right: number, up: number]>> = {
	left: { '15/3': [59, 33] }, // Jigglypuff with the headband
	right: { '13/1': [31, 0], '15/3': [0, 14] }, // the red Pikachu, Jigglypuff with the headband
};

/**
 * The same close-ups in an element as high as the columns of the striking overlay (HIGH_RATIO): larger, with the whole face, and the body down to the lower edge.
 * Character id: how far its middle and lower edge are from the frame's, and how wide it is, in parts of the frame's height. Who is missing has body enough.
 */
export const RENDER_HIGH: Record<'left' | 'right', Record<string, High>> = {
	left: {
		1: [0, -0.444, 0.785], // Donkey Kong
		3: [0, -0.248, 0.679], // Mr. Game & Watch
		4: [0.064, -0.017, 0.571], // Kirby
		5: [0, -0.382, 0.752], // Bowser
		7: [0, -0.463, 0.798], // Luigi
		8: [0, -0.435, 0.782], // Mario
		10: [0, -0.315, 0.717], // Mewtwo
		11: [0.018, -0.152, 0.628], // Ness
		13: [0.115, -0.033, 0.562], // Pikachu
		14: [-0.015, -0.177, 0.73], // Ice Climbers
		15: [0.052, -0.086, 0.583], // Jigglypuff
		16: [0, -0.362, 0.741], // Samus
		17: [0.017, -0.201, 0.683], // Yoshi
		19: [0, -0.261, 0.688], // Sheik
		20: [0.014, -0.143, 0.63], // Falco
		21: [0.006, -0.311, 0.713], // Young Link
		23: [0, -0.124, 0.612], // Roy
		24: [0.078, -0.131, 0.627], // Pichu
	},
	right: {
		0: [0, -0.012, 0.551], // Captain Falcon
		1: [0, -0.254, 0.683], // Donkey Kong
		3: [-0.065, -0.262, 0.729], // Mr. Game & Watch
		4: [-0.113, -0.036, 0.574], // Kirby
		5: [0, -0.284, 0.699], // Bowser
		6: [0, -0.386, 0.755], // Link
		7: [0, -0.311, 0.714], // Luigi
		8: [0, -0.452, 0.791], // Mario
		9: [0, -0.012, 0.552], // Marth
		11: [-0.015, -0.213, 0.66], // Ness
		13: [-0.146, 0, 0.508], // Pikachu
		14: [-0.023, -0.166, 0.636], // Ice Climbers
		15: [-0.055, -0.126, 0.621], // Jigglypuff
		16: [0, -0.457, 0.793], // Samus
		17: [-0.023, -0.215, 0.693], // Yoshi
		21: [0, -0.235, 0.673], // Young Link
		24: [-0.021, -0.103, 0.6], // Pichu
	},
};
