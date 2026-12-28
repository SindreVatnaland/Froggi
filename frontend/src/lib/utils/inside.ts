/** A menu that opens where somebody clicked stays inside the window. */
export function inside(node: HTMLElement) {
	const { right, bottom } = node.getBoundingClientRect();
	if (right > innerWidth - 8) node.style.left = `${Math.max(8, innerWidth - node.offsetWidth - 8)}px`;
	if (bottom > innerHeight - 8) node.style.top = `${Math.max(8, innerHeight - node.offsetHeight - 8)}px`;
}
