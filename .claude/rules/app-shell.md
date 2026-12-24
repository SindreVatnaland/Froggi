---
paths:
  - "electron/{main,preload}.ts"
  - "electron/update/**"
  - "electron/services/{autoUpdater,obs}.ts"
  - "electron/utils/obsProcess.ts"
  - "electron/services/sqlite/{dataSource,initiSqlite}.ts"
  - "frontend/src/lib/components/{bmc,navbar}/**"
  - "build.config.json"
  - "package.json"
  - ".github/workflows/deploy*.yml"
  - "test/unit/updateFeed.test.ts"
---

# App shell, updates, packaging

### App shell notes

- **Right-click menu** (`electron-context-menu` in `main.ts`): the "Dev" (DevTools) entry and Inspect Element only in development (`dev = !app.isPackaged`).
- **External links:** `main.ts` `web-contents-created` → `setWindowOpenHandler`: localhost/file URLs (the `/live` pop-out) open in the app, any other http(s) URL (incl. from iframes such as the Buy Me a Coffee embed) goes to `shell.openExternal`.
- **Buy Me a Coffee:** one global modal (`components/bmc/BuyMeACoffeeModal.svelte`, store `bmcOpen`, mounted in the root layout) opened by the left-navbar button (`navbar/BuyMeACoffee.svelte`) and the tile on Home. Official assets: `static/image/icons/bmc-cup.svg` (white liquid, for yellow buttons) / `bmc-cup-yellow.svg` (official, for light backgrounds), Cookie font (`static/fonts/Cookie-Regular.woff2`, `.font-cookie`), `.bmc` class in app.css (#FFDD00 + shine that starts/ends off-button).
- **OBS process polling** (`obs.ts`): polling for the OBS process is "waiting" (Disconnected), only a real connect attempt is `Searching`; a failed connect goes back to polling after 5 s. `isObsRunning()` matches the executable name exactly. The saved connection state is reset to Disconnected at startup.
- **Version in the corner** (`navbar/ElectronVersionButton.svelte`): two short lines ("Beta" over "100", "Version" over "2.1.0"), or what a click does now (Update, Install; Settings has the same button in the row "Version") with its icon and a dot above (still = it waits for you, pulsing = Froggi works); the full version is in the tooltip.
- **Updates:** `electron/update/updateFeed.ts` `configureUpdateFeed` runs before every check (startup window + `AutoUpdater`): if the newest release has no update file for this OS yet (CI uploads OS by OS), the feed is pinned to the newest release that has it (`releaseToOffer`, `test/unit/updateFeed.test.ts`). On Linux the updater only works from the AppImage: started any other way no event comes, so the startup window goes on by itself (`isUpdaterActive`).
- **Packaging:** `build.config.json` excludes `build_electron/test/**` (compiled tests + sample replays).

`better-sqlite3` is **13.x** (Node-API, bundled prebuilds): one binary works under Node (jest) and Electron — no per-ABI rebuild or postinstall needed. npm 10's `npm ci` still runs its binding.gyp (ignores `gypfile:false`), so CI installs the root with `npm ci --ignore-scripts` and `build.config.json` sets `npmRebuild: false` (all native deps ship Node-API prebuilds; `register-scheme` is unused under Electron).
