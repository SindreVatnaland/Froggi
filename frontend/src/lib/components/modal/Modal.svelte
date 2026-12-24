<script context="module" lang="ts">
	/** The windows that are open, the one on top last. */
	let stack: object[] = [];
</script>

<script lang="ts">
	import { isIframe, isMobile } from '$lib/utils/store.svelte';
	import { createEventDispatcher, onDestroy } from 'svelte';
	import { fly, fade } from 'svelte/transition';
	import { X } from 'lucide-svelte';
	export let open: boolean;
	export { _class as class };
	let _class = '';
	const dispatch = createEventDispatcher();

	function handleCloseClick() {
		dispatch('close');
	}

	function clickOutside(node: any) {
		let mousedownTarget: EventTarget | null = null;

		const handleMousedown = (event: MouseEvent) => {
			mousedownTarget = event.target;
		};
		const handleClick = (event: any) => {
			if (
				node &&
				!node.contains(event.target) &&
				!node.contains(mousedownTarget) &&
				!event.defaultPrevented
			) {
				node.dispatchEvent(new CustomEvent('click_outside', node));
			}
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

	function modalAction(node: any) {
		let fns = [];
		if (document.body.style.overflow !== 'hidden') {
			const original = document.body.style.overflow;
			document.body.style.overflow = 'hidden';
			fns = [...fns, () => (document.body.style.overflow = original)];
		}
		return {
			destroy: () => fns.map((fn) => fn()),
		};
	}

	const me = {};
	const leave = () => (stack = stack.filter((other) => other !== me));
	$: open ? stack.includes(me) || (stack = [...stack, me]) : leave();
	onDestroy(leave);

	// Escape closes the window on top, not the one it was opened from. "Prevented" = somebody has dealt with this press.
	function handleKeydown(e: KeyboardEvent) {
		if (e.key !== 'Escape' || e.defaultPrevented || stack[stack.length - 1] !== me) return;
		e.preventDefault();
		handleCloseClick();
	}
</script>

<svelte:window on:keydown={handleKeydown} />

{#if !$isIframe}
	{#if open}
		<div
			use:modalAction
			transition:fade={{ duration: 200 }}
			class="fixed inset-0 w-full h-screen z-50 p-2"
			style={`${$isMobile ? 'padding-bottom: 8rem;' : ''}`}
		>
			<section>
				<aside
					in:fly={{ duration: 200, y: 100 }}
					out:fade={{ duration: 200 }}
					use:clickOutside
					on:click_outside={handleCloseClick}
					class={`flex justify-center items-center ${_class}`}
				>
					<div
						class="relative overflow-hidden flex justify-center items-center rounded-md"
					>
						<slot />
						<button
							class="btn-quiet absolute top-2 right-2 w-6 h-6 grid place-items-center"
							aria-label="Close"
							on:click={handleCloseClick}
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
