<script lang="ts">
	import { ConnectionState } from '$lib/models/enum';
	import { tooltip } from 'svooltip';
	import { fly } from 'svelte/transition';
	import NavButton from './NavButton.svelte';

	export let connectionState: ConnectionState = ConnectionState.None;
	export let iconPath: string = '';
	export let style: string = '';
	export { _class as class };
	export let click = () => {};
	export let label = '';
	/** The page you are on is this button's. */
	export let active = false;

	let _class = '';

	$: waiting = connectionState === ConnectionState.Searching || connectionState === ConnectionState.Connecting;
	$: connected = connectionState === ConnectionState.Connected;
</script>

<div
	class="relative {_class}"
	{style}
	transition:fly={{ duration: 150, x: -50 }}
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
		<span class="icon" role="img" aria-label="connection status" style:--src="url({iconPath})" />
	</NavButton>
	<span class="dot state" class:dot-ok={connected} class:dot-warning={waiting} class:dot-danger={!connected && !waiting} class:animate-pulse={waiting} />
</div>

<style>
	.icon { width: 1.5rem; height: 1.5rem; background: currentColor; -webkit-mask: var(--src) center / contain no-repeat; mask: var(--src) center / contain no-repeat; }
	.state { position: absolute; top: 0.125rem; right: 0.125rem; pointer-events: none; }
</style>
