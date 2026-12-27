---
paths:
  - "electron/services/injectOverlay.ts"
  - "electron/services/slippi.ts"
  - "electron/utils/gamePrograms.ts"
  - "electron/services/mcp/tools/gamePrograms.ts"
  - "frontend/src/lib/components/settings/GamePrograms.svelte"
  - "electron/types/asdf-overlay-core.d.ts"
  - "electron/services/mcp/tools/injectionWrite.ts"
  - "electron/services/mcp/computer.ts"
  - "frontend/src/lib/models/types/injectorTypes.ts"
  - "frontend/src/routes/obs/overlay/inject/**"
  - "test/unit/fitOverlay.test.ts"
  - "test/unit/gamePrograms.test.ts"
---

# The game that is found, and overlays inside it

## Which program is the game (`electron/utils/gamePrograms.ts`, `slippi.ts`)

Froggi looks every 5 s for Slippi's Dolphin, Melee Unlocked (the game's own names, never its launcher, which on Linux is called what the game is called on a Mac) and what the person added under Settings → Game. Added names are in the store under `games.added`, not in `settings.froggi`, which goes to every overlay.

- **Names are data.** They are compared (`sameProgram`: without folder and `.exe`, on Linux the first 15 letters), never put into a command. Titles of windows are private: only `openPrograms()`, only when the person or their AI asks, never in the log and never to another device.
- **One game at a time**, until it closes. Whole names first, Froggi's own list before what was added, a name that only contains Dolphin's last (`chooseGame`). Just added goes before all.
- **Data comes over the same connection for all:** ENet on 127.0.0.1:51441, as Slippi's Dolphin has it. Whoever has that port is the one that answered (`whoAnswers`): with two games open that isn't always the one that was found.
- **`noData`** = no answer within 5 s, and it isn't Dolphin (which answers when Melee is started in it). The game stays, overlays are drawn in it with `?scene=inGame` (nothing says which scene it is), and Froggi keeps knocking without a word in the log. Its state for the app is still `Searching`.
- **Only what is open can be added**, and nothing in `NOT_A_GAME` or in the system's folders: `addGame` asks again, whoever called it. The events are in `HOST_ONLY_TOPICS`.
- The memory reader (pause, controller buttons) is only for a real Dolphin, on Windows. Another game's replays are in the folder its launcher started it with (`--replay-dir`, from the command line, kept only while it runs), and its login too (`--user-dir`).
- What the two ports share (read in their sources, 2026-12): Melee Unlocked has Slippi's spectator server, on from the start, in YouGame modes since 1.0.73. melee-pc (`melee.exe`) has none.
- Not tried on Windows yet: the three PowerShell lines, `netstat`, and drawing in a game that isn't Dolphin.

## Drawing in it

In the app: "Show inside the game" on an overlay (a switch on Windows, the tag "Windows only" elsewhere), Settings → In the game for all of them, and "Ask your AI" on the Minigames page.

**What every AI is told** comes from `mcp/computer.ts`: `computerName` and `canDrawInGame` go into the instructions and the chat's rules, `inGameHelp(platform)` is the answer of `get_injection_status` (Windows: the steps and limits; macOS and Linux: why not, and what to offer instead). `set_overlay_injection` and `set_auto_inject` refuse to turn on anything where it can't work. Two topics: `overlay-injection` (short, also on the website) and `show-inside-the-game` (the how-to and the limits). Tests: `mcpTexts.test.ts`.

### Overlay injection

`@asdf-overlay/core` + `@asdf-overlay/electron` **2.1.x** (requires **Electron ≥ 43** for `offscreen.useSharedTexture` paint textures) handle injection into the game window. Windows-only; on macOS/Linux npm skips them, so types come from the ambient stub `electron/types/asdf-overlay-core.d.ts` (keep it in sync when bumping asdf). `slippi.ts` says which game it is (`setGame`). `OverlayInjector.injectIntoGame()` shares one in-flight `attachPromise` so concurrent callers (Dolphin connect + auto-inject) wait instead of skipping; the process is chosen by `pickProcess` (whole name, then the one with a window). After `Overlay.attach(dllDir, pid)`, it follows the game's render **surface** (`surface_added` / `surface_resized` / `surface_destroyed`, bigint ids): a fullscreen toggle or backend switch recreates the swapchain, so it disconnects and reconnects on the next `surface_added`. `ElectronOverlaySurface.connect({ overlay, id, info }, webContents)` pipes the offscreen `BrowserWindow`; positioning is `setPosition(surfaceId, x, y)` in physical px from `fitOverlay()` (always fill the game height, centre horizontally — narrower games incl. 4:3/1:1/portrait crop the sides, wider get margins; never crops vertically; covered by `test/unit/fitOverlay.test.ts`). Texture-scale calibration trusts only the window's first paint (later paints can carry a stale size). Surface copy/IPC errors are logged. Froggi attaches to every game that connects, whether or not an overlay is on, so it only speaks up when one is on and can't be shown. In a game without data it attaches only when an overlay is on. `setOverlayInjection` = "Show inside the game"; it returns whether the overlay is in the game now. A switch that is on always means: shown in the game, or in the next one that starts ("Waiting for the game"). Without "every time" (`autoInjectEnabled`) the switches go off when the game they were shown in ends (`endOnce`, `test/unit/injectOverlay.test.ts`). Native binaries must be in `app.asar.unpacked` (`asarUnpack` in `build.config.json`).
