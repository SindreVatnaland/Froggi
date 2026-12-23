<script lang="ts">
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import QrReveal from '$lib/components/QrReveal.svelte';
	import Page from '$lib/components/Page.svelte';
	import { ConnectionState, InGameState } from '$lib/models/enum';
	import { obsStatus, OBS_STATUS_TEXT } from '$lib/utils/obsStatus';
	import { CommandType } from '$lib/models/types/commandTypes';
	import ReplayBufferHandler from '$lib/components/dashboard/ReplayBufferHandler.svelte';
	import ObsScenes from '$lib/components/dashboard/ObsCommands/ObsScenes.svelte';
	import { onMount } from 'svelte';
	import StreamPreview from '$lib/components/dashboard/StreamPreview.svelte';
	import StrikePreview from '$lib/components/dashboard/StrikePreview.svelte';
	import TeamNamesModal from '$lib/components/dashboard/Modals/TeamNamesModal.svelte';
	import SetGamesModal from '$lib/components/dashboard/Modals/SetGamesModal.svelte';
	import SetNamesModal from '$lib/components/dashboard/Modals/SetNamesModal.svelte';
	import StartggConnectModal from '$lib/components/dashboard/Modals/StartggConnectModal.svelte';
	import StartggCard from '$lib/components/dashboard/StartggCard.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { teamDisplayName } from '$lib/utils/teams';
	import ScoreUpdateModal from '$lib/components/dashboard/Modals/ScoreUpdateModal.svelte';
	import TagUpdateModal from '$lib/components/dashboard/Modals/TagUpdateModal.svelte';
	import SliderInput from '$lib/components/input/SliderInput.svelte';
	import { RefreshCw } from 'lucide-svelte';
	import ObsIntegration from '$lib/components/obs/ObsIntegration.svelte';
	import {
		controller,
		currentPlayers,
		electronEmitter,
		gameFrame,
		gameScore,
		gameSettings,
		gameState,
		isElectron,
		obsConnection,
		obsProcessStatus,
		recentGames,
		sceneSwitch,
		strikeState,
		isAuthorized,
		tailscaleStatus,
		strikeTokens,
		startgg,
		teamNames,
		ngrokStatus,
		urls,
		remoteAccess,
	} from '$lib/utils/store.svelte';
	import { stageNameByExternalId } from '$lib/models/constants/ids';
	import { gameWinnerSlot, findSettingsPlayer } from '$lib/utils/gamePredicates';
	import { sidesOf } from '$lib/utils/sides';

	let isScoreModalOpen = false;
	let isTagModalOpen = false;

	$: p1 = $currentPlayers?.at(0);
	$: p2 = $currentPlayers?.at(1);
	// Singles / Doubles: Auto follows the game being played (Slippi teams flag); you can force either.
	const FORMAT_KEY = 'froggi.dashboard.format';
	type DashFormat = 'auto' | 'singles' | 'doubles';
	let formatPref: DashFormat = 'auto';
	onMount(() => (formatPref = (localStorage.getItem(FORMAT_KEY) as DashFormat) || 'auto'));
	const setFormat = (f: DashFormat) => {
		formatPref = f;
		localStorage.setItem(FORMAT_KEY, f);
	};
	const FORMATS: { value: DashFormat; label: string }[] = [
		{ value: 'auto', label: 'Auto' },
		{ value: 'singles', label: 'Singles' },
		{ value: 'doubles', label: 'Doubles' },
	];
	// During a set the set's names win (players can type their own on their phone), and it knows its format before the first game.
	$: inSet = !!$strikeState && $strikeState.phase !== 'lobby';
	// null while another match is on stream (ranked, a friendly): the score and the games are that one's.
	$: setOnStream = inSet && !$strikeState?.elsewhere ? $strikeState : null;
	$: isDoubles = formatPref === 'doubles' || (formatPref === 'auto' && (setInProgress && setOnStream?.ruleset ? setOnStream.ruleset === 'doubles' : !!$gameSettings?.isTeams));
	// In doubles the live players are in slot order: [T1P1, T2P1, T1P2, T2P2].
	$: team1Auto = teamDisplayName('', [$currentPlayers?.[0], $currentPlayers?.[2]], 'Team 1');
	$: team2Auto = teamDisplayName('', [$currentPlayers?.[1], $currentPlayers?.[3]], 'Team 2');
	$: p1Name = setOnStream ? setOnStream.p1Name : isDoubles ? teamDisplayName($teamNames[0], [$currentPlayers?.[0], $currentPlayers?.[2]], 'Team 1') : p1?.displayName?.length ? p1.displayName : 'Player 1';
	$: p2Name = setOnStream ? setOnStream.p2Name : isDoubles ? teamDisplayName($teamNames[1], [$currentPlayers?.[1], $currentPlayers?.[3]], 'Team 2') : p2?.displayName?.length ? p2.displayName : 'Player 2';
	let isTeamNamesOpen = false;
	let isSetGamesOpen = false;
	let isSetNamesOpen = false;
	const editNames = () => (setOnStream ? (isSetNamesOpen = true) : isDoubles ? (isTeamNamesOpen = true) : (isTagModalOpen = true));
	// During a set the set's own score (it includes results reported by hand); otherwise Slippi's.
	$: score0 = $gameScore?.at(0) ?? 0;
	$: score1 = $gameScore?.at(1) ?? 0;
	// One games list for the set (Slippi, artificial, from replay) — the striking set follows it.
	const openEditGames = () => (isScoreModalOpen = true);
	$: obsConnected = $obsConnection?.state === ConnectionState.Connected;
	$: obsState = obsStatus($obsConnection, $obsProcessStatus?.running);
	$: obsWebsocketDisabled = $obsProcessStatus?.running && $obsProcessStatus?.websocketEnabled === false;
	$: isLive = $gameState !== InGameState.Inactive;

	$: p1Idx = p1?.playerIndex ?? 0;
	$: p2Idx = p2?.playerIndex ?? 1;
	$: p1Frame = $gameFrame?.players?.[p1Idx]?.post;
	$: p2Frame = $gameFrame?.players?.[p2Idx]?.post;
	$: p1Stocks = p1Frame?.stocksRemaining ?? 0;
	$: p2Stocks = p2Frame?.stocksRemaining ?? 0;
	$: p1Percent = Math.floor(p1Frame?.percent ?? 0);
	$: p2Percent = Math.floor(p2Frame?.percent ?? 0);
	$: p1CharId = findSettingsPlayer($gameSettings?.players, p1Idx)?.characterId ?? 0;
	$: p2CharId = findSettingsPlayer($gameSettings?.players, p2Idx)?.characterId ?? 0;
	$: p1ColorId = findSettingsPlayer($gameSettings?.players, p1Idx)?.characterColor ?? 0;
	$: p2ColorId = findSettingsPlayer($gameSettings?.players, p2Idx)?.characterColor ?? 0;
	$: stageId = $gameSettings?.stageId ?? -1;
	$: stageName = stageNameByExternalId[stageId] ?? '';
	$: gameNum = $recentGames.length + 1;

	// Damage shake tracking
	let p1DamageTick = 0;
	let p2DamageTick = 0;
	let p1PrevPercent = -1;
	let p2PrevPercent = -1;

	$: if (isLive && p1Percent !== p1PrevPercent) {
		if (p1PrevPercent >= 0 && p1Percent > p1PrevPercent) p1DamageTick++;
		p1PrevPercent = p1Percent;
	}
	$: if (isLive && p2Percent !== p2PrevPercent) {
		if (p2PrevPercent >= 0 && p2Percent > p2PrevPercent) p2DamageTick++;
		p2PrevPercent = p2Percent;
	}

	// OBS
	$: obsItems = $obsConnection?.items ?? [];
	$: activeItemNames = obsItems.filter((i) => i.sceneItemEnabled).map((i) => i.sourceName);
	$: obsInputs = ($obsConnection?.inputs ?? []).filter(
		(input) => activeItemNames.includes(input.inputName) || input.inputKind === 'coreaudio_input_capture'
	);

	let controllerEnabled = false;
	let sceneSwitchEnabled = false;
	$: controllerEnabled = $controller.enabled ?? false;
	$: sceneSwitchEnabled = $sceneSwitch?.enabled ?? false;

	const toggleController = () => {
		$electronEmitter.emit('ControllerCommandStateToggle');
	};
	const toggleSceneSwitch = () => {
		$electronEmitter.emit('SceneSwitchCommandStateToggle');
	};
	const toggleObsItem = (sceneItemId: number, enabled: boolean) =>
		$electronEmitter.emit('ExecuteCommand', CommandType.Obs, 'SetSceneItemEnabled', {
			sceneName: $obsConnection?.scenes?.currentProgramSceneName ?? '',
			sceneItemId,
			sceneItemEnabled: enabled,
		});
	const updateVolume = (inputName: string, volume: number) =>
		$electronEmitter.emit('ExecuteCommand', CommandType.Obs, 'SetInputVolume', {
			inputName,
			inputVolumeMul: volume,
		});

	const hideOnError = (e: Event) => {
		(e.currentTarget as HTMLImageElement).style.display = 'none';
	};

	$: matchId = $gameSettings?.matchInfo?.matchId ?? '';
	$: isOnline = ngrokRunning;
	// Striking links: Tailscale's permanent address when it's on (public, works online and at the venue),
	// else ngrok when it runs, else this network's address.
	$: strikeBase = $remoteAccess.tailscale ?? (isOnline ? $remoteAccess.ngrok : undefined) ?? $urls?.external ?? '';
	// Player links carry each player's secret token (only the app window receives them).
	// Swapped sides (Fix set…): each side's phone is the other link (phones keep their link).
	$: linkOf = (side: 1 | 2) => ($strikeState?.sidesSwapped ? (side === 1 ? 2 : 1) : side);
	$: strikeP1Url = strikeBase && $strikeTokens ? `${strikeBase}/set/p/${linkOf(1)}?t=${$strikeTokens[linkOf(1)]}` : '';
	$: strikeP2Url = strikeBase && $strikeTokens ? `${strikeBase}/set/p/${linkOf(2)}?t=${$strikeTokens[linkOf(2)]}` : '';
	// One code for this setup, whoever plays: each player taps their name.
	$: stationUrl = strikeBase && $strikeTokens ? `${strikeBase}/set/station?k=${$strikeTokens.station}` : '';
	onMount(() => $electronEmitter.emit('StrikePlayerTokensRequest'));
	// Remote dashboards (TO's phone with the host password) get the links once authorized.
	let tokensAsked = false;
	$: if ($isAuthorized && !$isElectron && !tokensAsked) {
		tokensAsked = true;
		$electronEmitter.emit('StrikePlayerTokensRequest');
	}

	$: tsInstalled = $tailscaleStatus?.installed ?? false;
	$: tsAuthenticated = $tailscaleStatus?.authenticated ?? false;
	// Bound to its switch, which goes back by itself when it didn't work: every status sets this again.
	let tsFunnelActive = false;
	$: tsFunnelActive = $tailscaleStatus?.funnelActive ?? false;
	$: tsConfigured = tsInstalled && tsAuthenticated;
	$: ngrokInstalled = $ngrokStatus?.installed ?? false;
	$: ngrokAuthenticated = $ngrokStatus?.authenticated ?? false;
	$: ngrokRunning = $ngrokStatus?.running ?? false;
	$: ngrokConfigured = ngrokInstalled && ngrokAuthenticated;

	const toggleTailscaleFunnel = () => $electronEmitter.emit('TailscaleFunnel', tsFunnelActive);
	const toggleNgrok = () => ngrokRunning
		? $electronEmitter.emit('NgrokStop')
		: $electronEmitter.emit('NgrokStart');

	let _ngrokAutoStarted = false;
	$: if ($isElectron && !_ngrokAutoStarted && ngrokConfigured && !ngrokRunning) {
		_ngrokAutoStarted = true;
		$electronEmitter.emit('NgrokStart');
	}

	let ngrokRefreshHint = false;
	let _prevMatchId = '';
	$: {
		const mid = matchId;
		if (ngrokRunning && mid && mid !== _prevMatchId && _prevMatchId !== '') {
			ngrokRefreshHint = true;
		}
		_prevMatchId = mid;
	}
	const restartNgrok = () => {
		$electronEmitter.emit('NgrokRestart');
		ngrokRefreshHint = false;
	};

	$: sides = [
		{ name: p1Name, link: strikeP1Url, score: score0 },
		{ name: p2Name, link: strikeP2Url, score: score1 },
	];
	$: fighters = [
		{ name: p1Name, char: p1CharId, color: p1ColorId, stocks: p1Stocks, percent: p1Percent, hits: p1DamageTick, pose: 'vs-left' },
		{ name: p2Name, char: p2CharId, color: p2ColorId, stocks: p2Stocks, percent: p2Percent, hits: p2DamageTick, pose: 'vs-right' },
	];
	$: ngrokLoading = ngrokConfigured && ngrokRunning && !$remoteAccess.ngrok;

	$: strikePhase = $strikeState?.phase ?? 'lobby';
	$: setComplete = strikePhase === 'setComplete';
	$: setInProgress = strikePhase !== 'lobby' && strikePhase !== 'setComplete';

	$: buffActive = $obsConnection?.replayBufferState?.outputActive ?? false;

	const SET_BOS: (3 | 5)[] = [3, 5];
	$: bestOf = inSet && $strikeState ? $strikeState.bestOf : ($gameSettings?.matchInfo?.bestOf ?? 3);
	let isStartSetModalOpen = false;
	let setP1Name = '';
	let setP2Name = '';
	let setBo: 3 | 5 = 3;
	let setRound = '';
	let setAllowAgreement = true;
	let isStartggOpen = false;

	// Doubles: each team's player tags (lower port first) — [Team 1: P1, P2], [Team 2: P1, P2].
	let setTags: { p1: [string, string]; p2: [string, string] } = { p1: ['', ''], p2: ['', ''] };
	const openStartSetModal = () => {
		if (isDoubles) {
			setP1Name = $teamNames[0] ?? '';
			setP2Name = $teamNames[1] ?? '';
			const tag = (i: number) => $currentPlayers?.[i]?.displayName ?? '';
			setTags = { p1: [tag(0), tag(2)], p2: [tag(1), tag(3)] };
		} else {
			setP1Name = p1Name;
			setP2Name = p2Name;
		}
		setRound = '';
		isStartSetModalOpen = true;
	};
	/** A team's name: typed, else "Tag & Tag" when both tags are typed, else Team N. */
	const typedTeamName = (name: string, tags: [string, string], n: 1 | 2) =>
		name.trim() || (tags[0].trim() && tags[1].trim() ? `${tags[0].trim()} & ${tags[1].trim()}` : `Team ${n}`);

	const confirmStartSet = () => {
		if (isDoubles) {
			$electronEmitter.emit('StartSet', typedTeamName(setP1Name, setTags.p1, 1), typedTeamName(setP2Name, setTags.p2, 2), setBo, setAllowAgreement, 'doubles', {
				names: [setP1Name.trim(), setP2Name.trim()],
				tags: setTags,
			}, setRound);
		} else {
			$electronEmitter.emit('StartSet', setP1Name || p1Name, setP2Name || p2Name, setBo, setAllowAgreement, 'singles', undefined, setRound);
		}
		isStartSetModalOpen = false;
	};
	let copied = '';
	const copy = async (text: string) => {
		await navigator.clipboard.writeText(text);
		copied = text;
		setTimeout(() => (copied = ''), 2000);
	};

	const enableReplayBuffer = () => {
		$electronEmitter.emit('EnableReplayBuffer');
	};
