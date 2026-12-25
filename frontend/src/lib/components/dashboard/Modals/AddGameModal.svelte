<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { GameStartTypeExtended } from '$lib/models/types/slippiData';
	import { currentPlayers, electronEmitter, recentGames, strikeState } from '$lib/utils/store.svelte';
	import { STAGE_DATA, Stage } from '$lib/models/constants/stageData';
	import { Character } from '$lib/models/enum';
	import GameStage from './GameStage.svelte';
	import CharacterIcon from './CharacterIcon.svelte';
	import Select from '$lib/components/input/Select.svelte';
	import { findSettingsPlayer } from '$lib/utils/gamePredicates';
	import { gameByHand, portsOnStream, settingsByHand } from '$lib/utils/gameByHand';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		open: boolean;
		selectedGameIndex: number;
		/** Player/Team 1 and 2 as the dashboard shows them. */
		names: string[];
		/** Prefill (Report result… on the striking card): the current characters, stage and live stocks. */
		preset?: { chars: [number | null, number | null]; stageId: number | null; stocks: [number, number] } | undefined;
	}

	let {
		open = $bindable(),
		selectedGameIndex,
		names,
		preset = undefined
	}: Props = $props();

	const CHARACTERS = Object.entries(Character).filter(([_, name]) => typeof name === 'string').map(([id, name]) => ({ id: Number(id), name }));
	const STAGES = Object.entries(STAGE_DATA).map(([id, { name }]) => ({ id: Number(id), name }));

	// Everything by side: 0 = Player/Team 1, whatever port they sit on (1 and 3, for example).
	let ports = [0, 1];
	let settings: GameStartTypeExtended;
	let characters: number[] = $state([0, 0]);
	let stocks = $state([0, 0]);
	let stageId: number = $state(Stage.BATTLEFIELD);

	const fill = () => { // once, as it opens
		ports = portsOnStream($currentPlayers);
		const last = $strikeState?.elsewhere ? undefined : $recentGames.at(-1)?.settings; // another match's characters are not the set's
		settings = settingsByHand(last, ports);
		characters = ports.map((port, side) => preset?.chars[side] ?? findSettingsPlayer(settings.players, port)?.characterId ?? Character.Falcon);
		stocks = [...(preset?.stocks ?? [0, 0])];
		stageId = preset?.stageId ?? settings.stageId ?? Stage.BATTLEFIELD;
	};

	// More stocks left = won. Somebody else won: they keep at least one, the other has none.
	let winner = $derived(stocks[0] === stocks[1] ? null : stocks[0] > stocks[1] ? 0 : 1);
	const setWinner = (side: number) => {
		if (winner !== side) stocks = [0, 1].map((s) => (s === side ? Math.max(1, stocks[s]) : 0));
	};

	const addGame = () => {
		$electronEmitter.emit('RecentGamesMock', gameByHand({ settings, ports, stageId, characters, stocks, winner }), selectedGameIndex);
		open = false;
	};

	watch(() => open, (now) => {
		if (now) fill();
	});
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 30rem); overflow-y: auto;">
		<p class="dialog-title">Add game</p>

		<div class="frame">
			{#each names as name, side}
				<div class="row flex-wrap">
					<b class="player">{name}</b>
					<div class="grow" style="min-width: 8rem;">
						<Select bind:selected={characters[side]}>
							{#each CHARACTERS as { id, name } (id)}<option value={id}>{name}</option>{/each}
						</Select>
					</div>
					<div class="stocks">
						<button class="choice" title="No stocks left" aria-label="No stocks left" onclick={() => (stocks[side] = 0)}>0</button>
						{#each [1, 2, 3, 4] as stock}
							<button class="stock" class:left={stocks[side] >= stock} title="{stock} left" aria-label="{stock} left" onclick={() => (stocks[side] = stock)}>
								<CharacterIcon characterId={characters[side]} />
							</button>
						{/each}
					</div>
				</div>
			{/each}
			<div class="row">
				<b class="player">Stage</b>
				<div class="grow">
					<Select bind:selected={stageId}>
						{#each STAGES as { id, name } (id)}<option value={id}>{name}</option>{/each}
					</Select>
				</div>
				<div class="stage"><GameStage {stageId} class="w-full h-full" objectFit="cover" /></div>
			</div>
			<div class="row">
				<b class="player">Winner</b>
				<div class="choices grow">
					{#each names as name, side}
						<button class="choice" aria-pressed={winner === side} onclick={() => setWinner(side)}>{name}</button>
					{/each}
				</div>
			</div>
		</div>

		<div class="dialog-actions">
			<button class="btn" onclick={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" disabled={winner === null} onclick={addGame}>Add game</button>
		</div>
	</div>
</Modal>

<style>
	.player { width: 6rem; overflow: hidden; text-overflow: ellipsis; }
	.stocks { display: flex; align-items: center; gap: 0.25rem; }
	.stock { width: 1.5rem; height: 1.5rem; opacity: 0.25; }
	.stock.left { opacity: 1; }
	.stage { flex: none; width: 5rem; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 0.25rem; }
	.choice { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
</style>
