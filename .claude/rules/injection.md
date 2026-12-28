---
paths:
  - "electron/services/injectOverlay.ts"
  - "electron/services/slippi.ts"
  - "electron/utils/gamePrograms.ts"
  - "electron/linuxOverlay.ts"
  - "electron/utils/gameWindow.ts"
  - "electron/utils/fitOverlay.ts"
  - "electron/services/mcp/tools/gamePrograms.ts"
  - "frontend/src/lib/components/settings/GamePrograms.svelte"
  - "electron/types/asdf-overlay-core.d.ts"
  - "electron/services/mcp/tools/injectionWrite.ts"
  - "electron/services/mcp/computer.ts"
  - "frontend/src/lib/models/types/injectorTypes.ts"
  - "frontend/src/routes/obs/overlay/inject/**"
  - "test/unit/fitOverlay.test.ts"
  - "test/unit/gamePrograms.test.ts"
  - "test/unit/gameWindow.test.ts"
  - "test/unit/injectOverlay.test.ts"
  - "scripts/ci/overGame.mjs"
---

# The game that is found, and overlays inside it

## Which program is the game (`electron/utils/gamePrograms.ts`, `slippi.ts`)

Froggi looks every 5 s for Slippi's Dolphin, Melee Unlocked (the game's own names, never its launcher, which on Linux is called what the game is called on a Mac) and what the person added under Settings → Game. Added names are in the store under `games.added`, not in `settings.froggi`, which goes to every overlay.

- **Names are data.** They are compared (`sameProgram`: without folder and `.exe`, on Linux the first 15 letters), never put into a command. Titles of windows are private: only `openPrograms()`, only when the person or their AI asks, never in the log and never to another device.
- **One game at a time**, until it closes. Whole names first, Froggi's own list before what was added, a name that only contains Dolphin's last (`chooseGame`). Just added goes before all.
- **Data comes over the same connection for all:** ENet on 127.0.0.1:51441, as Slippi's Dolphin has it. Whoever has that port is the one that answered (`whoAnswers`): with two games open that isn't always the one that was found.
- **`noData`** = no answer within 5 s, and it isn't Dolphin (which answers when Melee is started in it). The game stays, overlays are drawn in it with `?scene=inGame` (nothing says which scene it is), and Froggi keeps knocking without a word in the log. Its state for the app is still `Searching`.
- **Only what is open can be added**, and nothing in `NOT_A_GAME` or in the system's folders: `addGame` asks again, whoever called it. The events are in `HOST_ONLY_TOPICS`.
- The memory reader (pause, controller buttons) is only for a real Dolphin, on Windows. Another game's replays are in the folder its launcher started it with (`--replay-dir`, from the command line, kept only while it runs), and its login too (`--user-dir`). Slippi's own login (`utils/playkey.ts`): its launcher keeps `user.json` with the game it starts, in another folder for the new game, its beta and the old one (Linux and Mac); the one written last counts.
- What the two ports share (read in their sources, 2026-12): Melee Unlocked has Slippi's spectator server, on from the start, in YouGame modes since 1.0.73. melee-pc (`melee.exe`) has none.
- Not tried on Windows yet: the three PowerShell lines, `netstat`, and drawing in a game that isn't Dolphin.

## Drawing in it

In the app: "Show inside the game" on an overlay (a switch on Windows and Linux, the tag "Windows and Linux" on a Mac: `utils/inGame.ts`), Settings → In the game for all of them, and "Ask your AI" on the Minigames page.

**What every AI is told** comes from `mcp/computer.ts`: `computerName` and `canDrawInGame` go into the instructions and the chat's rules, `inGameHelp(platform)` is the answer of `get_injection_status` (Windows and Linux: the steps and limits; macOS: why not, and what to offer instead). `set_overlay_injection` and `set_auto_inject` refuse to turn on anything where it can't work. Two topics: `overlay-injection` (short, also on the website) and `show-inside-the-game` (the how-to and the limits). Tests: `mcpTexts.test.ts`.

### Overlay injection

