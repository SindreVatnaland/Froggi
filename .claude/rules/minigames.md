---
paths:
  - "electron/services/{bingoService,ironmanService,lobbyService,twitchChatService,discord}.ts"
  - "electron/services/mcp/tools/onlinePlay.ts"
  - "frontend/src/lib/content/topics/minigames.ts"
  - "frontend/src/lib/models/types/{bingo,ironman,lobby}.ts"
  - "frontend/src/lib/models/constants/bingoChallenges.ts"
  - "frontend/src/lib/utils/{bingoGenerator,bingoWinCondition,hostSetup,ironmanElements}.ts"
  - "frontend/src/lib/components/{bingo,ironman,lobby}/**"
  - "frontend/src/lib/components/{HostInviteRow,HostSetupModal,ScoreProgressBar,SlippiAd}.svelte"
  - "frontend/src/lib/components/obs/overlays/elementRender/{BingoBoard,IronMan*}.svelte"
  - "frontend/src/routes/{minigames,lobby}/**"
  - "frontend/src/routes/obs/{bingo,ironman,game-preview}/**"
  - "docs/join.html"
  - "test/unit/{bingo*,ironMan*,ironman*,hostSetup}.test.ts"
---

# Minigames, lobby, invites, Discord

#### Minigame pages (Bingo / Iron Man)

Minigame pages (`minigames/+page.svelte`, `obs/bingo/+page.svelte`, `obs/ironman/+page.svelte`) share a consistent visual language. Follow it exactly when modifying or extending them.

**Settings strip** — idle state, above the board/content:
```html
<div class="settings-row border-secondary">
  <div class="settings-group">
    <span class="settings-label">Label</span>
    <div class="pill-group">
      <button class="pill" class:pill--active={...} on:click={...}>Option</button>
    </div>
  </div>
</div>
```
- `.settings-row`: flex, flex-wrap, gap 1.5rem, padding 0.9rem 1.1rem, border-radius 0.375rem
- `.settings-group`: flex row, align-items center, gap 0.6rem
- `.settings-label`: 0.7rem, uppercase, opacity 0.45
- `.pill`: 0.78rem, border 1px secondary-color, opacity 0.4, border-radius 1rem
- `.pill--active` / `.pill:hover`: opacity 1, color-mix 12% secondary bg
- Order of groups: **Mode first**, then variant/size/other options

**Pill arrays must be typed** — never use TypeScript `as` casts inside Svelte template attribute expressions (causes parse errors). Declare typed arrays in `<script>` instead:
```typescript
const variants: { value: MyType; label: string; tip?: string }[] = [...];
```

**Win/progress display** — `ScoreProgressBar.svelte` (`frontend/src/lib/components/`):
```html
<ScoreProgressBar
  localScore={n} localName="Player"
  oppScore={n|null}  oppName="Opponent"
  target={n} unit="lines"
  localWinner={bool} oppWinner={bool}
/>
```
- Local bar: `rgba(96, 165, 250, 0.85)` (blue), opponent: `rgba(52, 211, 153, 0.85)` (green)
- Winner bar + count turns `#4ade80`
- Pass `oppScore={null}` for solo mode (renders single bar)
- Use this for the **minigames settings page** (has `border-secondary` which needs theme CSS vars)
- OBS overlays use their own inline progress bar CSS (vmin units, no theme vars) — see `.im-pb-*` in `obs/game-preview/+page.svelte`

**Character picker grid** (Iron Man setup):
- `.char-btn`: opacity 0.4, no border, border-radius 6px
- `.char-btn--selected`: `box-shadow: 0 0 0 2px var(--secondary-color)`, tinted bg via color-mix
- `.char-btn--full`: opacity 0.15, cursor not-allowed
- Images: 36×36px CSS sprite from `/image/characters/css/{id}.png`

**Win banner**:
```html
<div class="win-banner border-secondary">
  <span>Bingo!</span>
  <span class="win-score">...</span>
</div>
```
- `.win-banner`: 1.6rem bold, pulsing animation, flex-col centered
- `.win-score`: 0.85rem, opacity 0.75

**Tooltip on hover** — use `svooltip` for rule/hint text on pills:
```html
<button use:tooltip={{ content: 'Rule description', placement: 'top', delay: [400, 0] }}>
```

**Guest join flow** — separate section with `← Back` button (not mixed into the same settings card):
```html
{#if mode === 'guest'}
  <div class="settings-row border-secondary items-center gap-3">
    <button ... on:click={() => mode = 'solo'}>← Back</button>
  </div>
  <div class="dash-card border-secondary flex flex-col gap-4">
    <input class="url-input border-secondary" ... />
    <button class="btn ...">Join</button>
  </div>
{/if}
```

