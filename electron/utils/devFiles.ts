import path from 'path';

/**
 * Development only: Vite gives out files by their path on this computer (`/@fs/…`). It checks which ones, but versions of
 * it had holes there, and Froggi's own port can be public. So only files of the project get through to it.
 */
export function mayFetch(urlPath: string, projectDir: string): boolean {
	let wanted: string;
	try {
		wanted = decodeURIComponent(urlPath);
	} catch {
		return false;
	}
	const at = wanted.indexOf('/@fs/');
	if (at < 0) return true;
	const file = wanted.slice(at + 4).replace(/^\/(?=[A-Za-z]:)/, ''); // Windows: /C:/…
	return path.resolve(file).startsWith(path.resolve(projectDir) + path.sep);
}
