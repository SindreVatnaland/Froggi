---
paths:
  - "electron/services/{bingoService,ironmanService,directService,lobbyService,twitchChatService,discord}.ts"
  - "electron/direct/**"
  - "frontend/direct/**"
  - "electron/utils/peerLink.ts"
  - "electron/services/mcp/tools/onlinePlay.ts"
  - "frontend/src/lib/content/topics/minigames.ts"
  - "frontend/src/lib/models/types/{bingo,ironman,direct}.ts"
  - "frontend/src/lib/models/constants/bingoChallenges.ts"
  - "frontend/src/lib/utils/{bingoGenerator,bingoWinCondition,gamePredicates,hostSetup,shortCode,ironmanElements}.ts"
  - "frontend/src/lib/components/{bingo,ironman}/**"
  - "frontend/src/lib/components/{HostCode,HostSetupModal,ScoreProgressBar,SlippiAd,OverlayRow}.svelte"
  - "frontend/src/lib/components/obs/overlays/elementRender/{BingoBoard,IronMan*}.svelte"
  - "frontend/src/routes/minigames/**"
  - "frontend/src/routes/obs/{bingo,ironman,game-preview}/**"
  - "docs/join.html"
  - "test/unit/{bingo*,ironMan*,ironman*,hostSetup,directService}.test.ts"
  - "test/unit/helpers/peers.ts"
---

# Minigames: Bingo, Iron Man, playing with a friend, Discord

The look is the app's own (`design.md`). What is special here: **yellow (`--accent-color`) is mine, the muted `--line-color` is the friend's**, everywhere: stamps, winning lines, score bars, win banners, on the page and on stream.

**The page (`routes/minigames/+page.svelte`):** one `Page` for every state. Back (a guest: Leave) above the title, one line under it, the buttons on the right in this order: Rules, Best times (alone), New game, End / Start. While a friend waits for me (`status.waits`) the status is a yellow row, and Start / Ready is in it instead. One line of status with a dot (`status`) says who is there: host, guest, lobby and running game. A guest sees the host's rules (`fieldset disabled`) and has no Start, New game or End: the host decides. Developer buttons and a click that completes a tile only exist in the dev version.

