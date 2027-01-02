<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import { page } from '$lib/utils/pageStore';
	import { copyText } from '$lib/utils/copyText';
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import LinkKind from '$lib/components/LinkKind.svelte';
	import TailscaleUp from '$lib/components/TailscaleUp.svelte';
	import { publicLink } from '$lib/utils/publicLink';
	import QrReveal from '$lib/components/QrReveal.svelte';
	import Page from '$lib/components/Page.svelte';
	import { ConnectionState, InGameState } from '$lib/models/enum';
	import { obsStatus, OBS_STATUS_TEXT } from '$lib/utils/obsStatus';
	import { CommandType } from '$lib/models/types/commandTypes';
	import ReplayBufferHandler from '$lib/components/dashboard/ReplayBufferHandler.svelte';
	import ObsScenes from '$lib/components/dashboard/ObsCommands/ObsScenes.svelte';
	import { onMount } from 'svelte';
	import LiveGame from '$lib/components/dashboard/LiveGame.svelte';
	import StreamPreview from '$lib/components/dashboard/StreamPreview.svelte';
	import StrikePreview from '$lib/components/dashboard/StrikePreview.svelte';
	import TeamNamesModal from '$lib/components/dashboard/Modals/TeamNamesModal.svelte';
	import SetGamesModal from '$lib/components/dashboard/Modals/SetGamesModal.svelte';
	import SetNamesModal from '$lib/components/dashboard/Modals/SetNamesModal.svelte';
	import StartggConnectModal from '$lib/components/dashboard/Modals/StartggConnectModal.svelte';
	import StartggCard from '$lib/components/dashboard/StartggCard.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import HostSetupModal from '$lib/components/HostSetupModal.svelte';
	import { teamDisplayName } from '$lib/utils/teams';
	import EditSetModal from '$lib/components/dashboard/Modals/EditSetModal.svelte';
	import TagUpdateModal from '$lib/components/dashboard/Modals/TagUpdateModal.svelte';
	import SliderInput from '$lib/components/input/SliderInput.svelte';
	import { RefreshCw } from 'lucide-svelte';
	import ObsIntegration from '$lib/components/obs/ObsIntegration.svelte';
	import {
		controller,
		currentPlayers,
		electronEmitter,
		gameScore,
		gameSettings,
		gameState,
		ironManSession,
		isElectron,
		isMobile,
		minigame,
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
	import { gameKind, gameWinnerSlot, hasItForNow } from '$lib/utils/gamePredicates';
	import { sidesOf } from '$lib/utils/sides';
	import { isPlayed } from '$lib/utils/strikeStageStatus';
	import { hostSetup } from '$lib/utils/hostSetup';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { watch } from '$lib/utils/watch.svelte';

	let isEditSetOpen = $state(false);
	let isTagModalOpen = $state(false);

	// Singles / Doubles: Auto follows the game being played (Slippi teams flag); you can force either.
	const FORMAT_KEY = 'froggi.dashboard.format', PHONES_KEY = 'froggi.dashboard.phones';
	type DashFormat = 'auto' | 'singles' | 'doubles';
	let formatPref = $state<DashFormat>('auto');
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
	let isTeamNamesOpen = $state(false);
	let isSetGamesOpen = $state(false);
	let isSetNamesOpen = $state(false);
	const editNames = () => (setOnStream ? (isSetNamesOpen = true) : isDoubles ? (isTeamNamesOpen = true) : (isTagModalOpen = true));
	// One games list for the set (Slippi, artificial, from replay) — the striking set follows it.
	const openEditSet = () => (isEditSetOpen = true);
	const waits = waitingRow();

	let controllerEnabled = $derived($controller.enabled ?? false);
	let sceneSwitchEnabled = $derived($sceneSwitch?.enabled ?? false);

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

	/** Where the players' phones are: what the host chose, else the way that works. */
	let phones = $state<'here' | 'away'>();
	let linkSetupOpen = $state(false);
	onMount(() => {
		const chosen = localStorage.getItem(PHONES_KEY);
		if (chosen === 'here' || chosen === 'away') phones = chosen;
	});
	const setPhones = (where: 'here' | 'away') => localStorage.setItem(PHONES_KEY, (phones = where));
	onMount(() => $electronEmitter.emit('StrikePlayerTokensRequest'));
	// Remote dashboards (TO's phone with the host password) get the links once authorized.
	let tokensAsked = false;

	// Bound to its switch, which goes back by itself when it didn't work: every status sets this again.
	let tsFunnelActive = $derived($tailscaleStatus?.funnelActive ?? false);

	const toggleTailscaleFunnel = () => $electronEmitter.emit('TailscaleFunnel', tsFunnelActive);
	const toggleNgrok = () => ngrokRunning
		? $electronEmitter.emit('NgrokStop')
		: $electronEmitter.emit('NgrokStart');

	let ngrokAutoStarted = false;

	let ngrokRefreshHint = $state(false);
	let prevMatchId = '';
	const restartNgrok = () => {
		$electronEmitter.emit('NgrokRestart');
		ngrokRefreshHint = false;
	};

	const SET_BOS: (3 | 5)[] = [3, 5];
	let isStartSetModalOpen = $state(false);
	let setP1Name = $state('');
	let setP2Name = $state('');
	let setBo: 3 | 5 = $state(3);
	let setRound = $state('');
	let setAllowAgreement = $state(true);
	let isStartggOpen = $state(false);

	// Doubles: each team's player tags (lower port first) — [Team 1: P1, P2], [Team 2: P1, P2].
	let setTags: { p1: [string, string]; p2: [string, string] } = $state({ p1: ['', ''], p2: ['', ''] });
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
	let copied = $state('');
	const copy = async (text: string) => {
		await copyText(text);
		copied = text;
		setTimeout(() => (copied = ''), 2000);
	};

	const enableReplayBuffer = () => {
		$electronEmitter.emit('EnableReplayBuffer');
	};
	let p1 = $derived($currentPlayers?.at(0));
	let p2 = $derived($currentPlayers?.at(1));
	// During a set the set's names win (players can type their own on their phone), and it knows its format before the first game.
	let inSet = $derived(!!$strikeState && $strikeState.phase !== 'lobby');
	// null while another match is on stream (ranked, a friendly): the score and the games are that one's.
	let setOnStream = $derived(inSet && !$strikeState?.elsewhere ? $strikeState : null);
	let strikePhase = $derived($strikeState?.phase ?? 'lobby');
	// A match of Bingo or Iron Man on stream: the score is its rounds. It is played on its own page.
	let match = $derived($minigame?.onStream ? $minigame : null);
	let setInProgress = $derived(strikePhase !== 'lobby' && strikePhase !== 'setComplete');
	let isDoubles = $derived(formatPref === 'doubles' || (formatPref === 'auto' && (setInProgress && setOnStream?.ruleset ? setOnStream.ruleset === 'doubles' : !!$gameSettings?.isTeams)));
	// In doubles the live players are in slot order: [T1P1, T2P1, T1P2, T2P2].
	let team1Auto = $derived(teamDisplayName('', [$currentPlayers?.[0], $currentPlayers?.[2]], 'Team 1'));
	let team2Auto = $derived(teamDisplayName('', [$currentPlayers?.[1], $currentPlayers?.[3]], 'Team 2'));
	let p1Name = $derived(setOnStream ? setOnStream.p1Name : isDoubles ? teamDisplayName($teamNames[0], [$currentPlayers?.[0], $currentPlayers?.[2]], 'Team 1') : p1?.displayName?.length ? p1.displayName : 'Player 1');
	let p2Name = $derived(setOnStream ? setOnStream.p2Name : isDoubles ? teamDisplayName($teamNames[1], [$currentPlayers?.[1], $currentPlayers?.[3]], 'Team 2') : p2?.displayName?.length ? p2.displayName : 'Player 2');
	// During a set the set's own score (it includes results reported by hand); otherwise Slippi's.
	let score0 = $derived($gameScore?.at(0) ?? 0);
	let score1 = $derived($gameScore?.at(1) ?? 0);
	let obsConnected = $derived($obsConnection?.state === ConnectionState.Connected);
	let obsState = $derived(obsStatus($obsConnection, $obsProcessStatus?.running));
	let obsWebsocketDisabled = $derived($obsProcessStatus?.running && $obsProcessStatus?.websocketEnabled === false);
	let isLive = $derived($gameState !== InGameState.Inactive);
	let isPlaying = $derived($gameState === InGameState.Running || $gameState === InGameState.Paused);
	let gameNum = $derived($recentGames.length + 1);
	let bestOf = $derived(inSet && $strikeState ? $strikeState.bestOf : ($gameSettings?.matchInfo?.bestOf ?? 3));
	let isBetweenGames = $derived(!match && $recentGames.length > 0 && Math.max(score0, score1) * 2 < bestOf);
	// OBS
	let obsItems = $derived($obsConnection?.items ?? []);
	let activeItemNames = $derived(obsItems.filter((i) => i.sceneItemEnabled).map((i) => i.sourceName));
	let obsInputs = $derived(($obsConnection?.inputs ?? []).filter(
		(input) => activeItemNames.includes(input.inputName) || input.inputKind === 'coreaudio_input_capture'
	));
	let matchId = $derived($gameSettings?.matchInfo?.matchId ?? '');
	let ngrokRunning = $derived($ngrokStatus?.running ?? false);
	let isOnline = $derived(ngrokRunning);
	// One code for both players' phones: each player taps their name. It carries a secret only the host gets. On this network it
	// stays the same, whoever plays. Over Tailscale (works at the venue too) or ngrok it is for one set. Without its public
	// link a Tailscale address opens only on the host's own devices (the same rule as getPublicUrl in Electron).
	let away = $derived($publicLink.url);
	let here = $derived($urls?.external ?? '');
	let phonesHere = $derived(phones ? phones === 'here' : !away);
	let linkSetup = $derived(hostSetup($ngrokStatus, $tailscaleStatus, $remoteAccess));
	/** For the phone this is open on: over https it came from anywhere, and only the set's own code counts. */
	let ownKey = $derived($page.url.protocol !== 'https:' ? $strikeTokens?.station : isPlayed($strikeState) ? $strikeTokens?.set : '');
	let stationUrl = $derived(!$strikeTokens ? '' : phonesHere ? here && `${here}/set/station?k=${$strikeTokens.station}` : isPlayed($strikeState) ? `${away}/set/station?k=${$strikeTokens.set}` : '');
	let tsInstalled = $derived($tailscaleStatus?.installed ?? false);
	let tsAuthenticated = $derived($tailscaleStatus?.authenticated ?? false);
	let tsConfigured = $derived(tsInstalled && tsAuthenticated);
	let ngrokInstalled = $derived($ngrokStatus?.installed ?? false);
	let ngrokAuthenticated = $derived($ngrokStatus?.authenticated ?? false);
	let ngrokConfigured = $derived(ngrokInstalled && ngrokAuthenticated);
	let sides = $derived([
		{ name: match?.names[0] ?? p1Name, score: score0 },
		{ name: match?.names[1] ?? p2Name, score: score1 },
	]);
	let ngrokLoading = $derived(ngrokConfigured && ngrokRunning && !$remoteAccess.ngrok);
	let setComplete = $derived(strikePhase === 'setComplete');
	let buffActive = $derived($obsConnection?.replayBufferState?.outputActive ?? false);

	// A game that was cut short: the host says who gets the point. Somebody quit: the other one has it meanwhile (statsDisplay.openResult).
	const asks = waitingRow();
	let asked = $derived(match ? -1 : $recentGames.findIndex((game) => game.resultOverride?.ask));
	let lost = $derived($recentGames[asked]?.resultOverride?.ask === 'lost');
	let stayed = $derived($recentGames[asked]?.resultOverride?.winnerSlot ?? null);
	let whyAsked = $derived(stayed !== null ? `${stayed ? p1Name : p2Name} left game ${asked + 1}. ${stayed ? p2Name : p1Name} has it for now.` : lost ? `The connection was lost in game ${asked + 1}` : `Game ${asked + 1} was left early`);
	let answered = $state(false);
	const givePoint = (winnerSlot: 0 | 1 | null) => {
		const right = hasItForNow($recentGames[asked], winnerSlot);
		$electronEmitter.emit('RecentGamesSetResult', asked, right ? null : { winnerSlot, note: lost ? 'the connection was lost' : 'left early' });
		answered = true; // a second click must not answer for another game
		setTimeout(() => (answered = false), 800);
	};
	watch(() => (asked >= 0 ? 3 : 0), asks.set);
	watch(() => (!obsConnected && obsWebsocketDisabled && $isElectron ? 1 : 0), waits.set);
	watch(() => $isAuthorized && !$isElectron, (allowed) => {
		if (!allowed || tokensAsked) return;
		tokensAsked = true;
		$electronEmitter.emit('StrikePlayerTokensRequest');
	});
	watch(() => $isElectron && ngrokConfigured && !ngrokRunning, (off) => {
		if (!off || ngrokAutoStarted) return;
		ngrokAutoStarted = true;
		$electronEmitter.emit('NgrokStart');
	});
	watch(() => matchId, (now) => {
		if (ngrokRunning && now && prevMatchId && now !== prevMatchId) ngrokRefreshHint = true;
		prevMatchId = now;
	});
</script>

<Page>
	{#snippet actions()}
	
			<button class="btn" class:btn-main={!setInProgress} onclick={openStartSetModal}>{setInProgress ? 'New set' : 'Start set'}</button>
		
	{/snippet}

	<!-- ── The set ── -->
	<div class="frame">
		<div class="match">
			{#each sides as side, i}
				<div class="side" class:right={i === 1}>
					{#if match && $ironManSession?.role !== 'local'}<span class="name">{side.name}</span>
					{:else}<button class="name" title="Change the names" onclick={editNames}>{side.name}</button>{/if}
				</div>
				{#if i === 0}
					<div class="middle">
						<button class="score" title="Edit set" onclick={openEditSet}>{score0}<span>–</span>{score1}</button>
						{#if setOnStream?.round}<span class="note">{setOnStream.round}</span>{/if}
						<button class="btn" onclick={openEditSet}>Edit set</button>
					</div>
				{/if}
			{/each}
			<div class="phones">
				{#if $strikeTokens}
					<div class="choices">
						<button class="choice" aria-pressed={phonesHere} onclick={() => setPhones('here')}>On this network</button>
						<button class="choice" aria-pressed={!phonesHere} onclick={() => setPhones('away')}>From anywhere</button>
					</div>
					{#if !phonesHere}<LinkKind />{/if}
				{/if}
				{#if stationUrl}
					<QrReveal value={stationUrl} size={96} text="QR code for both phones" />
					<button class="btn-quiet" onclick={() => copy(stationUrl)}>{copied === stationUrl ? 'Copied' : 'Copy link'}</button>
				{/if}
				<!-- The app on an iPhone's home screen opens no codes and no links: this is its way to the player's page. -->
				{#if $isMobile && ownKey}<a class="btn-quiet" href="/set/station?k={ownKey}">Pick on this phone</a>{/if}
				{#if $strikeTokens}
					{#if phonesHere}
						<span class="note">{here ? 'Both phones must be on the same network. Works for every set.' : 'This computer is not on a network.'}</span>
					{:else if away}
						<span class="note">{stationUrl ? 'Works from anywhere until the set is over.' : 'Start the set to get its link.'}</span>
					{:else if linkSetup.state === 'missing'}
						<button class="btn" onclick={() => (linkSetupOpen = true)}>Set up</button>
						<span class="note">For players on another network. Takes Tailscale or ngrok, both are free.</span>
					{:else}
						<span class="note">One moment…</span>
					{/if}
				{/if}
			</div>
		</div>
		{#if asked >= 0}
			<div class="row wrap" class:row-waits={$asks}>
				<span class="grow">
					<b>Who gets the point?</b>
					<span class="note">{whyAsked}</span>
				</span>
				<span class="answers">
					<button class="btn" class:btn-main={stayed !== 1} disabled={answered} onclick={() => givePoint(0)}>{p1Name}</button>
					<button class="btn" class:btn-main={stayed !== 0} disabled={answered} onclick={() => givePoint(1)}>{p2Name}</button>
					<button class="btn" disabled={answered} onclick={() => givePoint(null)}>Nobody</button>
				</span>
			</div>
		{/if}
		{#if match}
			<p class="row note"><span>Best of {match.match?.bestOf} in <a class="underline" href="/minigames">{match.game === 'bingo' ? 'Bingo' : 'Iron Man'}</a>. A round won is a point.</span></p>
		{:else if setInProgress && !setOnStream}
			<p class="row note"><span>Another match is on stream. The set goes on with its next game.</span></p>
		{/if}
		<div class="row wrap">
			<div class="choices grow">
				{#each FORMATS as f (f.value)}
					<button class="choice" aria-pressed={formatPref === f.value} onclick={() => setFormat(f.value)}>
						{f.value === 'auto' ? `Auto (${isDoubles ? 'doubles' : 'singles'})` : f.label}
					</button>
				{/each}
			</div>
			{#if !match && (inSet || $gameSettings?.matchInfo?.mode !== 'ranked')}
				<div class="choices">
					{#each SET_BOS as bo}
						<button class="choice" aria-pressed={bestOf === bo} onclick={() => $electronEmitter.emit('BestOfUpdate', bo)}>Best of {bo}</button>
					{/each}
				</div>
			{/if}
			{#if $isElectron && ngrokConfigured}
				<label class="online"><span class="note">Online</span><input type="checkbox" class="switch" checked={isOnline} onchange={toggleNgrok} /></label>
			{/if}
		</div>
		<!-- Games of the set (one list, Edit set): winner from the set score, so overrides count. -->
		{#each match ? [] : $recentGames as game, i}
			{@const win = gameWinnerSlot($recentGames, i)}
			{@const kind = gameKind($recentGames, i)}
			{@const [first, second] = sidesOf(game).map(([player]) => player)}
			<button class="row game" title={game.resultOverride && !game.resultOverride.ask && !game.resultOverride.quit ? `Changed by the host: ${game.resultOverride.note}` : 'Edit set'} onclick={openEditSet}>
				<span class="note">Game {i + 1}{kind ? `, ${kind}` : ''}{game.isMock ? ', added by hand' : ''}{game.resultOverride?.quit ? `, ${game.resultOverride.winnerSlot === 0 ? p2Name : p1Name} left` : ''}</span>
				<img class:lost={win !== 0} src="/image/characters/{first?.characterId ?? 0}/{first?.characterColor ?? 0}/stock.png" alt={win === 0 ? `${p1Name} won` : ''} />
				<span class="stage-name">{stageNameByExternalId[game.settings?.stageId ?? -1] ?? 'Unknown stage'}{game.resultOverride?.ask && win === undefined ? ' (no winner yet)' : game.resultOverride && !game.resultOverride.ask && !game.resultOverride.quit ? ' (changed)' : ''}</span>
				<img class:lost={win !== 1} src="/image/characters/{second?.characterId ?? 0}/{second?.characterColor ?? 0}/stock.png" alt={win === 1 ? `${p2Name} won` : ''} />
			</button>
		{/each}
	</div>

	<StartggCard connect={() => (isStartggOpen = true)} />

	<!-- ── Stage striking (live, with host overrides) ── -->
	<StrikePreview />

	<!-- ── Live game ── -->
	{#if isLive || isBetweenGames}
		<h2 class="heading">{isPlaying ? (match ? 'Live game' : `Game ${gameNum}, live`) : isBetweenGames ? `Game ${gameNum} is next` : 'The game is over'}</h2>
		<LiveGame names={[p1Name, p2Name]} score={[score0, score1]} />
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
					<p class="status"><span class="dot dot-ok"></span> <span>Running</span></p>
					<ReplayBufferHandler />
				{:else}
					<button class="btn" onclick={enableReplayBuffer}>Keep the last 30 seconds</button>
				{/if}
			</div>
			{#if obsItems.length > 0}
				<div class="frame panel">
					<b>In this scene</b>
					{#each obsItems as item}
						<label class="item">
							<span>{item.sourceName}</span>
							<input type="checkbox" class="switch" bind:checked={item.sceneItemEnabled} onchange={() => toggleObsItem(item.sceneItemId, item.sceneItemEnabled)} />
						</label>
					{/each}
				</div>
			{/if}
			{#if obsInputs.length > 0}
				<div class="frame panel">
					<b>Volume</b>
					{#each obsInputs as input (input.inputName)}
						<SliderInput label={input.inputName} bind:value={input.volume.inputVolumeMul} onchange={(volume) => updateVolume(input.inputName, volume)} />
					{/each}
				</div>
			{/if}
		</div>
	{:else}
		<div class="frame">
			<div class="row" class:row-waits={$waits}>
				{#if !$waits}<span class="dot" class:dot-danger={obsState === 'closed'} class:dot-warning={obsState !== 'closed'}></span>{/if}
				<b class="grow">{obsWebsocketDisabled ? "OBS's WebSocket is off" : $obsConnection?.state === ConnectionState.Searching ? 'Connecting to OBS…' : OBS_STATUS_TEXT[obsState]}</b>
				<ObsIntegration cls="btn {$waits ? 'btn-main' : ''}" />
			</div>
		</div>
	{/if}

	<div class="head">
		<h2 class="heading">Automation</h2>
		<span class="flex gap-3"><a class="btn-quiet" href="/obs/values">Values</a><a class="btn-quiet" href="/obs/flows">All flows</a></span>
	</div>
	<div class="frame">
		<label class="row">
			<b class="grow">Controller commands</b>
			<input type="checkbox" class="switch" bind:checked={controllerEnabled} onchange={toggleController} />
		</label>
		<label class="row">
			<b class="grow">Scene switching</b>
			<input type="checkbox" class="switch" bind:checked={sceneSwitchEnabled} onchange={toggleSceneSwitch} />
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
					{:else}<span class="note">{$tailscaleStatus?.step === 'browser' ? 'Finish in your browser' : $tailscaleStatus?.off ? 'Tailscale is off' : 'Always the same address'}</span>{/if}
				</span>
				{#if tsInstalled && !tsAuthenticated}
					<TailscaleUp />
				{:else if !tsConfigured}
					<a class="btn" href="/settings#remote-access">Set up</a>
				{:else}
					{#if $remoteAccess.tailscale}
						<button class="btn" onclick={() => copy($remoteAccess.tailscale ?? '')}>{copied === $remoteAccess.tailscale ? 'Copied' : 'Copy'}</button>
					{/if}
					<input type="checkbox" class="switch" aria-label="Tailscale" bind:checked={tsFunnelActive} onchange={toggleTailscaleFunnel} />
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
						<button class="btn" onclick={() => copy($remoteAccess.ngrok ?? '')}>{copied === $remoteAccess.ngrok ? 'Copied' : 'Copy'}</button>
						<!-- Filled after a new opponent: the last one still has the old address. -->
						<button class="btn btn-icon" class:btn-main={ngrokRefreshHint} title="Get a new address" onclick={restartNgrok}><RefreshCw size={14} /></button>
					{/if}
					<input type="checkbox" class="switch" aria-label="ngrok" checked={ngrokRunning} onchange={toggleNgrok} />
				{/if}
			</div>
			{#if tsConfigured || ngrokConfigured}<p class="row note">A public link opens your Froggi. Share it only with people you trust.</p>{/if}
			<div class="row">
				<span class="grow">
					<b>start.gg</b>
					<span class="note">{$startgg?.user ? `Connected as ${$startgg.user}` : 'Not connected'}</span>
				</span>
				{#if $startgg?.user}
					<button class="btn" onclick={() => $electronEmitter.emit('StartggDisconnect')}>Disconnect</button>
				{:else}
					<button class="btn" onclick={() => (isStartggOpen = true)}>Connect</button>
				{/if}
			</div>
		</div>
	{/if}
</Page>

<EditSetModal bind:open={isEditSetOpen} names={[p1Name, p2Name]} addNames={setInProgress && $strikeState ? [$strikeState.p1Name, $strikeState.p2Name] : [p1Name, p2Name]} onnames={editNames} onmore={() => (isSetGamesOpen = true)} />
<TagUpdateModal bind:open={isTagModalOpen} />
<TeamNamesModal bind:open={isTeamNamesOpen} placeholders={[team1Auto, team2Auto]} />
<SetGamesModal bind:open={isSetGamesOpen} names={[p1Name, p2Name]} />
<SetNamesModal bind:open={isSetNamesOpen} />
<StartggConnectModal bind:open={isStartggOpen} />
<HostSetupModal bind:open={linkSetupOpen} setup={linkSetup} players />

<Modal open={isStartSetModalOpen} onclose={() => (isStartSetModalOpen = false)}>
	<form class="dialog" onsubmit={prevent(confirmStartSet)}>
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
				<button type="button" class="choice" aria-pressed={setBo === bo} onclick={() => (setBo = bo)}>Best of {bo}</button>
			{/each}
		</div>
		<label class="names">Round <input class="field" bind:value={setRound} maxlength="60" placeholder="Winners Final" /></label>
		<label class="item">
			<span>Players may agree to replay a stage DSR blocks</span>
			<input type="checkbox" class="switch" bind:checked={setAllowAgreement} />
		</label>
		<p class="item"><span>Stages</span><span class="note">{isDoubles ? 'BF, DL, FD, PS, YS' : 'BF, DL, FD, FoD, YS. Counterpick: PS'}</span></p>
		<div class="dialog-actions">
			<button class="btn" type="button" onclick={() => (isStartSetModalOpen = false)}>Cancel</button>
			<button class="btn btn-main">Start</button>
		</div>
	</form>
</Modal>

<style>
	.answers { display: flex; flex-wrap: wrap; gap: 0.5rem; min-width: 0; max-width: 100%; }
	.answers .btn { max-width: 100%; height: auto; min-height: 2rem; overflow-wrap: anywhere; white-space: normal; }
	.match { display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; gap: 0.75rem; padding: 0.875rem; }
	.match + .row { border-top: 1px solid var(--line-color); }
	.side { display: flex; flex-direction: column; align-items: flex-start; gap: 0.5rem; min-width: 0; }
	.name { max-width: 100%; overflow: hidden; font-size: 1rem; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
	.name:hover, .score:hover { text-decoration: underline; text-underline-offset: 3px; }
	.right { align-items: flex-end; }
	.middle, .phones { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }
	.phones { grid-column: 1 / -1; }
	/* The one big number of the page. */
	.score { display: flex; gap: 0.5rem; font-size: 2.25rem; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
	.score span { color: var(--line-color); }
	.online { display: flex; align-items: center; gap: 0.5rem; }

	.game { min-height: 0; padding-block: 0.375rem; }
	.game .note { flex: 1; }
	.game img { width: 1.25rem; height: 1.25rem; object-fit: contain; }
	.stage-name { width: 10rem; text-align: center; }
	.lost { opacity: 0.2; }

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
