const PLACE = /^\/obs\/overlay\/(?!assets|deleted|inject)[^/]+(?:\/(edit|view))?\/?$/;

/**
 * Does this address show an overlay's editor? /obs/overlay/<id> stands in people's OBS, so it stays what it is: the overlay, and
 * its editor in Froggi's own window (`app`). /edit and /view say which of the two, on every device; /edit needs the host password.
 */
export const isEditor = (path: string, app: boolean): boolean => {
	const place = PLACE.exec(path);
	return !!place && (place[1] ? place[1] === 'edit' : app);
};
export const editorPath = (id: string, app: boolean) => `/obs/overlay/${id}${app ? '' : '/edit'}`;
