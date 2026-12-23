import path from 'path';

/**
 * Development only: which addresses may reach Vite, from phones and shared links too (`messageHandler`, `vite.config.js`).
 * Vite 4, the last one for Svelte 3, has holes that were closed in later versions. Keep this until Vite is updated.
 */
export function mayFetch(url: string, projectDir: string, isThisComputer = false): boolean {
	let wanted: string, where: string;
	try {
		wanted = decodeURIComponent(url);
		where = decodeURIComponent(url.split('?')[0]);
	} catch {
		return false;
	}
	// CVE-2026-140097: what follows these names is run as code. A real one has a module's name there.
	if (/__vite-(browser-external|optional-peer-dep)(?![\w@/.:?&=-]*$)/.test(wanted)) return false;
	// Out of the project, or past Vite's own list on Windows. A browser sends neither.
	if (/\\|(^|\/)\.\.(\/|$)/.test(where)) return false;
	// Opens a file in the editor.
	if (!isThisComputer && where.includes('/__open-in-editor')) return false;
	// Files by their path on this computer: only the project's.
	const at = where.indexOf('/@fs/');
	if (at < 0) return true;
	const file = where.slice(at + 4).replace(/^\/(?=[A-Za-z]:)/, ''); // Windows: /C:/…
	return path.resolve(file).startsWith(path.resolve(projectDir) + path.sep);
}