</script>

<Page>
	<svelte:fragment slot="actions">
		<button class="btn" on:click={openEditGames}>Edit games</button>
		<button class="btn" class:btn-main={!setInProgress} on:click={openStartSetModal}>{setInProgress ? 'New set' : 'Start set'}</button>
	</svelte:fragment>

	<!-- ── The set ── -->
	<div class="frame">
		<div class="match">
			{#each sides as side, i}
				<div class="side" class:right={i === 1}>
					<button class="name" title="Change the names" on:click={editNames}>{side.name}</button>
					{#if side.link}
						<button class="btn-quiet" on:click={() => copy(side.link)}>{copied === side.link ? 'Copied' : 'Copy striking link'}</button>
					{:else if ngrokLoading}
						<span class="note">Getting the striking link…</span>
					{/if}
				</div>
				{#if i === 0}
					<div class="middle">
						<button class="score" title="Edit games" on:click={openEditGames}>{score0}<span>–</span>{score1}</button>
						{#if setOnStream?.round}<span class="note">{setOnStream.round}</span>{/if}
						{#if stationUrl}
							<QrReveal value={stationUrl} size={96} text="QR code for both phones" />
							<button class="btn-quiet" on:click={() => copy(stationUrl)}>{copied === stationUrl ? 'Copied' : 'Copy link'}</button>
						{/if}
					</div>
				{/if}
			{/each}
		</div>
		{#if setInProgress && !setOnStream}
			<p class="row note"><span>Another match is on stream. The set goes on with its next game.</span></p>
		{/if}
		<div class="row wrap">
			<div class="choices grow">
				{#each FORMATS as f (f.value)}
					<button class="choice" aria-pressed={formatPref === f.value} on:click={() => setFormat(f.value)}>
						{f.value === 'auto' ? `Auto (${isDoubles ? 'doubles' : 'singles'})` : f.label}
					</button>
				{/each}
			</div>
			{#if inSet || $gameSettings?.matchInfo?.mode !== 'ranked'}
				<div class="choices">
					{#each SET_BOS as bo}
						<button class="choice" aria-pressed={bestOf === bo} on:click={() => $electronEmitter.emit('BestOfUpdate', bo)}>Best of {bo}</button>
					{/each}
				</div>
			{/if}
			{#if $isElectron && ngrokConfigured}
				<label class="online"><span class="note">Online</span><input type="checkbox" class="switch" checked={isOnline} on:change={toggleNgrok} /></label>
			{/if}
			<button class="btn" on:click={() => (isSetGamesOpen = true)}>Fix set…</button>
		</div>
		{#if !strikeBase}
			<p class="row note"><span>There is no address for striking links yet. <a class="underline" href="/settings#remote-access">Set up Tailscale or ngrok</a>.</span></p>
		{/if}
		<!-- Games of the set (one list, Edit Games): winner from the set score, so overrides count. -->
		{#each $recentGames as game, i}
			{@const win = gameWinnerSlot($recentGames, i)}
			{@const [first, second] = sidesOf(game).map(([player]) => player)}
			<button class="row game" title={game.resultOverride ? `Changed by the host: ${game.resultOverride.note}` : 'Edit games'} on:click={openEditGames}>
				<span class="note">Game {i + 1}{game.isMock ? ', added by hand' : ''}</span>
				<img class:lost={win !== 0} src="/image/characters/{first?.characterId ?? 0}/{first?.characterColor ?? 0}/stock.png" alt={win === 0 ? `${p1Name} won` : ''} />
				<span class="stage-name">{stageNameByExternalId[game.settings?.stageId ?? -1] ?? 'Unknown stage'}{game.resultOverride ? ' (changed)' : ''}</span>
				<img class:lost={win !== 1} src="/image/characters/{second?.characterId ?? 0}/{second?.characterColor ?? 0}/stock.png" alt={win === 1 ? `${p2Name} won` : ''} />
			</button>
		{/each}
	</div>

	<StartggCard connect={() => (isStartggOpen = true)} />

	<!-- ── Stage striking (live, with host overrides) ── -->
	<StrikePreview />

	<!-- ── Live game ── -->
	{#if isLive}
		<h2 class="heading">Game {gameNum}, live</h2>
		<div class="frame live">
			{#each fighters as fighter, i}
				<div class="fighter" class:right={i === 1}>
					<span class="fighter-name">{fighter.name}</span>
					{#key fighter.hits}
						<img class="render" src="/image/characters/{fighter.char}/{fighter.color}/{fighter.pose}.png" alt="" on:error={hideOnError} />
					{/key}
					<span class="stocks">
						{#each [0, 1, 2, 3] as stock}
							<img class:lost={fighter.stocks <= stock} src="/image/characters/{fighter.char}/{fighter.color}/stock.png" alt="" />
						{/each}
					</span>
					<span class="percent">{fighter.percent}%</span>
				</div>
				{#if i === 0}
					<div class="stage">
						{#if stageId}<img src="/image/stages/{stageId}.png" alt="" on:error={hideOnError} />{/if}
						<span class="note">{stageName}</span>
						<span class="tag">{$gameState}</span>
					</div>
				{/if}
			{/each}
		</div>
	{/if}

	<StreamPreview />

	<!-- ── OBS ── -->
	<h2 class="heading">OBS controls</h2>
	{#if obsConnected}
		<div class="panels">
			<div class="frame panel">
				<b>Scenes</b>
				<ObsScenes />
			</div>
			<div class="frame panel">
				<b>Replay buffer</b>
				{#if buffActive}
					<p class="status"><span class="dot dot-ok" /> <span>Running</span></p>
					<ReplayBufferHandler />
				{:else}
					<button class="btn" on:click={enableReplayBuffer}>Keep the last 30 seconds</button>
				{/if}
			</div>
			{#if obsItems.length > 0}
				<div class="frame panel">
					<b>In this scene</b>
					{#each obsItems as item}
						<label class="item">
							<span>{item.sourceName}</span>
							<input type="checkbox" class="switch" bind:checked={item.sceneItemEnabled} on:change={() => toggleObsItem(item.sceneItemId, item.sceneItemEnabled)} />
						</label>
					{/each}
				</div>
			{/if}
			{#if obsInputs.length > 0}
				<div class="frame panel">
					<b>Volume</b>
					{#each obsInputs as input (input.inputName)}
						<SliderInput label={input.inputName} bind:value={input.volume.inputVolumeMul} on:change={(e) => updateVolume(input.inputName, e.detail)} />
					{/each}
				</div>
			{/if}
		</div>
	{:else}
		<div class="frame">
			<div class="row">
				<span class="dot" class:dot-danger={obsState === 'closed'} class:dot-warning={obsState !== 'closed'} />
				<b class="grow">{obsWebsocketDisabled ? "OBS's WebSocket is off" : $obsConnection?.state === ConnectionState.Searching ? 'Connecting to OBS…' : OBS_STATUS_TEXT[obsState]}</b>
				<ObsIntegration cls="btn" />
			</div>
		</div>
	{/if}

	<div class="head">
		<h2 class="heading">Automation</h2>
		<a class="btn-quiet" href="/obs/flows">All flows</a>
	</div>
	<div class="frame">
		<label class="row">
			<b class="grow">Controller commands</b>
			<input type="checkbox" class="switch" bind:checked={controllerEnabled} on:change={toggleController} />
		</label>
		<label class="row">
			<b class="grow">Scene switching</b>
			<input type="checkbox" class="switch" bind:checked={sceneSwitchEnabled} on:change={toggleSceneSwitch} />
		</label>
	</div>

	<!-- ── Addresses from outside ── -->
	{#if $isElectron}
		<h2 class="heading">Connectivity</h2>
		<div class="frame">
			<div class="row wrap">
				<span class="grow">
					<b>Tailscale</b>
					{#if $remoteAccess.tailscale}<SecretUrl class="note" value={$remoteAccess.tailscale ?? ''} />
					{:else}<span class="note">Always the same address</span>{/if}
				</span>
				{#if !tsConfigured}
					<a class="btn" href="/settings#remote-access">Set up</a>
				{:else}
					{#if $remoteAccess.tailscale}
						<button class="btn" on:click={() => copy($remoteAccess.tailscale ?? '')}>{copied === $remoteAccess.tailscale ? 'Copied' : 'Copy'}</button>
					{/if}
					<input type="checkbox" class="switch" aria-label="Tailscale" bind:checked={tsFunnelActive} on:change={toggleTailscaleFunnel} />
				{/if}
			</div>
			<div class="row wrap">
				<span class="grow">
					<b>ngrok</b>
					{#if ngrokRunning && $remoteAccess.ngrok}<SecretUrl class="note" value={$remoteAccess.ngrok ?? ''} />
					{:else}<span class="note">{ngrokLoading ? 'Starting…' : 'A new address each time'}</span>{/if}
				</span>
				{#if !ngrokConfigured}
					<a class="btn" href="/settings#remote-access">Set up</a>
				{:else}
					{#if ngrokRunning && $remoteAccess.ngrok}
						<button class="btn" on:click={() => copy($remoteAccess.ngrok ?? '')}>{copied === $remoteAccess.ngrok ? 'Copied' : 'Copy'}</button>
						<!-- Filled after a new opponent: the last one still has the old address. -->
						<button class="btn btn-icon" class:btn-main={ngrokRefreshHint} title="Get a new address" on:click={restartNgrok}><RefreshCw size={14} /></button>
					{/if}
					<input type="checkbox" class="switch" aria-label="ngrok" checked={ngrokRunning} on:change={toggleNgrok} />
				{/if}
			</div>
			<div class="row">
				<span class="grow">
					<b>start.gg</b>
					<span class="note">{$startgg?.user ? `Connected as ${$startgg.user}` : 'Not connected'}</span>
				</span>
				{#if $startgg?.user}
					<button class="btn" on:click={() => $electronEmitter.emit('StartggDisconnect')}>Disconnect</button>
				{:else}
					<button class="btn" on:click={() => (isStartggOpen = true)}>Connect</button>
				{/if}
			</div>
		</div>
	{/if}
</Page>

<ScoreUpdateModal bind:open={isScoreModalOpen} names={[p1Name, p2Name]} addNames={setInProgress && $strikeState ? [$strikeState.p1Name, $strikeState.p2Name] : [p1Name, p2Name]} />
<TagUpdateModal bind:open={isTagModalOpen} />
<TeamNamesModal bind:open={isTeamNamesOpen} placeholders={[team1Auto, team2Auto]} />
<SetGamesModal bind:open={isSetGamesOpen} names={[p1Name, p2Name]} />
<SetNamesModal bind:open={isSetNamesOpen} />
<StartggConnectModal bind:open={isStartggOpen} />

<Modal bind:open={isStartSetModalOpen} on:close={() => (isStartSetModalOpen = false)}>
	<form class="dialog" on:submit|preventDefault={confirmStartSet}>
		<p class="dialog-title">Start set</p>
		{#if isDoubles}
			<div class="names">
				<span>Team 1</span>
				<input class="field" aria-label="Team 1" bind:value={setP1Name} placeholder={typedTeamName('', setTags.p1, 1)} />
				<input class="field" aria-label="Team 1, player on port 1" bind:value={setTags.p1[0]} placeholder="Player tag (port 1)" />
				<input class="field" aria-label="Team 1, other player" bind:value={setTags.p1[1]} placeholder="Player tag" />
			</div>
			<div class="names">
				<span>Team 2</span>
				<input class="field" aria-label="Team 2" bind:value={setP2Name} placeholder={typedTeamName('', setTags.p2, 2)} />
				<input class="field" aria-label="Team 2, player on the lower port" bind:value={setTags.p2[0]} placeholder="Player tag (lower port)" />
				<input class="field" aria-label="Team 2, other player" bind:value={setTags.p2[1]} placeholder="Player tag" />
			</div>
		{:else}
			<label class="names">Player 1 <input class="field" bind:value={setP1Name} placeholder="Tag" /></label>
			<label class="names">Player 2 <input class="field" bind:value={setP2Name} placeholder="Tag" /></label>
		{/if}
		<div class="choices">
			{#each SET_BOS as bo}
				<button type="button" class="choice" aria-pressed={setBo === bo} on:click={() => (setBo = bo)}>Best of {bo}</button>
			{/each}
		</div>
		<label class="names">Round <input class="field" bind:value={setRound} maxlength="60" placeholder="Winners Final" /></label>
		<label class="item">
			<span>Players may agree to replay a stage DSR blocks</span>
			<input type="checkbox" class="switch" bind:checked={setAllowAgreement} />
		</label>
		<p class="item"><span>Stages</span><span class="note">{isDoubles ? 'BF, DL, FD, PS, YS' : 'BF, DL, FD, FoD, YS. Counterpick: PS'}</span></p>
		<div class="dialog-actions">
			<button class="btn" type="button" on:click={() => (isStartSetModalOpen = false)}>Cancel</button>
			<button class="btn btn-main">Start</button>
		</div>
	</form>
</Modal>

<style>
	.match { display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; gap: 0.75rem; padding: 0.875rem; }
	.match + .row { border-top: 1px solid var(--line-color); }
	.side { display: flex; flex-direction: column; align-items: flex-start; gap: 0.5rem; min-width: 0; }
	.side .btn-quiet { text-align: inherit; }
	.name { max-width: 100%; overflow: hidden; font-size: 1rem; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
	.name:hover, .score:hover { text-decoration: underline; text-underline-offset: 3px; }
	.right { align-items: flex-end; }
	.middle { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }
	/* The one big number of the page. */
	.score { display: flex; gap: 0.5rem; font-size: 2.25rem; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
	.score span { color: var(--line-color); }
	.online { display: flex; align-items: center; gap: 0.5rem; }

	.game { min-height: 0; padding-block: 0.375rem; }
	.game .note { flex: 1; }
	.game img, .stocks img { width: 1.25rem; height: 1.25rem; object-fit: contain; }
	.stage-name { width: 10rem; text-align: center; }
	.lost { opacity: 0.2; }

	.live { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 0.75rem; padding: 0.875rem; }
	.fighter { display: flex; flex-direction: column; align-items: flex-start; gap: 0.375rem; min-width: 0; }
	.fighter.right { align-items: flex-end; }
	.fighter-name { max-width: 100%; overflow: hidden; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
	.render { width: 100%; max-width: 8rem; object-fit: contain; animation: hit 0.45s ease-out; }
	.stocks { display: flex; gap: 0.125rem; }
	.right .stocks { flex-direction: row-reverse; }
	.percent { font-size: 1.375rem; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
	.stage { display: flex; flex-direction: column; align-items: center; gap: 0.375rem; }
	.stage img { width: 6.5rem; border-radius: 0.25rem; }
	@keyframes hit {
		15%, 45% { transform: translateX(-5px) rotate(-2deg); }
		30%, 60% { transform: translateX(5px) rotate(2deg); }
		75% { transform: translateX(-2px); }
	}

	.panels { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); gap: 0.75rem; }
	.panel { display: flex; flex-direction: column; align-items: flex-start; gap: 0.5rem; padding: 0.875rem; }
	.panel b { font-weight: 600; }
	.status { display: flex; align-items: center; gap: 0.5rem; }
	.item { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; width: 100%; }
	.head { display: flex; align-items: baseline; justify-content: space-between; margin-top: 1.5rem; }
	.head .heading { margin-top: 0; }
	.names { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.8125rem; font-weight: 600; }
	@media (max-width: 640px) { .stage-name { width: auto; } }
</style>
