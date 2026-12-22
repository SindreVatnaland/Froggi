---
paths:
  - "electron/services/injectOverlay.ts"
  - "electron/types/asdf-overlay-core.d.ts"
  - "electron/services/mcp/tools/injectionWrite.ts"
  - "frontend/src/lib/models/types/injectorTypes.ts"
  - "frontend/src/routes/obs/overlay/inject/**"
  - "test/unit/fitOverlay.test.ts"
---

# Overlay injection into Dolphin

### Overlay injection

`@asdf-overlay/core` + `@asdf-overlay/electron` **2.1.x** (requires **Electron ≥ 43** for `offscreen.useSharedTexture` paint textures) handle injection into the Dolphin game window. Windows-only; on macOS/Linux npm skips them, so types come from the ambient stub `electron/types/asdf-overlay-core.d.ts` (keep it in sync when bumping asdf). `OverlayInjector.injectIntoGame()` shares one in-flight `attachPromise` so concurrent callers (Dolphin connect + auto-inject) wait instead of skipping. After `Overlay.attach(dllDir, pid)`, it follows the game's render **surface** (`surface_added` / `surface_resized` / `surface_destroyed`, bigint ids): a fullscreen toggle or backend switch recreates the swapchain, so it disconnects and reconnects on the next `surface_added`. `ElectronOverlaySurface.connect({ overlay, id, info }, webContents)` pipes the offscreen `BrowserWindow`; positioning is `setPosition(surfaceId, x, y)` in physical px from `fitOverlay()` (always fill the game height, centre horizontally — narrower games incl. 4:3/1:1/portrait crop the sides, wider get margins; never crops vertically; covered by `test/unit/fitOverlay.test.ts`). Texture-scale calibration trusts only the window's first paint (later paints can carry a stale size). Surface copy/IPC errors are logged. Native binaries must be in `app.asar.unpacked` (`asarUnpack` in `build.config.json`).