**Lobby waiting state** — inside `dash-card`, use `SlippiAd compact` while waiting, QR code row for share URL.

### Discord RPC

`electron/services/discord.ts` — active in all modes (dev included). `updateActivity()` is throttled to 1 call/2s via lodash `throttle`. While hosting a minigame lobby with a spot open, the presence carries a `joinSecret` (the encrypted **ngrok** connect code, built in `buildPartyJoin`) so Discord shows a native **Join** button; otherwise it shows a single **Get Froggi** button (`FROGGI_URL`). A friend clicking Join fires `ACTIVITY_JOIN` → `messageHandler.sendMessage('JoinWithCode', code)` (see Lobby & invites). Iron Man follows the same pattern.

### Lobby & public invites

Two distinct host paths exist — do not conflate them:
- **Per-minigame host** (`bingoService` / `ironmanService`, events `BingoStartLobby` / `IronManStartLobby`): what the minigames page actually uses. Host owns all state; guests join by connect code and report their own progress. Each owns its own peer WebSocket.
- **Generic lobby** (`lobbyService`, `StartLobby` + `/peer` transport): game-agnostic, reachable only from the unlinked `/lobby` route. Its `LobbyStartMinigame` handoff is **not** wired to the minigame services — today `lobbyService` matters as the **invite owner**, not an active hosting path.

**Connect code** = `encryptUrl(url, app.getVersion())`. Share Code + `froggi://join` link: `hostSetup()` (`frontend/src/lib/utils/hostSetup.ts`, `test/unit/hostSetup.test.ts`; also the MCP `get_online_play_status` canHost / hostsVia) → ngrok when it has an address, else Tailscale **with Funnel on** (user decision). The public Discord post and the RPC join secret stay **ngrok only** (`messageHandler.getNgrokUrl()`; a Tailscale address is permanent, strangers must not get it — `HostInviteRow canPublish` greys the toggle out); do **not** use `getRemoteAccessUrl()` (prefers Tailscale).

**Host setup popup (`components/HostSetupModal.svelte`, minigames page):** pressing Host starts an installed, signed-in ngrok and opens the popup while `hostSetup` is `missing` (not installed / not signed in / not running, per tool; `waiting` = not detected yet or ngrok starting, shows nothing). One button per tool for its next step, re-detects every 5 s (`RemoteAccessRefresh`), closes itself when ready. It opens only from Host and the Share Code row's "Set up", never when a tunnel drops during a game.

**Public invite (Discord channel).** `lobbyService` owns the webhook (`BUILD_PUBLIC_GAME_WEBHOOK` / `DISCORD_PUBLIC_GAME_WEBHOOK`) and the `postInvite`/`updateInvite`/`deleteInvite`/`buildInviteEmbed` lifecycle. It drives the post off the **minigame host lobby** by listening to `BingoLobbyState`/`IronManLobbyState` (post + update spots) and `BingoState`/`IronManState` (delete on game start, which also clears `isPublic`). `SetLobbyPublic` toggles it; toggling before a game is picked records the intent and posts once the lobby opens. The embed drops the join link when the lobby is full.

**Join routing (unified).** A `froggi://join/<code>` deep link (`main.ts handleDeepLink`) and the Discord RPC Join (`ACTIVITY_JOIN`) both emit `JoinWithCode(code)` to the renderer → the minigames page runs the normal `joinGame(code)` (decrypts, fetches `/lobby-info`, connects to bingo **or** iron man). `joinGame` blocks self-joins (code resolving to one of our own URLs). Host-side invite surfaces (clickable URL + Public toggle) live in `HostInviteRow.svelte`, rendered beside the Share Code in the minigames host blocks; the toggle state is owned by the page (`invitePublic`) so it survives the host→game remount.

Discord **will not linkify `froggi://`**, so the channel-post embed's clickable link points at the static landing page `docs/join.html?code=<code>` (GitHub Pages), which bounces to `froggi://join/<code>` and offers a download fallback. `postInvite` is guarded by `invitePosting` against double-posting on rapid lobby events.

### Minigame standards

These conventions apply to **all** minigames (Bingo, Iron Man, and any future additions). Deviating from them creates inconsistency that is hard to fix later.

**All game modes use the same event pipeline.** Solo, Local VS, Host, and Guest all emit and receive the same events. Game events (game start/end, stats) are applied to the board/roster regardless of how the session was started. No special-casing per mode. Local VS simply sets `role: 'local'` and provides `opponentRoster` upfront; the service processes game results the same way as online.

