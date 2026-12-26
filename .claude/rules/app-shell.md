---
paths:
  - "electron/{main,preload}.ts"
  - "electron/update/**"
  - "electron/services/{autoUpdater,obs}.ts"
  - "electron/utils/obsProcess.ts"
  - "electron/services/sqlite/{dataSource,initiSqlite}.ts"
  - "frontend/src/lib/components/{bmc,navbar}/**"
  - "frontend/src/lib/components/PullToRefresh.svelte"
  - "frontend/src/lib/utils/{lastPage,pull}.ts"
  - "build.config.json"
  - "package.json"
  - ".github/workflows/deploy*.yml"
  - "test/unit/{phone,updateFeed}.test.ts"
---

# App shell, updates, packaging

### App shell notes

- **Right-click menu** (`electron-context-menu` in `main.ts`): the "Dev" (DevTools) entry and Inspect Element only in development (`dev = !app.isPackaged`).
- **Menus:** `navbar/Navbar.svelte` at the sides, on a tablet or a narrow window a round Home button; a phone has `navbar/PhoneBar.svelte` (design.md). `routes/+layout.svelte` decides.
- **External links:** `main.ts` `web-contents-created` → `setWindowOpenHandler`: localhost/file URLs (the `/live` pop-out) open in the app, any other http(s) URL (incl. from iframes such as the Buy Me a Coffee embed) goes to `shell.openExternal`.
- **Buy Me a Coffee:** one global modal (`components/bmc/BuyMeACoffeeModal.svelte`, store `bmcOpen`, mounted in the root layout) opened by the cup in the left navbar (`navbar/BuyMeACoffee.svelte`) and the tile on Home. In Froggi's own look (user, 2026-12-25: "Lag en fin løsning som passer designet vårt"): paper and ink, only the coffee in the cup is their yellow (`#fd0`). `bmc/Cup.svelte` draws the official cup in `currentColor`; the class `.bmc` (`app.css`) lets the button fill up with coffee and the cup steam under the pointer or the focus; `.bmc-full` = already full (the dialog's main button). No endless shine: it kept the window drawing all day. The Cookie font (`static/fonts/Cookie-Regular.woff2`) only in the dialog. The website has its own `docs/bmc-cup.svg`.
- **Pull down to refresh** (`components/PullToRefresh.svelte`, mounted in the root layout; where a finger may pull: `pullable` in `utils/pull.ts`): only where the browser has none, so there are never two. Safari and Chrome have it on every page whose document scrolls, Chrome's installed app too; the app on an iPhone's home screen has none (`navigator.standalone`), and neither have the players' pages (`body { overflow: hidden }`), whatever the browser. The sign decides after 10 px: an iPhone forgets a tap whose move was prevented, and its page may bounce with the finger by then, so a move that can't be prevented counts too. It asks for `/` before it loads the page anew: without Froggi the page stays instead of an error page without a button, and the sign's own component says so (`Toast.svelte` draws nothing on the players' pages). What a finger holds can be gone before it lets go (the other player acted): then only that element hears the end. Not on a flow or in the overlay editor, where cards that aren't saved would be gone.
- **The app on a home screen goes on where it was** (`utils/lastPage.ts`, `localStorage`): the phone ends it in the background and starts it at the manifest's `start_url`. `keepPage` writes the page down as it opens and as the app goes out of sight, `lastPage` gives it back within 3 hours, above Home, so "back" leads there. A page that can be deleted (`*` in `PAGES`) becomes its list, a player's page the setup's names page, where the player sits down by themselves. Only on a real start: "/" with another page of the app as `document.referrer` was loaded from there (Home tapped after an update of Froggi); `/` itself as the referrer is a start that had to load twice. A window without menus (`nonav`) isn't kept. The way back inside the app (`navHistory.ts`) lies in `sessionStorage`, so it survives a pull to refresh. `forgetPage` for a page that leads nowhere any more (an old code). A new page in `PAGES` comes along by itself. Browsers keep a tab's address themselves.
- **OBS process polling** (`obs.ts`): polling for the OBS process is "waiting" (Disconnected), only a real connect attempt is `Searching`; a failed connect goes back to polling after 5 s. `isObsRunning()` matches the executable name exactly. The saved connection state is reset to Disconnected at startup.
- **Version in the corner** (`navbar/ElectronVersionButton.svelte`): two short lines ("Beta" over "100", "Version" over "2.1.0"), or what a click does now (Update, Install; Settings has the same button in the row "Version") with its icon and a dot above (still = it waits for you, pulsing = Froggi works); the full version is in the tooltip.
- **Updates:** `electron/update/updateFeed.ts` `configureUpdateFeed` runs before every check (startup window + `AutoUpdater`): if the newest release has no update file for this OS yet (CI uploads OS by OS), the feed is pinned to the newest release that has it (`releaseToOffer`, `test/unit/updateFeed.test.ts`). On Linux the updater only works from the AppImage: started any other way no event comes, so the startup window goes on by itself (`isUpdaterActive`).
- **Packaging:** `build.config.json` excludes `build_electron/test/**` (compiled tests + sample replays).

`better-sqlite3` is **13.x** (Node-API, bundled prebuilds): one binary works under Node (jest) and Electron — no per-ABI rebuild or postinstall needed. npm 10's `npm ci` still runs its binding.gyp (ignores `gypfile:false`), so CI installs the root with `npm ci --ignore-scripts` and `build.config.json` sets `npmRebuild: false` (all native deps ship Node-API prebuilds; `register-scheme` is unused under Electron).
