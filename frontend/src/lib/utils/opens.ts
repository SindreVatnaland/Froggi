/**
 * `<details use:opens={yes}>`: opens or closes when `yes` changes; in between the person decides.
 * (`open={yes}` is set again with every update around it, and what a person opened would close.)
 */
export const opens = (node: HTMLDetailsElement, yes: boolean) => {
	node.open = yes;
	return { update: (yes: boolean) => void (node.open = yes) };
};
