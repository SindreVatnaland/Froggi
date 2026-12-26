<script lang="ts">
	import { ConnectionState } from '$lib/models/enum';
	import { tooltip } from 'svooltip';
	import { fly } from 'svelte/transition';
	import NavButton from './NavButton.svelte';

	interface Props {
		connectionState?: ConnectionState;
		iconPath?: string;
		style?: string;
		click?: any;
		label?: string;
		/** The page you are on is this button's. */
		active?: boolean;
		class?: string;
	}

	let {
		connectionState = ConnectionState.None,
		iconPath = '',
		style = '',
		click = () => {},
		label = '',
		active = false,
		class: _class = ''
	}: Props = $props();

	let waiting = $derived(connectionState === ConnectionState.Searching || connectionState === ConnectionState.Connecting);
	let connected = $derived(connectionState === ConnectionState.Connected);
	// Looking for a closed OBS can last all day: its dot stands still.
	let connecting = $derived(connectionState === ConnectionState.Connecting);
</script>

<div
	class="relative {_class}"
	{style}
	transition:fly|global={{ duration: 150, x: -50 }}
	use:tooltip={{
		content: `<p>${label ? `${label}, OBS ` : ''}${connectionState}</p>`,
		html: true,
		placement: 'left',
		delay: [1000, 0],
		offset: 25,
	}}
>
	<NavButton {click} {active}>
		<!-- The picture as a stencil, so it has the ink of the icons around it. -->
		<span class="icon" role="img" aria-label="connection status" style:--src="url({iconPath})"></span>
	</NavButton>
	<span class="dot state" class:dot-ok={connected} class:dot-warning={waiting} class:dot-danger={!connected && !waiting} class:animate-pulse={connecting}></span>
</div>

<style>
	.icon { width: 1.5rem; height: 1.5rem; background: currentColor; -webkit-mask: var(--src) center / contain no-repeat; mask: var(--src) center / contain no-repeat; }
	.state { position: absolute; top: 0.125rem; right: 0.125rem; pointer-events: none; }
</style>