`@asdf-overlay/core` + `@asdf-overlay/electron` **2.1.x** (requires **Electron ≥ 43** for `offscreen.useSharedTexture` paint textures) handle injection into the game window. Windows-only; on macOS/Linux npm skips them, so types come from the ambient stub `electron/types/asdf-overlay-core.d.ts` (keep it in sync when bumping asdf). `slippi.ts` says which game it is (`setGame`). `OverlayInjector.injectIntoGame()` shares one in-flight `attachPromise` so concurrent callers (Dolphin connect + auto-inject) wait instead of skipping; the process is chosen by `pickProcess` (whole name, then the one with a window). After `Overlay.attach(dllDir, pid)`, it follows the game's render **surface** (`surface_added` / `surface_resized` / `surface_destroyed`, bigint ids): a fullscreen toggle or backend switch recreates the swapchain, so it disconnects and reconnects on the next `surface_added`. `ElectronOverlaySurface.connect({ overlay, id, info }, webContents)` pipes the offscreen `BrowserWindow`; positioning is `setPosition(surfaceId, x, y)` in physical px from `fitOverlay()` (always fill the game height, centre horizontally — narrower games incl. 4:3/1:1/portrait crop the sides, wider get margins; never crops vertically; covered by `test/unit/fitOverlay.test.ts`). Texture-scale calibration trusts only the window's first paint (later paints can carry a stale size). Surface copy/IPC errors are logged. Froggi attaches to every game that connects, whether or not an overlay is on, so it only speaks up when one is on and can't be shown. In a game without data it attaches only when an overlay is on. `setOverlayInjection` = "Show inside the game"; it returns whether the overlay is in the game now. A switch that is on always means: shown in the game, or in the next one that starts ("Waiting for the game"). Without "every time" (`autoInjectEnabled`) the switches go off when the game they were shown in ends (`endOnce`, `test/unit/injectOverlay.test.ts`). Native binaries must be in `app.asar.unpacked` (`asarUnpack` in `build.config.json`).

### On Linux: a see-through window over the game (not tried on anybody's own computer yet)

Nothing on Linux can draw inside another program's window the way asdf-overlay does on Windows. So `OverlayInjector.follow()` starts Froggi's own program once more with `--froggi-overlay`, and `start.ts` then loads only `linuxOverlay.ts`: a frameless, see-through window without focus and without clicks, exactly as large as the game's picture, with the same page (`/obs/overlay/inject`) in it. In full screen it lies on top too: on Linux that is a normal window without a frame.

- **Why its own process:** in a Wayland desktop Froggi is a Wayland program, and those can't place a window or keep it on top. `--ozone-platform=x11` only works as a start option. Slippi's Dolphin is an X11 program everywhere (XWayland), so both see the same screen. If it crashes, Froggi goes on.
- **It is only there while an overlay is in the game** (its memory counts on a Steam Deck). Froggi writes one line of JSON to it with every change (`Wanted`: which game, which address, which shape), it answers with `Said`, and it ends when its stdin does.
- **`gameWindow.ts` finds the picture** by asking the X server ten times a second (package `x11`, plain JavaScript): the window list, the one with the game's process number or class (KDE's file manager is called Dolphin too), of two Dolphin windows the one whose title says what runs, and in it the largest inner window, so menus and title bars stay free. Titles are only compared, never logged.
- **Hidden** when the game is minimized, on another desktop, or something is in front of it (`behind`). In Wayland nothing says where Wayland programs are: whichever is in use counts as in front. Without a compositor the window would be black: then it stays hidden and Froggi says so (`notSeeThrough`).
- `focusable: false` keeps window managers out (always on top, on every desktop). They can still lay the game over it, so it is raised once a second. `--force-device-scale-factor=1`: its sizes are the screen's own pixels. The half second before the window opens is Chromium's: sooner and it is black. It opens only when the picture is there: a window that was opened while the desktop had no effects stays black when they are turned on.
- OBS that captures only the game's window doesn't get it. Gaming Mode of a Steam Deck isn't supported (gamescope shows one window).
- Tests: `gameWindow.test.ts` against x11's own small X server, `injectOverlay.test.ts` with a stand-in process, `scripts/ci/overGame.mjs` with every release on GitHub's Linux computer (a real X server, openbox and picom).
- **To try a change on real desktops:** push it as a branch `try/…`. `.github/workflows/try-overlay.yml` then runs `overGame.mjs` with openbox, with effects that come later, and in KDE on X11 and on Wayland (KWin's own picture of the screen, `kwinShot.py`; it needs the kernel's made-up graphics card `vgem`). Clicks are only tried on X11.
