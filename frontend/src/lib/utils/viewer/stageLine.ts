/** The line color of an element that draws the stage. One that was a box of a shipped overlay before has a see-through line: nobody chose that for a stage. */
export const stageLine = (stroke: string | undefined, otherwise = '#ffffff') => (!stroke || /^#[\da-f]{6}00$/i.test(stroke) ? otherwise : stroke);