**All game logic lives in Electron.** Services (`bingoService.ts`, `ironmanService.ts`) own every state transition, timer, win condition, and side-effect. The frontend is display-only — it never drives game state. When a new client connects, the service sends the full current state via `MessageHandler.initData()` so the overlay is always in sync regardless of when it connected.

**Twitch vote system (Bingo).** Both host and guest chats vote simultaneously on separate option sets (host gets options 0-1, guest gets 2-3 from a single shuffled pool). Guest vote starts with a 0–10s random offset. Resolved votes go into `pendingActions`; `processActionQueue()` drives the popup→action sequence: show result popup for 3s → execute action → 1s pause → clear popup → process next. The frontend reflects state directly from `bingoVoteStates` — no client-side queue.

**Ending a Bingo session.** `StopBingo` (full teardown, closes peer) vs `BingoEndToLobby` (soft stop — preserves peer WebSocket, reopens lobby with `opponentConnected: true`). Use `BingoEndToLobby` when the host wants to return to the mini-game selector while keeping the opponent connected for a future game.

**Overlay aspect ratio.** The OBS browser source is square (1:1). The overlay container uses `width: min(100vw, 100vh); height: min(100vw, 100vh)` to stay square across any viewport. All measurements inside use `vmin` units so they scale with the container. Do not use `px` for layout-critical sizes in the overlay.

**Layout structure.** Bingo: single centered board that fills the square. Iron Man: stacked P1 section (top) → P2 section (bottom) → next-char/status row → reserved chat area. Each player section = name pill + character grid + progress bar.

**Fixed icon grid.** Iron Man character icons are always `6vmin`, always `8` columns (`iconSizeOverride="6vmin" cols={8}`). Icons do not shrink when the roster is larger — additional rows are added instead. Pass `showActiveMarker={false}` when `charOrder === 'free'` so `currentIndex` does not render a spurious active ring.

**Progress bars.** Each player always has an inline progress bar. Iron Man: for `full_roster`/`challenge` tracks `completed / total`; for `standard` tracks `depleted / total`. Local = green `rgba(74, 222, 128, 0.85)`, opponent = red `rgba(248, 113, 113, 0.85)`. These are inline `.im-pb-*` CSS in the overlay page — do not use `ScoreProgressBar` (it has `border-secondary` which requires theme CSS vars).

**Player name chips.** Name is displayed in a dark pill: `background: rgba(0,0,0,0.55); padding: 0.6vmin 1.8vmin; border-radius: 4px`. No `text-shadow`. The progress count `X/Y` sits right-aligned in the same header row.

**Reserved chat area.** A `div.im-chat-reserved` with `height: 6vmin` is always present at the bottom of the iron man overlay. It is empty today but will be filled when chat integration is added. Do not remove or shrink it.

**Win screen.** Both games use the same `.win-screen` component with trophy/skull emoji, large bold title (`IRON MAN!` / `BINGO!`), and subtitle. This is already in `obs/game-preview/+page.svelte` — do not add a separate win screen to new game overlays; extend this one.

**Iron Man overlay elements (`utils/ironmanElements.ts`, `elementRender/IronMan.svelte`, `test/unit/ironmanElements.test.ts`):** per player (Player 1 = this Froggi's player, Player 2 = the opponent, empty in solo): Roster 9011/9012 (characters + which are out only; `fitRosterGrid` picks the column count with the biggest icons for the box, capped at 96 px at 1080p via `getRelativePixelSize`, ties → the layout shaped like the box with the fewest empty cells; sized from the box only, so resizing can't feed back), Progress Bar 9013/9014 (box kind), Character Total 9015/9016 and Characters Remaining 9017/9018 (text kind, via TextElement). Kinds live in `utils/elementKind.ts` (`IRONMAN_TEXT_ELEMENTS` / `IRONMAN_BOX_ELEMENTS`, used by StylingSelect and the MCP). The old combined `IronManRoster` (9010) still renders but is not in the picker. Names reuse `MatchPlayer1Tag`/`MatchPlayer2Tag` (4420/4421), also listed in the Iron Man picker — no duplicate elements. Conditions (category "Iron Man", `IronManVisibilityOptions.svelte`): Active, Mode Standard / Full Roster / Challenge, Player 1 / Player 2 Won, Carry-over Pending. Carry-over is a rule: `IronManSettings.carryOver` (optional, off by default; Standard only). After a win the WINNER (either player) SDs down to the stocks they kept: `pendingCarryStocks` is set at the result and cleared by `GameFrame` once that player is down to them in the next game (armed on the next `GameSettings`) — that is the "Carry-over Pending" condition.
