<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { GameStartTypeExtended, GameStats } from '$lib/models/types/slippiData';
	import { currentPlayers, electronEmitter, recentGames, strikeState } from '$lib/utils/store.svelte';
	import { STAGE_DATA, Stage } from '$lib/models/constants/stageData';
	import { Character } from '$lib/models/enum';
	import { CHARACTERS_EXTERNAL_INTERNAL } from '$lib/models/constants/characterData';
	import GameStage from './GameStage.svelte';
	import CharacterIcon from './CharacterIcon.svelte';
	import Select from '$lib/components/input/Select.svelte';
	import { findSettingsPlayer } from '$lib/utils/gamePredicates';
	import { sidesWith } from '$lib/utils/sides';

	export let open: boolean;
	export let selectedGameIndex: number;
	/** Player/Team 1 and 2 as the dashboard shows them. */
	export let names: string[];
	/** Prefill (Report result… on the striking card): the current characters, stage and live stocks. */
	export let preset: { chars: [number | null, number | null]; stageId: number | null; stocks: [number, number] } | undefined = undefined;

	const CHARACTERS = Object.entries(Character).filter(([_, name]) => typeof name === 'string').map(([id, name]) => ({ id: Number(id), name }));
	const STAGES = Object.entries(STAGE_DATA).map(([id, { name }]) => ({ id: Number(id), name }));

	// Everything by side: 0 = Player/Team 1, whatever port they sit on (1 and 3, for example).
	let ports = [0, 1];
	let settings: GameStartTypeExtended;
	let characters: number[] = [0, 0];
	let stocks = [0, 0];
	let stageId: number = Stage.BATTLEFIELD;

	const fill = () => { // once, as it opens
		ports = $currentPlayers?.length > 1 ? [$currentPlayers[0].playerIndex, $currentPlayers[1].playerIndex] : [0, 1];
		const last = $strikeState?.elsewhere ? undefined : $recentGames.at(-1)?.settings; // another match's characters are not the set's
		settings =
			last && ports.every((port) => findSettingsPlayer(last.players, port))
				? last
				: ({
						players: ports.map((port, side) => ({ playerIndex: port, port: port + 1, characterId: Character.Falcon, startStocks: 4, characterColor: 0, connectCode: '', displayName: `Player ${side + 1}`, userId: '' })),
						matchInfo: {},
						timerType: 2,
						startingTimerSeconds: 480,
				  } as unknown as GameStartTypeExtended);
		characters = ports.map((port, side) => preset?.chars[side] ?? findSettingsPlayer(settings.players, port)?.characterId ?? Character.Falcon);
		stocks = [...(preset?.stocks ?? [0, 0])];
		stageId = preset?.stageId ?? settings.stageId ?? Stage.BATTLEFIELD;
	};
	$: if (open) fill();

	// More stocks left = won. Somebody else won: they keep at least one, the other has none.
	$: winner = stocks[0] === stocks[1] ? null : stocks[0] > stocks[1] ? 0 : 1;
	const setWinner = (side: number) => {
		if (winner !== side) stocks = [0, 1].map((s) => (s === side ? Math.max(1, stocks[s]) : 0));
	};

	const addGame = () => {
		$electronEmitter.emit(
			'RecentGamesMock',
			{
				gameEnd: { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: [0, 1, 2, 3].map((port) => ({ playerIndex: port, position: winner !== null && port === ports[winner] ? 0 : 1 })) },
				isMock: true,
				lastFrame: {
					frame: 0,
					followers: [],
					players: Object.fromEntries(ports.map((port, side) => [port, { pre: {}, post: { playerIndex: port, internalCharacterId: CHARACTERS_EXTERNAL_INTERNAL[characters[side]], stocksRemaining: stocks[side] } }])),
				},
				postGameStats: null,
				score: [0, 0],
				settings: { ...settings, stageId, players: settings.players.map((p) => (ports.includes(p?.playerIndex) ? { ...p, characterId: characters[ports.indexOf(p.playerIndex)] } : p)) },
				sides: sidesWith(settings, ports),
				timestamp: null,
				isReplay: false,
			} as unknown as GameStats,
			selectedGameIndex,
		);
		open = false;
	};
</script>

<Modal bind:open on:close={() => (open = false)}>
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
						<button class="choice" title="No stocks left" aria-label="No stocks left" on:click={() => (stocks[side] = 0)}>0</button>
						{#each [1, 2, 3, 4] as stock}
							<button class="stock" class:left={stocks[side] >= stock} title="{stock} left" aria-label="{stock} left" on:click={() => (stocks[side] = stock)}>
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
						<button class="choice" aria-pressed={winner === side} on:click={() => setWinner(side)}>{name}</button>
					{/each}
				</div>
			</div>
		</div>

		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" disabled={winner === null} on:click={addGame}>Add game</button>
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
