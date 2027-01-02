import { tick } from 'svelte';

/** A menu that opens where somebody clicked stays inside the window, also when it gets larger (`_changed`). */
export function inside(node: HTMLElement, _changed?: unknown) {
	const fit = () => {
		const { right, bottom } = node.getBoundingClientRect();
		if (right > innerWidth - 8) node.style.left = `${Math.max(8, innerWidth - node.offsetWidth - 8)}px`;
		if (bottom > innerHeight - 8) node.style.top = `${Math.max(8, innerHeight - node.offsetHeight - 8)}px`;
	};
	fit();
	return { update: () => void tick().then(fit) };
}
