<script lang="ts">
	import { ArrowDownToLine, RotateCw } from 'lucide-svelte';
	import { AutoUpdaterStatus } from '$lib/models/enum';
	import { autoUpdater, electronEmitter, isElectron } from '$lib/utils/store.svelte';
	import { tooltip } from 'svooltip';

	/** "2.0.0-beta.100" → Beta, 100. "2.1.0" → Version, 2.1.0. */
	const parts = (version = '') => {
		const [, number, kind, build] = version.match(/^([\d.]+)(?:-([a-z]+)\.?(\d*))?$/i) ?? [];
		return kind ? [kind[0].toUpperCase() + kind.slice(1), build || number] : ['Version', number || version || '…'];
	};

	/** What the button says, its dot (looking: hollow, waiting for you, busy: it pulses) and what it means. */
	const LOOK: Record<AutoUpdaterStatus, { says?: string; icon?: typeof RotateCw; dot?: string; about: string }> = {
		[AutoUpdaterStatus.UpToDate]: { about: 'Up to date' },
		[AutoUpdaterStatus.CheckFailed]: { about: 'Could not look for an update. Click to try again' },
		[AutoUpdaterStatus.LookingForUpdate]: { dot: '', about: 'Looking for an update' },
		[AutoUpdaterStatus.UpdateAvailable]: { says: 'Update', icon: ArrowDownToLine, dot: 'dot-warning', about: 'Click to download the new version' },
		[AutoUpdaterStatus.Downloading]: { says: 'Update', dot: 'dot-warning animate-pulse', about: 'Downloading the new version' },
		[AutoUpdaterStatus.DownloadComplete]: { says: 'Install', icon: RotateCw, dot: 'dot-warning', about: 'Click to restart with the new version' },
		[AutoUpdaterStatus.Installing]: { says: 'Installing', dot: 'dot-warning animate-pulse', about: 'Installing the new version' },
	};
	let look = $derived(LOOK[$autoUpdater.status] ?? LOOK[AutoUpdaterStatus.UpToDate]);
	let [kind, number] = $derived(parts($autoUpdater.version));

	const act = () =>
		$electronEmitter.emit(
			$autoUpdater.status === AutoUpdaterStatus.UpdateAvailable ? 'AutoUpdaterDownloadUpdate' : $autoUpdater.status === AutoUpdaterStatus.DownloadComplete ? 'AutoUpdaterInstall' : 'AutoUpdaterCheckForUpdate',
		);
</script>

{#if $isElectron}
	<div use:tooltip={{ content: `<p>Froggi ${$autoUpdater.version ?? ''}</p><p>${look.about}</p>`, html: true, placement: 'right', delay: [1000, 0], offset: 25 }}>
		<button class="version" onclick={act}>
			{#if look.dot != null}<span class="dot {look.dot}"></span>{/if}
			<span>{look.says ?? kind}</span>
			{#if look.icon}<look.icon size={16} strokeWidth={2} />
			{:else if $autoUpdater.status === AutoUpdaterStatus.Downloading}<b>{Math.round(Number($autoUpdater.progress ?? 0))}%</b>
			{:else if !look.says}<b>{number}</b>{/if}
		</button>
	</div>
{/if}

<style>
	.version { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.2rem; min-width: 2.75rem; height: 2.75rem; padding: 0 0.25rem; border-radius: 0.375rem; color: var(--muted-color); font-size: 0.75rem; line-height: 1; white-space: nowrap; }
	.version:hover { background: var(--tint-color); }
	.version b { color: var(--secondary-color); font-size: 0.875rem; font-weight: 600; }
	.version :global(svg) { color: var(--secondary-color); }
	/* Above the word: beside it there is no room. */
	.dot { position: absolute; top: -0.25rem; right: 0; }
</style>
