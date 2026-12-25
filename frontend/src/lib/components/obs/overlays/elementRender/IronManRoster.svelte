<script lang="ts">
	import type { GridContentItemStyle } from '$lib/models/types/overlay';
	import type { IronManRoster, IronManSession, IronManSettings } from '$lib/models/types/ironman';
	import IronManRosterGrid from '$lib/components/ironman/IronManRosterGrid.svelte';
	import ScoreProgressBar from '$lib/components/ScoreProgressBar.svelte';

	// Overlay element version of the Iron Man block on /obs/game-preview: per player a name pill +
	// progress count, the roster grid and a progress bar (P2 only in versus). Sized with container
	// query units so it scales with the element box — usable in OBS or injected into Dolphin.
	interface Props {
		preview: boolean;
		style: GridContentItemStyle;
		session: IronManSession | null;
		currentChar: { localCharId: number | null; oppCharId: number | null };
	}

	let {
		preview,
		style,
		session,
		currentChar
	}: Props = $props();

	const PREVIEW_SETTINGS: IronManSettings = {
		variant: 'standard',
		rosterSize: 8,
		hideOpponent: false,
		stocksPerChar: 4,
		charOrder: 'fixed',
		charSelection: 'pick',
		randomSync: 'shared',
	};
	const previewRoster = (depleted: number): IronManRoster => ({
		slots: [2, 20, 9, 15, 0, 19, 12, 1].map((characterId, i) => ({ characterId, depleted: i < depleted, completed: false, stocksRemaining: 4 })),
		currentIndex: depleted,
	});

	/** The editor and previews show a sample while no game runs. */
	let sample = $derived(preview && !session);
	let settings = $derived(sample ? PREVIEW_SETTINGS : session?.settings);
	let variant = $derived(settings?.variant ?? 'standard');
	let localRoster = $derived(sample ? previewRoster(3) : session?.localRoster ?? null);
	let oppRoster = $derived(sample ? previewRoster(5) : session?.role !== 'solo' ? session?.opponentRoster ?? null : null);
	let localName = $derived(sample ? 'Player 1' : session?.localName ?? 'You');
	let oppName = $derived(sample ? 'Player 2' : session?.opponentName ?? 'Opponent');
	let showMarker = $derived(settings?.charOrder !== 'free');

	// standard tracks depleted characters, full_roster / challenge track completed ones.
	const progress = (roster: IronManRoster | null) =>
		roster ? roster.slots.filter((s) => (variant === 'standard' ? s.depleted : s.completed)).length : 0;
</script>

{#if settings && localRoster}
	<div class="im-el" style={style.cssValue}>
		<div class="sheet">
			<IronManRosterGrid
				roster={localRoster}
				{settings}
				isLocal={true}
				{variant}
				activeGameCharId={sample ? null : currentChar.localCharId}
				iconSizeOverride="9cqmin"
				cols={8}
				showActiveMarker={showMarker}
			/>
			<ScoreProgressBar {localName} localScore={progress(localRoster)} target={localRoster.slots.length} />
			{#if oppRoster}
				<IronManRosterGrid
					roster={oppRoster}
					{settings}
					isLocal={false}
					obscured={!sample && settings.hideOpponent}
					{variant}
					activeGameCharId={sample ? null : currentChar.oppCharId}
					iconSizeOverride="9cqmin"
					cols={8}
					showActiveMarker={showMarker}
				/>
				<ScoreProgressBar localName={oppName} localScore={progress(oppRoster)} target={oppRoster.slots.length} mine={false} />
			{/if}
		</div>
	</div>
{/if}

<style>
	.im-el {
		width: 100%;
		height: 100%;
		container-type: size;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.sheet {
		display: flex;
		flex-direction: column;
		gap: 2cqmin;
		padding: 2.5cqmin;
		border: 1px solid var(--secondary-color);
		border-radius: 0.375rem;
		background: var(--primary-color);
		font-size: 4cqmin;
		-webkit-text-stroke: 0; /* on paper, no outline */
	}
</style>
