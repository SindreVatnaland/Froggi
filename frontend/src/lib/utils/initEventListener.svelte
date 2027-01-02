<script lang="ts" module>
	import type { Overlay } from '$lib/models/types/overlay';

	import {
		currentPlayer,
		currentPlayers,
		gameScore,
		gameSettings,
		postGame,
		recentRankedSets,
		sessionStats,
		statsScene,
		liveScene,
		isEditPage,
		urls,
		gameFrame,
		opponentGameState,
		dolphinState,
		gameState,
		recentGames,
		autoUpdater,
		memoryReadController,
		currentMatch,
		overlays,
		obsConnection,
		obs,
		obsPreviewFrame,
		currentOverlayEditor,
		isAuthorized,
		authPromptOpen,
		accessAnswers,
		accessChecking,
		authorizationKey,
		sceneSwitch,
		controller,
		froggiSettings,
		injectedOverlays,
		previewTestAnimation,
		assetPacks,
		autoInjectOverlays,
		remoteAddresses,
		tailscaleStatus,
		discordName,
		ngrokStatus,
		obsProcessStatus,
		strikeState,
		strikeTokens,
		strikeSeat,
		isConnected,
		isMobile,
		startgg,
		tournament,
		flows,
		flowAddresses,
		flowTestResult,
		flowGameState,
		flowFailures,
		flowTexts,
		flowDrafts,
		sharedValues,
		overlayClips,
		highlightReels,
		highlightFrames,
		replayLists,
		serverClockOffset,
		videoVolumes,
		teamNames,
		liveFightStats,
		continueSetAcrossSessions,
		gameToWatch, historyGames, historyStatus,
		mcpConnections,
		gamePrograms,
		openPrograms,
		chatStatus,
		chatHistory,
		chatDevices,
		chatModels,
		chatPhone,
		chatNotes, chatServers,
		chatMessages,
		previewFrozen,
		recentReplays,
		nextSecretAsks,
		secretAsk,
		secrets,
		webhookProfiles,
		webhooksEnabled,
		techniqueEvents,
		actionStateHistories,
		bingoSession,
		bingoLobby,
		bingoRevertMessage,
		bingoLeaderboard,
		bingoVoteStates,
		bingoVoteActionNotice,
		twitchUsername,
		ironManSession,
		ironManLobby,
		directState,
		ironManLeaderboard,
		ironManCurrentChar,
		minigame,
		pendingJoinCode,
	} from '$lib/utils/store.svelte';
	import { heard, heardAll } from '$lib/utils/heardScenes';
	import { goto } from '$app/navigation';
	import {
		getElectronEmitter,
		getIsElectron,
		getIsIframe,
		getLocalEmitter,
	} from '$lib/utils/fetchSubscriptions.svelte';
	import { WEBSOCKET_PORT } from '$lib/models/const';
	import {
		notifications,
		type NotificationType,
	} from '$lib/components/notification/Notifications.svelte';
	import type { MessageEvents } from './customEventEmitter';
	import { isAllowedUnauthenticated } from './authTopics';
	import { pathOf } from './navHistory';
	import { needsPassword } from './pages';
	import { wayOut } from './reportFiles';
	import { device } from '$lib/components/auth/access';
	import { get } from 'svelte/store';
	import { throttle, isNil } from 'lodash';
	import type { AutoUpdater } from '$lib/models/types/autoUpdaterTypes';

	let voteActionNoticeTimer: ReturnType<typeof setTimeout> | null = null;

	// Throttle (not debounce) so frames update at a steady ~60fps instead of being
	// dropped during continuous play — debounce could stall to maxWait (~6fps),
	// which froze fast projectiles. Leading + trailing keeps the latest frame.
	const throttledSetGameFrame = throttle(
		(value: Parameters<MessageEvents['GameFrame']>[0]) => {
			gameFrame.set(value);
		},
		16,
	);

	// While a screenshot preview shows a frozen replay moment, live game data must not replace it.
	const FROZEN_TOPICS = new Set<string>(['GameFrame', 'GameSettings', 'CurrentPlayers', 'PostGameStats', 'GameScore', 'RecentGames', 'LiveFightStats', 'GameState', 'CurrentMatch']);

	async function messageDataHandler<J extends keyof MessageEvents>(
		topic: J,
		...payload: Parameters<MessageEvents[J]>
	) {
		if (get(previewFrozen) && FROZEN_TOPICS.has(topic)) return;
		switch (topic) {
			case 'AuthorizationKey':
				(() => {
					authorizationKey.set((payload[0] as Parameters<MessageEvents['AuthorizationKey']>[0]) ?? '');
				})();
				break;
			case 'MemoryControllerInput':
				(() => {
					const value = payload[0] as Parameters<
						MessageEvents['MemoryControllerInput']
					>[0];
					if (!value) return;
					memoryReadController.set(value);
				})();
				break;
			case 'Authorize':
				(async () => {
					const yes = Boolean(payload[0]) || (await getIsElectron());
					accessChecking.set(!yes && Boolean(payload[1]));
					if (get(accessChecking)) return;
					if (yes) device.startOver();
					else if (device.another()) {
						accessChecking.set(true); // the other one it knows
						authorizationKey.set(device.now);
						return void (await getElectronEmitter()).emit('Ping');
					}
					isAuthorized.set(yes);
					accessAnswers.update((n) => n + 1);
				})();
				break;
			case 'AutoUpdaterStatus':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['AutoUpdaterStatus']>[0];
					if (!value) return;
					autoUpdater.update((autoUpdater: AutoUpdater) => {
						return { ...autoUpdater, status: value };
					});
				})();
				break;
			case 'AutoUpdaterVersion':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['AutoUpdaterVersion']>[0];
					if (!value) return;
					autoUpdater.update((autoUpdater: AutoUpdater) => {
						return { ...autoUpdater, version: value };
					});
				})();
				break;
			case 'AutoUpdaterProgress':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['AutoUpdaterProgress']>[0];
					if (!value) return;
					autoUpdater.update((autoUpdater: AutoUpdater) => {
						return { ...autoUpdater, progress: value };
					});
				})();
				break;
			case 'CurrentPlayer':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['CurrentPlayer']>[0];
					if (!value) return;
					currentPlayer.set(value);
				})();
				break;
			case 'CurrentPlayers':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['CurrentPlayers']>[0];
					if (!value) return;
					currentPlayers.set(value);
				})();
				break;
			case 'DolphinConnectionState':
				(() => {
					const value = payload[0] as Parameters<
						MessageEvents['DolphinConnectionState']
					>[0];
					if (!value) return;
					dolphinState.set(value);
				})();
				break;
			case 'FroggiSettings':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['FroggiSettings']>[0];
					console.log('FroggiSettings', value);
					if (!value) return;
					froggiSettings.set(value);
				})();
				break;
			case 'GameFrame':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['GameFrame']>[0];
					if (!value) return;
					throttledSetGameFrame(value);
				})();
				break;
			case 'GameSettings':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['GameSettings']>[0];
					if (!value) return;
					gameSettings.set(value);
				})();
				break;
			case 'OpponentGameState':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['OpponentGameState']>[0];
					// eslint-disable-next-line @typescript-eslint/no-explicit-any
					opponentGameState.set(value as any);
				})();
				break;
			case 'GameScore':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['GameScore']>[0];
					if (!value) return;
					gameScore.set(value);
				})();
				break;
			case 'GameState':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['GameState']>[0];
					if (!value) return;
					gameState.set(value);
				})();
				break;
			case 'InjectedOverlays':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['InjectedOverlays']>[0];
					if (!value) return;
					injectedOverlays.set(value);
				})();
				break;
			case 'AutoInjectOverlays':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['AutoInjectOverlays']>[0];
					if (!value) return;
					autoInjectOverlays.set(value);
				})();
				break;
			case 'Notification':
				if (await getIsIframe()) return;
				const message = payload[0] as Parameters<MessageEvents['Notification']>[0];
				const type = payload[1] as NotificationType;
				const timeout = Number(
					(payload[2] as Parameters<MessageEvents['Notification']>[0]) ?? 2000,
				);
				const link = payload[3] as Parameters<MessageEvents['Notification']>[3];
				if (link === '/' && ['/', '/settings'].includes(pathOf(window.location.pathname))) return; // both show the phone that asks (PhoneAsks.svelte)
				notifications.send(message, type, timeout, link);
				break;
			case 'Obs':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['Obs']>[0];
					if (!value) return;
					obs.set(value);
					obsConnection.set(value.connection);
				})();
				break;
			case 'OBSPreview':
				obsPreviewFrame.set(payload[0] as string);
				break;
			case 'ObsConnection':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['ObsConnection']>[0];
					if (!value) return;
					obsConnection.set(value);
				})();
				break;
			case 'ControllerCommand':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['ControllerCommand']>[0];
					if (!value) return;
					controller.set(value);
				})();
				break;
			case 'SceneUpdate':
				(() => {
					const [overlayId, liveStatsScene, said, , sent] = payload as Parameters<
						MessageEvents['SceneUpdate']
					>;
					if (isNil(overlayId) || isNil(liveStatsScene) || isNil(said)) return;
					const scene = heard(overlayId, liveStatsScene, said, sent);
					overlays.update((prev: Record<string, Overlay>) => {
						if (!prev[overlayId]) return prev;
						return { ...prev, [overlayId]: { ...prev[overlayId], [liveStatsScene]: scene } };
					});
				})();
				break;
			case 'SceneSwitchCommands':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['SceneSwitchCommands']>[0];
					if (!value) return;
					sceneSwitch.set(value);
				})();
				break;
			case 'PreviewTestAnimation':
				(() => {
					const [overlayId, itemId] = payload as Parameters<MessageEvents['PreviewTestAnimation']>;
					previewTestAnimation.set({ overlayId, itemId, n: Date.now() });
				})();
				break;
			case 'AssetPacks':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['AssetPacks']>[0];
					assetPacks.set(value ?? []);
				})();
				break;
			case 'Overlays':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['Overlays']>[0];
					if (!value) return;
					overlays.set(heardAll(value));
				})();
				break;
			case 'CurrentOverlayEditor':
				(() => {
					const value = payload[0] as Parameters<
						MessageEvents['CurrentOverlayEditor']
					>[0];
					// What is picked in Froggi's window, for the other pages. An editor picks for itself: its own choice from a moment ago would come back here.
					if (!value || window.electron || get(isEditPage)) return;

					currentOverlayEditor.set(value);
				})();
				break;
			case 'PostGameStats':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['PostGameStats']>[0];
					if (!value) return;
					postGame.set(value);
				})();
				break;
			case 'CurrentMatch':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['CurrentMatch']>[0];
					if (!value) return;
					currentMatch.set(value);
				})();
				break;
			case 'RecentGames':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['RecentGames']>[0];
					if (!value) return;
					recentGames.set(value);
				})();
				break;
			case 'RecentRankedSets':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['RecentRankedSets']>[0];
					if (!value) return;
					recentRankedSets.set(value);
				})();
				break;
			case 'SessionStats':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['SessionStats']>[0];
					if (!value) return;
					sessionStats.set(value);
				})();
				break;
			case 'LiveStatsSceneChange':
				(() => {
					const value = payload[0] as Parameters<
						MessageEvents['LiveStatsSceneChange']
					>[0];
					if (!value) return;
					liveScene.set(value);
					if (!get(isEditPage)) statsScene.set(value); // the editor stays on the tab you picked
				})();
				break;
			case 'Url':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['Url']>[0];
					if (!value) return;
					urls.set(payload[0] as Parameters<MessageEvents['Url']>[0]);
				})();
				break;
			case 'RemoteAccessStatus':
				(() => {
					const [url, provider] = payload as Parameters<MessageEvents['RemoteAccessStatus']>;
					remoteAddresses.update(prev => {
						if (provider === 'tailscale') return { ...prev, tailscale: url ?? undefined };
						if (provider === 'ngrok') return { ...prev, ngrok: url ?? undefined };
						return prev;
					});
				})();
				break;
			case 'TailscaleStatus':
				tailscaleStatus.set(payload[0] as Parameters<MessageEvents['TailscaleStatus']>[0]);
				break;
			case 'DiscordName':
				discordName.set((payload[0] as Parameters<MessageEvents['DiscordName']>[0]) ?? '');
				break;
			case 'GamePrograms':
				gamePrograms.set(payload[0] as Parameters<MessageEvents['GamePrograms']>[0]);
				break;
			case 'OpenPrograms':
				openPrograms.set(payload[0] as Parameters<MessageEvents['OpenPrograms']>[0]);
				break;
			case 'McpConnections':
				mcpConnections.set((payload[0] as Parameters<MessageEvents['McpConnections']>[0]) ?? []);
				break;
			case 'ChatStatus':
				chatStatus.set(payload[0] as Parameters<MessageEvents['ChatStatus']>[0]);
				break;
			case 'ChatMessages':
				chatMessages.set(payload[0] as Parameters<MessageEvents['ChatMessages']>[0]);
				break;
			case 'ChatHistory':
				chatHistory.set(payload[0] as Parameters<MessageEvents['ChatHistory']>[0]);
				break;
			case 'ChatModels':
				chatModels.set(payload[0] as Parameters<MessageEvents['ChatModels']>[0]);
				break;
			case 'ChatDevices':
				chatDevices.set(payload[0] as Parameters<MessageEvents['ChatDevices']>[0]);
				break;
			case 'ChatPhone':
				chatPhone.set(payload[0] as Parameters<MessageEvents['ChatPhone']>[0]);
				break;
			case 'ChatNotes':
				chatNotes.set(payload[0] as Parameters<MessageEvents['ChatNotes']>[0]);
				break;
			case 'ChatServers':
				(() => {
					const [servers, problem] = payload as Parameters<MessageEvents['ChatServers']>;
					chatServers.set({ servers, problem });
				})();
				break;
			case 'ChatPart':
				(() => {
					const [message, index, part] = payload as Parameters<MessageEvents['ChatPart']>;
					chatMessages.update((messages) =>
						messages.map((said, i) => {
							if (i !== message) return said;
							const parts = [...said.parts];
							parts[index] = part;
							return { ...said, parts };
						}),
					);
				})();
				break;
			case 'NgrokStatus':
				ngrokStatus.set(payload[0] as Parameters<MessageEvents['NgrokStatus']>[0]);
				break;
			case 'ObsProcessStatus':
				obsProcessStatus.set(payload[0] as Parameters<MessageEvents['ObsProcessStatus']>[0]);
				break;
			case 'TeamNames':
				teamNames.set(payload[0] as Parameters<MessageEvents['TeamNames']>[0]);
				break;
			case 'RecentReplays':
				recentReplays.set(payload[0] as Parameters<MessageEvents['RecentReplays']>[0]);
				break;
			case 'HistoryGames':
				historyGames.set(payload[0] as Parameters<MessageEvents['HistoryGames']>[0]);
				break;
			case 'GameToWatch':
				gameToWatch.set(payload[0] as Parameters<MessageEvents['GameToWatch']>[0]);
				break;
			case 'HistoryStatus':
				historyStatus.set(payload[0] as Parameters<MessageEvents['HistoryStatus']>[0]);
				break;
			case 'ContinueSetAcrossSessions':
				continueSetAcrossSessions.set(payload[0] as Parameters<MessageEvents['ContinueSetAcrossSessions']>[0]);
				break;
			case 'LiveFightStats':
				liveFightStats.set(payload[0] as Parameters<MessageEvents['LiveFightStats']>[0]);
				break;
			case 'Flows':
				flows.set(payload[0] as Parameters<MessageEvents['Flows']>[0]);
				break;
			case 'FlowDrafts':
				flowDrafts.set(payload[0] as Parameters<MessageEvents['FlowDrafts']>[0]);
				break;
			case 'FlowTexts':
				flowTexts.set(payload[0] as Parameters<MessageEvents['FlowTexts']>[0]);
				break;
			case 'OverlayClips':
				overlayClips.set(payload[0] as Parameters<MessageEvents['OverlayClips']>[0]);
				break;
			case 'SharedValues':
				sharedValues.set(payload[0] as Parameters<MessageEvents['SharedValues']>[0]);
				break;
			case 'HighlightReels':
				highlightReels.set(payload[0] as Parameters<MessageEvents['HighlightReels']>[0]);
				serverClockOffset.set((payload[1] as number) - Date.now());
				videoVolumes.set((payload[2] as Record<string, number>) ?? {});
				break;
			case 'HighlightFrames': {
				const [key, frames] = payload as Parameters<MessageEvents['HighlightFrames']>;
				// ponytail: keeps the 60 newest — enough for a day's list; older ones are asked for again.
				highlightFrames.update((all) => Object.fromEntries([...Object.entries(all).filter(([k]) => k !== key), [key, frames]].slice(-60)));
				break;
			}
			case 'ReplayList': {
				const list = payload[0] as Parameters<MessageEvents['ReplayList']>[0];
				replayLists.update((all) => ({ ...all, [list.name]: list }));
				break;
			}
			case 'FlowFailures':
				flowFailures.set(payload[0] as Parameters<MessageEvents['FlowFailures']>[0]);
				break;
			case 'FlowState':
				flowGameState.set(payload[0] as Parameters<MessageEvents['FlowState']>[0]);
				break;
			case 'FlowAddresses':
				flowAddresses.set(payload[0] as Record<string, string>);
				break;
			case 'FlowTestResult':
				flowTestResult.set(payload[0] as Parameters<MessageEvents['FlowTestResult']>[0]);
				break;
			case 'StrikePlayerTokens':
				strikeTokens.set(payload[0] as Parameters<MessageEvents['StrikePlayerTokens']>[0]);
				break;
			case 'StrikeSeat':
				strikeSeat.set({ seat: payload[0], asked: payload[1] } as { seat: Parameters<MessageEvents['StrikeSeat']>[0]; asked: string });
				break;
			case 'StartggState':
				startgg.set(payload[0] as Parameters<MessageEvents['StartggState']>[0]);
				break;
			case 'TournamentInfo':
				tournament.set(payload[0] as Parameters<MessageEvents['TournamentInfo']>[0]);
				break;
			case 'StrikeState': {
				const state = payload[0] as Parameters<MessageEvents['StrikeState']>[0];
				// This device's clock can be minutes off: it counts from the time that was left as Froggi sent it.
				strikeState.set(state && { ...state, deadline: state.deadline == null || state.timeLeft == null ? null : Date.now() + state.timeLeft });
				break;
			}
			case 'WebhookProfiles':
				webhookProfiles.set(payload[0] as Parameters<MessageEvents['WebhookProfiles']>[0]);
				break;
			case 'Secrets':
				secrets.set(payload[0] as Parameters<MessageEvents['Secrets']>[0]);
				break;
			case 'SecretAsk': {
				const ask = payload[0] as Parameters<MessageEvents['SecretAsk']>[0], open = get(secretAsk);
				if (!open) secretAsk.set(ask);
				else if (![open, ...get(nextSecretAsks)].some(({ name }) => name === ask.name)) nextSecretAsks.update((asks) => [...asks, ask]);
				break;
			}
			case 'WebhooksEnabled':
				webhooksEnabled.set(payload[0] as Parameters<MessageEvents['WebhooksEnabled']>[0]);
				break;
			case 'TechniqueDetected':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['TechniqueDetected']>[0];
					if (!value) return;
					techniqueEvents.update((prev) => ({ ...prev, [value.playerIndex]: value }));
					setTimeout(() => {
						techniqueEvents.update((prev) => ({ ...prev, [value.playerIndex]: null }));
					}, 3000);
				})();
				break;
			case 'ActionStateHistory':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['ActionStateHistory']>[0];
					if (!value) return;
					actionStateHistories.update((prev) => ({ ...prev, [value.playerIndex]: value.history }));
				})();
				break;
			case 'BingoLobbyState':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoLobbyState']>[0];
					bingoLobby.set(value ?? null);
				})();
				break;
			case 'BingoState':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoState']>[0];
					if (!value) return;
					bingoSession.set(value.session);
				})();
				break;
			case 'BingoChallengeUpdates':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoChallengeUpdates']>[0];
					if (!value?.updates) return;
					bingoSession.update((session) => {
						if (!session) return session;
						const map = new Map(value.updates.map(u => [u.instanceId, u]));
						const tiles = session.board.tiles.map(tile => {
							const u = map.get(tile.instanceId);
							if (!u) return tile;
							return { ...tile, progress: u.progress, completed: u.completed, completedBy: u.completedBy ?? tile.completedBy, frozen: u.frozen ?? tile.frozen, frozenUntil: u.frozenUntil !== undefined ? u.frozenUntil : tile.frozenUntil, frozenForOpponent: u.frozenForOpponent !== undefined ? u.frozenForOpponent : tile.frozenForOpponent };
						});
						return { ...session, board: { ...session.board, tiles } };
					});
				})();
				break;
			case 'BingoRevert':
				(() => {
					const msg = payload[0] as string;
					bingoRevertMessage.set(msg);
					setTimeout(() => bingoRevertMessage.set(null), 5000);
				})();
				break;
			case 'BingoLeaderboard':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoLeaderboard']>[0];
					if (value) bingoLeaderboard.set(value);
				})();
				break;
			case 'BingoVoteState':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoVoteState']>[0];
					bingoVoteStates.set(value ?? null);
				})();
				break;
			case 'BingoVoteActionExecuted':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoVoteActionExecuted']>[0];
					if (voteActionNoticeTimer) clearTimeout(voteActionNoticeTimer);
					bingoVoteActionNotice.set(value);
					voteActionNoticeTimer = setTimeout(() => { bingoVoteActionNotice.set(null); voteActionNoticeTimer = null; }, 4000);
				})();
				break;
			case 'BingoTileReplaced':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoTileReplaced']>[0];
					if (!value) return;
					bingoSession.update(session => {
						if (!session) return session;
						const tiles = session.board.tiles.map(b => b.instanceId === value.instanceId ? value.tile : b);
						return { ...session, board: { ...session.board, tiles } };
					});
				})();
				break;
			case 'BingoTilesRolling':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoTilesRolling']>[0];
					if (!value) return;
					for (const roll of value.rolls) {
						roll.frames.forEach((frame, idx) => {
							setTimeout(() => {
								bingoSession.update(session => {
									if (!session) return session;
									const tiles = session.board.tiles.map(b =>
										b.instanceId === frame.instanceId ? frame : b
									);
									return { ...session, board: { ...session.board, tiles } };
								});
							}, idx * value.delayMs);
						});
					}
				})();
				break;
			case 'BingoTilesSwapped':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoTilesSwapped']>[0];
					if (!value) return;
					bingoSession.update(session => {
						if (!session) return session;
						const tiles = [...session.board.tiles];
						const temp = tiles[value.indexA];
						tiles[value.indexA] = tiles[value.indexB];
						tiles[value.indexB] = temp;
						return { ...session, board: { ...session.board, tiles } };
					});
				})();
				break;
			case 'BingoTilesShuffled':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['BingoTilesShuffled']>[0];
					if (!value) return;
					const session = get(bingoSession);
					if (session) {
						// Decompose permutation into sequential swaps (selection-sort order)
						const original = session.board.tiles;
						const working = [...original];
						const target = value.newOrder.map(i => original[i]);
						const swaps: [number, number][] = [];
						for (let i = 0; i < target.length; i++) {
							if (working[i].instanceId === target[i].instanceId) continue;
							let j = i + 1;
							while (j < target.length && working[j].instanceId !== target[i].instanceId) j++;
							if (j < target.length) {
								swaps.push([i, j]);
								[working[i], working[j]] = [working[j], working[i]];
							}
						}
						const STEP_MS = 280;
						swaps.forEach(([a, b], idx) => {
							setTimeout(() => {
								bingoSession.update(s => {
									if (!s) return s;
									const tiles = [...s.board.tiles];
									[tiles[a], tiles[b]] = [tiles[b], tiles[a]];
									return { ...s, board: { ...s.board, tiles } };
								});
							}, idx * STEP_MS);
						});
					}
				})();
				break;
			case 'TwitchUsername':
				(() => {
					const value = payload[0] as string;
					twitchUsername.set(value ?? '');
				})();
				break;
			case 'IronManLobbyState':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['IronManLobbyState']>[0];
					ironManLobby.set(value ?? null);
				})();
				break;
			case 'DirectState':
				directState.set(payload[0] as Parameters<MessageEvents['DirectState']>[0]);
				break;
			case 'JoinWithCode':
				(() => {
					const code = payload[0] as Parameters<MessageEvents['JoinWithCode']>[0];
					if (!code) return;
					// Hand off to the minigames page, which runs the normal connect-code join.
					pendingJoinCode.set(code);
					goto('/minigames');
				})();
				break;
			case 'IronManState':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['IronManState']>[0];
					ironManSession.set(value.session);
				})();
				break;
			case 'Minigame':
				minigame.set(payload[0] as Parameters<MessageEvents['Minigame']>[0]);
				break;
			case 'IronManLeaderboard':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['IronManLeaderboard']>[0];
					if (value) ironManLeaderboard.set(value);
				})();
				break;
			case 'IronManCurrentChar':
				(() => {
					const value = payload[0] as Parameters<MessageEvents['IronManCurrentChar']>[0];
					ironManCurrentChar.set(value);
				})();
				break;
		}
	}

	// When WebSocket is active in this window, suppress IPC forwarding to avoid duplicate sends
	let wsActive = false;
	// Reconnect backoff: a connection that closes almost immediately means we were rejected
	// (stream full) or the host is unreachable — back off and give clearer feedback instead
	// of spamming "Lost connection" every 3s.
	let wsOpenedAt = 0;
	let wsReconnectDelay = 3000;
	// Phones suspend the page when locked: the socket can come back dead-but-"open", or a long
	// backoff timer may be pending. On return (visible after a while hidden, or network back) we
	// drop the old socket and connect straight away.
	let currentSocketCleanup: (() => void) | null = null;
	let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
	let hiddenAt = 0;
	let reviveListening = false;
	const reconnectNow = () => {
		if (reconnectTimer) clearTimeout(reconnectTimer);
		reconnectTimer = null;
		currentSocketCleanup?.();
		currentSocketCleanup = null;
		wsReconnectDelay = 3000;
		void initWebSocket();
	};
	const listenForRevive = () => {
		if (reviveListening || typeof document === 'undefined') return;
		reviveListening = true;
		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'hidden') hiddenAt = Date.now();
			else if (hiddenAt && Date.now() - hiddenAt > 5000) reconnectNow();
		});
		window.addEventListener('online', reconnectNow);
		window.addEventListener('offline', () => isConnected.set(false));
	};
	/** A player's phone says itself that it has no connection, and tries again soon: somebody waits for it. */
	const isPlayersPhone = () => /^\/set\/(p|station)(\/|$)/.test(window.location.pathname);

	export const initElectronEvents = async () => {
		console.log('Initializing electron');

		const _localEmitter = await getLocalEmitter();
		_localEmitter.removeAllListeners();

		const electronMessageHandler = (data: any) => {
			const parse = JSON.parse(data);
			for (const [key, value] of Object.entries(parse)) {
				messageDataHandler(key as keyof MessageEvents, ...(value as any));
				_localEmitter.emit(key as keyof MessageEvents, ...(value as any));
			}
		};

		const electronOnAnyHandler = (event: any, ...data: any[]) => {
			if (wsActive) return; // WebSocket handles forwarding when connected
			window.electron.send('message', JSON.stringify({ [event as string]: data }));
		};

		window.electron.receive('message', electronMessageHandler);

		const _electronEmitter = await getElectronEmitter();
		_electronEmitter.removeAllListeners();
		// Not part of removeAllListeners: without this a hot reload in dev sent every click once more.
		[..._electronEmitter.listenersAny()].forEach((listener) => _electronEmitter.offAny(listener));

		_electronEmitter.onAny(electronOnAnyHandler);

		return () => {
			window.electron.removeListener('message', electronMessageHandler);
			_electronEmitter.offAny(electronOnAnyHandler);
		};
	};

	export const initWebSocket = async () => {
		console.log('Initializing websocket');

		const _localEmitter = await getLocalEmitter();

		const isHttps = window.location.protocol === 'https:';
		const wsUrl = isHttps
			? `wss://${window.location.host}`
			: `ws://${window.location.hostname}:${WEBSOCKET_PORT}`;
		const socket = new WebSocket(wsUrl);
		wsOpenedAt = Date.now();
		listenForRevive();

		// Every message gets an answer. Without one the connection is dead, also when nobody closed it (out of the Wi-Fi's reach).
		// Only a player's phone and the pages with a password act on that (later: the whole state can take a while over a slow line):
		// an overlay waits for a busy Froggi.
		// Photos and replays get the time they need, and so does everything behind them.
		let heardAt = 0;
		let outBy = 0;
		const expectAnswer = (letters = 0) => {
			if (!isPlayersPhone() && !needsPassword(pathOf(window.location.pathname))) return;
			const askedAt = Date.now();
			outBy = Math.max(outBy, askedAt) + wayOut(letters);
			setTimeout(() => {
				if (currentSocketCleanup === cleanup && socket.readyState !== WebSocket.CLOSED && heardAt < askedAt) reconnectNow();
			}, outBy - askedAt + (isPlayersPhone() ? 8000 : 20_000));
		};
		const handleWebSocketMessage = ({ data }: { data: any }) => {
			heardAt = Date.now();
			isConnected.set(true);
			const parse = JSON.parse(data);
			for (const [key, value] of Object.entries(parse)) {
				messageDataHandler(key as keyof MessageEvents, ...(value as any));
				_localEmitter.emit(key as keyof MessageEvents, ...(value as any));
			}
		};

		socket.addEventListener('message', handleWebSocketMessage);

		const _electronEmitter = await getElectronEmitter();

		// A page is up a moment before the connection is: what it sends meanwhile (a player's phone: I'm here) waits for it.
		const waiting: string[] = [];
		const emitElectronMessage = (event: any, ...data: any) => {
			// A command the host will drop (no / wrong host password): ask for the password — but only when the
			// user just clicked / typed (userActivation), so OBS browser sources and automatic requests never prompt.
			// Not over a page that asks for it itself: what that page requests as it opens comes right after the tap. What a page tells the log, and after an error, isn't a command either.
			if (!['Log', 'FrontendError', 'RemoveDuplicateItems'].includes(event) && !get(isAuthorized) && !isAllowedUnauthenticated(event, data) && navigator.userActivation?.isActive && !needsPassword(pathOf(window.location.pathname))) authPromptOpen.set(true);
			const message = JSON.stringify({ [event as string]: data, AuthorizationKey: get(authorizationKey), AuthorizationDevice: device.id });
			if (socket.readyState === WebSocket.CONNECTING) waiting.push(message);
			else {
				socket.send(message);
				expectAnswer(message.length);
			}
		};
		_electronEmitter.onAny(emitElectronMessage);

		// Keepalive: Tailscale Funnel / proxies drop idle WS after ~60s, causing the
		// connect/disconnect churn. A periodic ping keeps the connection warm.
		let keepAlive: ReturnType<typeof setInterval> | null = null;
		const stopKeepAlive = () => { if (keepAlive) { clearInterval(keepAlive); keepAlive = null; } };

		socket.onopen = async () => {
			console.log('Websocket connected');
			wsActive = true;
			device.startOver();
			_electronEmitter.emit('Ping');
			waiting.splice(0).forEach((message) => {
				socket.send(message);
				expectAnswer(message.length);
			});
			stopKeepAlive();
			keepAlive = setInterval(() => {
				if (socket.readyState !== WebSocket.OPEN) return;
				socket.send(JSON.stringify({ Ping: [] }));
				expectAnswer();
			}, 20000);
		};

		socket.onclose = () => {
			if (currentSocketCleanup !== cleanup) return; // replaced by reconnectNow()
			wsActive = false;
			isConnected.set(false);
			accessChecking.set(false);
			stopKeepAlive();
			socket.removeEventListener('message', handleWebSocketMessage);
			_electronEmitter.offAny(emitElectronMessage);
			socket.close();
			const lifetime = Date.now() - wsOpenedAt;
			setTimeout(() => handleClose(lifetime), 500);
		};

		const cleanup = () => {
			wsActive = false;
			isConnected.set(false);
			accessChecking.set(false);
			stopKeepAlive();
			socket.onclose = null;
			socket.removeEventListener('message', handleWebSocketMessage);
			_electronEmitter.offAny(emitElectronMessage);
			socket.close();
		};
		currentSocketCleanup = cleanup;
		expectAnswer(); // to connecting too
		return cleanup;
	};

	const handleClose = (lifetime: number) => {
		console.log('Websocket closed');
		if (lifetime < 2500) {
			// Closed right after connecting → rejected (stream full) or host unreachable.
			// Back off so we don't hammer it, and say what's actually happening.
			wsReconnectDelay = Math.min(wsReconnectDelay * 2, isPlayersPhone() ? 4000 : 20000);
			if (!get(isMobile)) notifications.warning('Froggi is full or out of reach, trying again…', 4000); // a phone's bar says it
		} else {
			wsReconnectDelay = 3000;
			if (!get(isMobile)) notifications.danger('Lost connection to Froggi', 2000);
		}
		reconnectTimer = setTimeout(() => {
			reconnectTimer = null;
			void initWebSocket();
		}, wsReconnectDelay);
	};
</script>
