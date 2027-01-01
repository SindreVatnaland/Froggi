<script module lang="ts">
	/** The windows that are open, the one on top last. */
	let stack: object[] = [];
	/** Windows that are drawn, also one that fades out while the next one opens. */
	let drawn = 0;
</script>

<script lang="ts">
	import { isIframe, isMobile } from '$lib/utils/store.svelte';
	import { onDestroy } from 'svelte';
	import { fly, fade } from 'svelte/transition';
	import { X } from 'lucide-svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		open: boolean;
		class?: string;
		children?: import('svelte').Snippet;
		onclose?: () => void;
	}

	let { open, class: _class = '', children, onclose }: Props = $props();

	function clickOutside(node: HTMLElement) {
		let mousedownTarget: EventTarget | null = null;

		const handleMousedown = (event: MouseEvent) => {
			mousedownTarget = event.target;
		};
		const outside = (at: EventTarget | null) => !node.contains(at as Node | null);
		const handleClick = (event: MouseEvent) => {
			if (outside(event.target) && outside(mousedownTarget) && !event.defaultPrevented) onclose?.();
		};
		document.addEventListener('mousedown', handleMousedown, true);
		document.addEventListener('click', handleClick, true);
		return {
			destroy() {
				document.removeEventListener('mousedown', handleMousedown, true);
				document.removeEventListener('click', handleClick, true);
			},
		};
	}

	/** What is behind an open window doesn't scroll. */
	function holdPage(_node: HTMLElement) {
		drawn++;
		document.body.style.overflow = 'hidden';
		return { destroy: () => void (--drawn || (document.body.style.overflow = '')) };
	}

	/** It opens in the middle, a tall one at the top edge. Once it is used its top stays where it is, or the next button moves away under the finger. */
	function stay(node: HTMLElement) {
		const around = node.parentElement as HTMLElement;
		const room = () => Math.max(0, around.clientHeight - node.offsetHeight); // on a phone it can be taller than its place
		let top: number | null = null;
		const hold = () => (top ??= room() / 2);
		const sizes = new ResizeObserver(() => {
			if (top === null) return;
			top = Math.min(top, room());
			node.style.alignSelf = 'start';
			node.style.marginTop = `${top}px`;
		});
		sizes.observe(node);
		sizes.observe(around);
		node.addEventListener('pointerdown', hold);
		return { destroy: () => sizes.disconnect() };
	}

	const me = {};
	const leave = () => (stack = stack.filter((other) => other !== me));
	onDestroy(leave);

	// Escape closes the window on top, not the one it was opened from. "Prevented" = somebody has dealt with this press.
	function handleKeydown(e: KeyboardEvent) {
		if (e.key !== 'Escape' || e.defaultPrevented || stack[stack.length - 1] !== me) return;
		e.preventDefault();
		onclose?.();
	}

	watch(() => open, () => { open ? stack.includes(me) || (stack = [...stack, me]) : leave(); });
</script>

<svelte:window onkeydown={handleKeydown} />

{#if !$isIframe}
	{#if open}
		<div
			use:holdPage
			transition:fade|global={{ duration: 200 }}
			class="fixed inset-0 w-full h-screen z-50 p-2"
			style={`${$isMobile ? 'padding-bottom: 8rem;' : ''}`}
		>
			<section>
				<aside
					in:fly|global={{ duration: 200, y: 100 }}
					out:fade|global={{ duration: 200 }}
					use:clickOutside
					use:stay
					class={`flex justify-center items-center ${_class}`}
				>
					<div
						class="relative overflow-hidden flex justify-center items-center rounded-md"
					>
						{@render children?.()}
						<button
							class="btn-quiet absolute top-2 right-2 w-6 h-6 grid place-items-center"
							aria-label="Close"
							onclick={onclose}
						>
							<X size={16} />
						</button>
					</div>
				</aside>
			</section>
		</div>
	{/if}
{/if}

<style>
	section {
		height: 100%;
		display: grid;
		place-items: center;
	}
	aside {
		background-color: transparent;
	}
	div {
		background-color: rgba(0, 0, 0, 0.5);
	}
</style>
