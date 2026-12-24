/** Copies a text. Browsers have navigator.clipboard only on https and on the computer itself, and a phone on the same network opens Froggi over http. */
export async function copyText(text: string) {
	if (navigator.clipboard) return navigator.clipboard.writeText(text);
	const field = document.createElement('textarea');
	field.value = text;
	field.style.cssText = 'position: fixed; opacity: 0';
	document.body.append(field);
	field.select();
	document.execCommand('copy');
	field.remove();
}