**Components:** `BingoBoardGrid` (a bingo card: a round stamp on every done tile; it has no background, what it lies on gives it paper; it measures itself and fits any box, tall or wide: `utils/fitText.ts` picks each tile's text size and where long words may break, `test/unit/fitText.test.ts`), `IronManRosterGrid` (in colour = left, faded with ✓ / ✕ = done / out, yellow frame = next or in the game, number = stocks kept), `IronManPicker` (one for every place: alone, Player 1, Player 2, host, guest; `ordered` shows the play order, drag to change it), `ScoreProgressBar` (sized in em, so the page and the stream both use it), `HostCode`, `OverlayRow`. Typed arrays for the choices go in `<script>`: Svelte markup knows no `as`.

### Discord RPC

`electron/services/discord.ts` — active in all modes (dev included). `updateActivity()` is throttled to 1 call/2s via lodash `throttle`. While hosting a minigame lobby with a spot open, the presence carries a `joinSecret` (the short code, built in `buildPartyJoin`) so Discord shows a native **Join** button; otherwise it shows a single **Get Froggi** button (`FROGGI_URL`). The lobby (`activeLobby`, Bingo or Iron Man) stays on the profile between games; `lobby.role` says who hosts. A friend clicking Join fires `ACTIVITY_JOIN` → `messageHandler.sendMessage('JoinWithCode', code)` (see Playing with a friend).

### Playing with a friend: the short code (user decision 2026-12-22)

Host a game → a code of five letters and digits → the friend types it, opens the link or presses Join on Discord → the two computers talk **directly** (WebRTC), as in Slippi. ngrok and Tailscale are only the backup.

- **`directService.ts`** owns it. The browser in Electron does the work: a hidden window (`frontend/direct/page.js` with Trystero, bundled by `npm run direct:build` into `build_electron/electron/direct`, part of `copy`; own preload `electron/direct/preload.ts`) that only lives while hosting or joining, and never outlives the main window.
- **How they find each other:** free public servers (Nostr relays) and STUN (Google, Cloudflare). The room name and the password both come from the code (`scrypt`), so the servers see neither. Nothing of ours is hosted. No TURN server: between some networks it does not work (`blocked`), then the host sends the long code. Both computers see each other's address: said at the "Public game" switch.
- **`DirectState`** `{ role, code, status, game, isPublic }`: `waiting | nobody` (guest, after 20 s, keeps looking) `| connected | blocked | full | offline`. Only for the host's own devices (`HOST_DATA_TOPICS`). Events `DirectHost`, `DirectJoin(code)`, `DirectLeave`. One host and one guest.
- **The line** carries JSON: `game` (what the host has open), `open` (the guest comes along), `text` (a game's message), `ping` / `pong`, `close`. `DirectSocket` looks like a `ws`: the games' `PeerLink` does not know how the friend came. Both games share the line, so only the socket in use may speak, and a guest only opens the game the host has open.
- **`utils/shortCode.ts`:** letters without look-alikes, `shortCode(raw)` reads a code or a link, `joinLink(code)` = the page on the site (Discord makes no link of `froggi://`): `docs/join.html?code=` opens `froggi://join/<code>` or offers the download.
- **Join routing:** `froggi://join/<code>` (`main.ts handleDeepLink`) and Discord's Join both send `JoinWithCode(code)` to Froggi's own window only (it changes the page, and whoever has the code can take the place) → the page's `joinGame()`.
- **Long code** = `encryptUrl(url, version)` of ngrok when it runs, else Tailscale with Funnel on (`utils/hostSetup.ts`). `HostSetupModal` shows the next step for each, only from "Get a long code" under "Your friend can't connect?". Froggi no longer starts ngrok by itself.
- **Public game** (`lobbyService.ts`): a post on the Froggi Discord with the code. Says when the place is taken, is deleted when the game starts, the host stops or Froggi closes. **Never switch it on in a test** (it posts for real).
- **Tests:** `directService.test.ts` (made-up window), `directPage.test.ts` (the hidden page in a made-up room), `bingoOnline.test.ts` (two services on one line).

### Minigame standards

These conventions apply to **all** minigames (Bingo, Iron Man, and any future additions). Deviating from them creates inconsistency that is hard to fix later.

**All game modes use the same event pipeline.** Solo, Local VS, Host, and Guest all emit and receive the same events. Game events (game start/end, stats) are applied to the board/roster regardless of how the session was started. No special-casing per mode. Local VS simply sets `role: 'local'` and provides `opponentRoster` upfront; the service processes game results the same way as online.

**All game logic lives in Electron.** Services (`bingoService.ts`, `ironmanService.ts`) own every state transition, timer, win condition, record (best times are saved when the game is won, page open or not) and side-effect. The frontend is display-only: it draws the board or roster to start with, then only shows what the service sends. The rules of Bingo are in one place, `utils/bingoWinCondition.ts` (`getWinState`): lines are rows, columns and diagonals; Full Board = every tile yourself; Lockout and Row Control (rows and columns only) = the first to complete a tile keeps it. When a new client connects, the service sends the full current state via `MessageHandler.initData()` so the overlay is always in sync regardless of when it connected.

**Which games count (both).** One on one only, once per `gameStartId` (`GameSettings` is sent several times per game). Who is me: `findLocalPlayer` (connect code, else the last port); who won: `getDuelWinner` (`gamePredicates.ts`). Bingo takes back what a game gave when you quit it, or when you SD twice right after the start. Iron Man: the character must be next (Free: any that is left), both must have started; a game that does not count says why in a toast, and quitting a game is a loss (user decision 2026-12-23).

**The friend's game in Bingo.** `OpponentFrame` carries only what the live view needs (`slimSettings`, `slimFrame`). Its players come in the order the friend's own window shows them (`shownPorts`), because the score beside the picture goes by side and not by port.

**Playing against a friend.** `electron/utils/peerLink.ts` (`PeerLink`) is the one connection of each service, to host (`/bingo`, `/ironman` on the Express server, or handed over by `directService`) or to join (an address, or `DIRECT`). It pings every 5 s, so a dead line is noticed, and the guest tries again every 3 s (every 15 s after two minutes) until they leave. What a stranger sends is checked before it is used (names are text, `isBoard`, `isSettings`, `isRoster`): an error in a later game event would close Froggi. Both need exactly the same Froggi version, else both are told. **The host decides:** Bingo's host board says who has which tile; each Froggi keeps its own progress, the guest sends its done tiles and gets the board back with the sides swapped. After a win the board is final. Iron Man: each Froggi keeps its own player's roster and sends it. A guest can't start, restart or end; when the host ends, both are back in the lobby. Tests with two services on one line: `test/unit/helpers/peers.ts`, `bingoOnline.test.ts`.

**Twitch vote system (Bingo).** Votes run on the host's Froggi only (it reads both chats; the guest just shows them) and also alone, on your own board. Both chats vote simultaneously on separate option sets (host gets options 0-1, guest gets 2-3 from a single shuffled pool). Guest vote starts with a 0–10s random offset. Resolved votes go into `pendingActions`; `processActionQueue()` drives the popup→action sequence: show result popup for 3s → execute action → 1s pause → clear popup → process next. The frontend reflects state directly from `bingoVoteStates` — no client-side queue.

**Ending a Bingo session.** `StopBingo` (full teardown, closes peer) vs `BingoEndToLobby` (soft stop — preserves peer WebSocket, reopens lobby with `opponentConnected: true`). The host's End button does this, so the friend stays for the next game (Iron Man: `IronManStartLobby` again).

**On stream (`routes/obs/game-preview`, 800×1100):** one sheet of paper on a see-through page, so it reads over any game; it is as high as its content. Sizes in `cqmin` (1cqmin = a hundredth of the width). Bingo: clock, board, score bars, the chat vote in two columns. Iron Man: icons `11cqmin` in 8 columns with the name and score bar under each roster, then who is next. The win is the same round stamp over the whole sheet: extend this one, no second win screen. OBS 30 has Chromium 103: no `:has()`, no `color-mix()` in what must show there.

**Iron Man overlay elements (`utils/ironmanElements.ts`, `elementRender/IronMan.svelte`, `test/unit/ironmanElements.test.ts`):** per player (Player 1 = this Froggi's player, Player 2 = the opponent, empty in solo): Roster 9011/9012 (characters + which are out only; `fitRosterGrid` picks the column count with the biggest icons for the box, capped at 96 px at 1080p via `getRelativePixelSize`, ties → the layout shaped like the box with the fewest empty cells; sized from the box only, so resizing can't feed back), Progress Bar 9013/9014 (box kind), Character Total 9015/9016 and Characters Remaining 9017/9018 (text kind, via TextElement). Kinds live in `utils/elementKind.ts` (`IRONMAN_TEXT_ELEMENTS` / `IRONMAN_BOX_ELEMENTS`, used by the editor's settings and the MCP). The old combined `IronManRoster` (9010) still renders but is not in the picker. Names reuse `MatchPlayer1Tag`/`MatchPlayer2Tag` (4420/4421), also listed in the Iron Man picker — no duplicate elements. Conditions (category "Iron Man", `IronManVisibilityOptions.svelte`): Active, Mode Standard / Full Roster / Challenge, Player 1 / Player 2 Won, Carry-over Pending. Carry-over is a rule: `IronManSettings.carryOver` (optional, off by default; Standard only). After a win the WINNER (either player) SDs down to the stocks they kept: `pendingCarryStocks` is set at the result and cleared by `GameFrame` once that player is down to them in the next game (armed on the next `GameSettings`) — that is the "Carry-over Pending" condition.
