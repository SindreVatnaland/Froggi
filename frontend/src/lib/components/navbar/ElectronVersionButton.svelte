<script lang="ts">
	import { AutoUpdaterStatus } from '$lib/models/enum';
	import { AutoUpdater } from '$lib/models/types/autoUpdaterTypes';
	import { autoUpdater, electronEmitter, isElectron } from '$lib/utils/store.svelte';
	import { tooltip } from 'svooltip';

	/** Waiting for you, busy, or nothing to tell. */
	const getDot = (autoUpdater: AutoUpdater) => {
		switch (autoUpdater.status) {
			case AutoUpdaterStatus.UpdateAvailable:
				return 'dot-ok animate-pulse';
			case AutoUpdaterStatus.DownloadComplete:
				return 'dot-ok';
			case AutoUpdaterStatus.LookingForUpdate:
				return 'animate-pulse';
			case AutoUpdaterStatus.Downloading:
			case AutoUpdaterStatus.Installing:
				return 'dot-warning';
			default:
				return '';
		}
	};

	const fmtVersion = (v: string | undefined) => {
		if (!v || v === 'dev') return 'dev';
		const beta = v.match(/-beta\.(\d+)$/);
		if (beta) return `β${beta[1]}`;
		return `v${v}`;
	};

	const getContent = (autoUpdater: AutoUpdater) => {
		switch (autoUpdater.status) {
			case AutoUpdaterStatus.LookingForUpdate:
				return 'Checking';
			case AutoUpdaterStatus.UpdateAvailable:
				return 'Update';
			case AutoUpdaterStatus.Downloading:
				return `${autoUpdater.progress}%`;
			case AutoUpdaterStatus.DownloadComplete:
				return 'Install';
			case AutoUpdaterStatus.Installing:
				return 'Installing';
			case AutoUpdaterStatus.UpToDate:
				return fmtVersion(autoUpdater.version);
			default:
				return fmtVersion(autoUpdater.version);
		}
	};

	const installUpdate = () => {
		switch ($autoUpdater.status) {
			case AutoUpdaterStatus.UpdateAvailable:
				$electronEmitter.emit('AutoUpdaterDownloadUpdate');
				break;
			case AutoUpdaterStatus.DownloadComplete:
				$electronEmitter.emit('AutoUpdaterInstall');
				break;
			default:
				$electronEmitter.emit('AutoUpdaterCheckForUpdate');
				break;
		}
	};
</script>

<div
	use:tooltip={{
		content: `<p>${$autoUpdater.status}</p><p>${$autoUpdater.version ?? ''}</p>`,
		html: true,
		placement: 'left',
		delay: [1000, 0],
		offset: 25,
	}}
>
	{#if $isElectron}
		{@const dot = getDot($autoUpdater)}
		<button class="version" on:click={installUpdate}>
			{#if dot}<span class="dot {dot}" />{/if}
			{getContent($autoUpdater)}
		</button>
	{/if}
</div>

<style>
	.version { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.25rem; width: 3.75rem; height: 2.5rem; border-radius: 0.375rem; color: var(--muted-color); font-size: 0.75rem; line-height: 1; white-space: nowrap; }
	.version:hover { background: var(--tint-color); color: var(--secondary-color); }
</style>
