<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import type {
		GameStartTypeExtended,
		GameStats,
		MatchInfoExtended,
	} from '$lib/models/types/slippiData';
	import { currentPlayers, electronEmitter, recentGames } from '$lib/utils/store.svelte';
	import { STAGE_DATA, Stage } from '$lib/models/constants/stageData';
	import { Character } from '$lib/models/enum';
	import { CHARACTERS_EXTERNAL_INTERNAL } from '$lib/models/constants/characterData';
	import type { PlayerType, PostFrameUpdateType, PreFrameUpdateType } from '../../../models/types/slippiTypes';
	import GameStage from './GameStage.svelte';
	import CharacterIcon from './CharacterIcon.svelte';
	import Select from '$lib/components/input/Select.svelte';
	import { cloneDeep } from 'lodash';
	import { findSettingsPlayer } from '$lib/utils/gamePredicates';

	export let open: boolean;
	export let selectedGameIndex: number;
	/** Prefill (Report result… on the striking card): the current characters, stage and live stocks. */
	export let preset: { chars?: [number | null, number | null]; stageId?: number | null; stocks?: [number, number] } | undefined = undefined;
	let presetApplied = false;
	$: if (!open) presetApplied = false;

	// Frames are keyed by port index — use the real ports (e.g. 1 + 3), not 0/1.
	const p1Port = $currentPlayers.at(0)?.playerIndex ?? 0;
	const p2Port = $currentPlayers.at(1)?.playerIndex ?? 1;

	let game: GameStats = {
		gameEnd: {
			gameEndMethod: 2,
			lrasInitiatorIndex: -1,
			placements: [
				{ playerIndex: 0, position: 0 },
				{ playerIndex: 1, position: 1 },
				{ playerIndex: 2, position: 1 },
				{ playerIndex: 3, position: 1 },
			],
		},
		isMock: true,
		lastFrame: {
			frame: 0,
			followers: [],
			players: {
				[p1Port]: {
					pre: {} as PreFrameUpdateType,
					post: {
						playerIndex: p1Port,
						internalCharacterId: CHARACTERS_EXTERNAL_INTERNAL[Character.Falcon],
						stocksRemaining: 1,
					} as PostFrameUpdateType,
				},
				[p2Port]: {
					pre: {} as PreFrameUpdateType,
					post: {
						playerIndex: p2Port,
						internalCharacterId: CHARACTERS_EXTERNAL_INTERNAL[Character.Falcon],
						stocksRemaining: 1,
					} as PostFrameUpdateType,
				},
			},
		},
		postGameStats: null,
		score: [0, 0],
		// A copy — editing the form must not change the last recorded game.
		settings:
			cloneDeep($recentGames.at(-1)?.settings) ??
			({
				players: [
					{
						playerIndex: 0,
						port: 1,
						characterId: Character.Falcon,
						startStocks: 4,
						characterColor: 0,
						connectCode: '',
						displayName: 'Player 1',
						userId: '',
					},
					{
						playerIndex: 1,
						port: 2,
						characterId: Character.Falcon,
						startStocks: 4,
						characterColor: 0,
						connectCode: '',
						displayName: 'Player 2',
						userId: '',
					},
				] as PlayerType[],
				matchInfo: {} as MatchInfoExtended,
				timerType: 2,
				stageId: Stage.BATTLEFIELD,
				startingTimerSeconds: 480,
			} as GameStartTypeExtended),
		timestamp: null,
		isReplay: false,
	};

	const handleStockChange = (playerIndex: number, stockNumber: number) => {
		if (!game.lastFrame?.players?.[playerIndex]) return;
		game.lastFrame.players[playerIndex]!.post.stocksRemaining = stockNumber;
	};

	const handleCharacterChange = (playerIndex: number, event: CustomEvent<Character>) => {
		const characterId = Number(event.detail);
		const settingsPlayer = findSettingsPlayer(game.settings?.players, playerIndex);
		if (!settingsPlayer || !game.lastFrame?.players?.[playerIndex]) return;
		settingsPlayer.characterId = characterId;
		game.lastFrame.players[playerIndex]!.post.internalCharacterId =
			CHARACTERS_EXTERNAL_INTERNAL[characterId];
	};

	const handleStageChange = (event: CustomEvent<Stage>) => {
		const stageId = Number(event.detail);
		if (!game.settings) return;
		game.settings.stageId = stageId;
	};

	const handleWinnerChange = (playerIndex: number) => {
		if (!game.gameEnd) return;
		const placements = cloneDeep(game.gameEnd.placements);
		for (let placement of placements) {
			placement.position = placement.playerIndex === playerIndex ? 0 : 1;
		}
		game.gameEnd.placements = placements;
	};

	const getDisplayName = (playerIndex: number) => {
		const displayName = $currentPlayers.at(playerIndex)?.displayName;
		return displayName?.length ? displayName : `Player${playerIndex + 1}`;
	};

	const hasGameWinner = () => {
		return (
			game.gameEnd.placements[$currentPlayers.at(0)?.playerIndex ?? 0].position === 0 ||
			game.gameEnd.placements[$currentPlayers.at(1)?.playerIndex ?? 1].position === 0
		);
	};

	$: if (open && preset && !presetApplied) {
		presetApplied = true;
		const [c1, c2] = preset.chars ?? [null, null];
		if (c1 != null) handleCharacterChange(p1Port, new CustomEvent('change', { detail: c1 as Character }));
		if (c2 != null) handleCharacterChange(p2Port, new CustomEvent('change', { detail: c2 as Character }));
		if (preset.stageId != null && game.settings) game.settings.stageId = preset.stageId;
		if (preset.stocks) {
			handleStockChange(p1Port, preset.stocks[0]);
			handleStockChange(p2Port, preset.stocks[1]);
		}
		game = game;
	}

	const addGame = () => {
		$electronEmitter.emit('RecentGamesMock', game, selectedGameIndex);
		open = false;
	};

	$: p1Idx = $currentPlayers.at(0)?.playerIndex ?? 0;
	$: p2Idx = $currentPlayers.at(1)?.playerIndex ?? 1;
	$: p1Winner = game.gameEnd.placements[p1Idx]?.position === 0;
	$: p2Winner = game.gameEnd.placements[p2Idx]?.position === 0;
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 30rem); overflow-y: auto;">
		<p class="dialog-title">Add game</p>

		<div class="frame">
			{#each [p1Idx, p2Idx] as portIndex, slot}
				<div class="row flex-wrap">
					<b class="player">{getDisplayName(slot)}</b>
					<div class="grow" style="min-width: 8rem;">
						<Select on:change={(e) => handleCharacterChange(portIndex, e)}>
							{#each Object.entries(Character).filter(([_, name]) => typeof name === 'string') as [id, name]}
								<option selected={id === `${findSettingsPlayer(game.settings?.players, portIndex)?.characterId}`} value={id}>{name}</option>
							{/each}
						</Select>
					</div>
					<div class="stocks">
						<button class="choice" title="No stocks left" aria-label="No stocks left" on:click={() => handleStockChange(portIndex, 0)}>0</button>
						{#each [0, 1, 2, 3] as stock}
							<button
								class="stock"
								class:left={(game?.lastFrame?.players[portIndex]?.post.stocksRemaining ?? 0) > stock}
								title="{stock + 1} left"
								aria-label="{stock + 1} left"
								on:click={() => handleStockChange(portIndex, stock + 1)}
							>
								<CharacterIcon characterId={game?.settings?.players[portIndex]?.characterId ?? 0} />
							</button>
						{/each}
					</div>
				</div>
			{/each}
			<div class="row">
				<b class="player">Stage</b>
				<div class="grow">
					<Select on:change={handleStageChange}>
						{#each Object.entries(STAGE_DATA) as [id, stage_data]}
							<option selected={id === `${game?.settings?.stageId}`} value={id}>
								{stage_data.name}
							</option>
						{/each}
					</Select>
				</div>
				<div class="stage"><GameStage stageId={game?.settings?.stageId} class="w-full h-full" objectFit="cover" /></div>
			</div>
			<div class="row">
				<b class="player">Winner</b>
				<div class="choices grow">
					<button class="choice" aria-pressed={p1Winner} on:click={() => handleWinnerChange(0)}>{getDisplayName(0)}</button>
					<button class="choice" aria-pressed={p2Winner} on:click={() => handleWinnerChange(1)}>{getDisplayName(1)}</button>
				</div>
			</div>
		</div>

		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" disabled={!hasGameWinner()} on:click={addGame}>Add game</button>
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
