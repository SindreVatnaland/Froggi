/** The Discord name in the feedback form, as this device remembers it. `typed` = they wrote it themselves: it wins over the one Discord says. */
const KEY = 'froggi.answerName';
type Kept = { name: string; typed: boolean };

const kept = (): Kept | null => {
	try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
};

/** `fromDiscord` is empty while Discord is closed or switched off in Settings: then the last name they used. */
export function answerName(fromDiscord: string): string {
	const last = kept();
	return String((last?.typed ? last.name : fromDiscord || last?.name) ?? '');
}

/** After a report went out with it. An empty field was only for that report. */
export function rememberName(name: string, fromDiscord: string) {
	if (!name) return;
	// Left as it was filled in: a name that was typed before stays the typed one.
	const last = kept(), typed = name === last?.name ? last.typed && name !== fromDiscord : name !== fromDiscord;
	try { localStorage.setItem(KEY, JSON.stringify({ name, typed })); } catch { /* storage is blocked */ }
}
