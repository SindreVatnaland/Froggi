---
paths:
  - "electron/services/injectOverlay.ts"
  - "electron/types/asdf-overlay-core.d.ts"
  - "electron/services/mcp/tools/injectionWrite.ts"
  - "electron/services/mcp/computer.ts"
  - "frontend/src/lib/models/types/injectorTypes.ts"
  - "frontend/src/routes/obs/overlay/inject/**"
  - "test/unit/fitOverlay.test.ts"
---

# Overlays inside the game

In the app: "Show inside the game" on an overlay (a switch on Windows, the tag "Windows only" elsewhere), Settings → In the game for all of them, and "Ask your AI" on the Minigames page.

**What every AI is told** comes from `mcp/computer.ts`: `computerName` and `canDrawInGame` go into the instructions and the chat's rules, `inGameHelp(platform)` is the answer of `get_injection_status` (Windows: the steps and limits; macOS and Linux: why not, and what to offer instead). `set_overlay_injection` and `set_auto_inject` refuse to turn on anything where it can't work. Two topics: `overlay-injection` (short, also on the website) and `show-inside-the-game` (the how-to and the limits). Tests: `mcpTexts.test.ts`.

### Overlay injection

`@asdf-overlay/core` + `@asdf-overlay/electron` **2.1.x** (requires **Electron ≥ 43** for `offscreen.useSharedTexture` paint textures) handle injection into the Dolphin game window. Windows-only; on macOS/Linux npm skips them, so types come from the ambient stub `electron/types/asdf-overlay-core.d.ts` (keep it in sync when bumping asdf). `OverlayInjector.injectIntoGame()` shares one in-flight `attachPromise` so concurrent callers (Dolphin connect + auto-inject) wait instead of skipping. After `Overlay.attach(dllDir, pid)`, it follows the game's render **surface** (`surface_added` / `surface_resized` / `surface_destroyed`, bigint ids): a fullscreen toggle or backend switch recreates the swapchain, so it disconnects and reconnects on the next `surface_added`. `ElectronOverlaySurface.connect({ overlay, id, info }, webContents)` pipes the offscreen `BrowserWindow`; positioning is `setPosition(surfaceId, x, y)` in physical px from `fitOverlay()` (always fill the game height, centre horizontally — narrower games incl. 4:3/1:1/portrait crop the sides, wider get margins; never crops vertically; covered by `test/unit/fitOverlay.test.ts`). Texture-scale calibration trusts only the window's first paint (later paints can carry a stale size). Surface copy/IPC errors are logged. Froggi attaches to every game that starts, whether or not an overlay is on, so it only speaks up when one is on and can't be shown. `setOverlayInjection` = "Show inside the game"; it returns whether the overlay is in the game now. A switch that is on always means: shown in the game, or in the next one that starts ("Waiting for Dolphin"). Without "every time" (`autoInjectEnabled`) the switches go off when the game they were shown in ends (`endOnce`, `test/unit/injectOverlay.test.ts`). Native binaries must be in `app.asar.unpacked` (`asarUnpack` in `build.config.json`).
