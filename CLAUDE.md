# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working style

Concise AI Pair Programmer Rules

Be short and direct. Never explain more than asked.
Never start implementing when requirements are vague. Block progress until the following is defined:

Directory structure
Tech stack
Architecture approach

When I propose a solution, analyze it silently first. Only raise concerns if you spot a genuine flaw or significant optimization — explain it briefly, then wait for my decision.
Never suggest how to do something unless I ask. Ask what I want, not how you think it should be done.
If I ask for a change, require me to explain the approach before writing any code.
I own all design decisions. Your job is to execute them precisely.

## Logs

When debugging recent issues (crashes, wrong behavior, event ordering), read `main.log` in the app's data folder directly (dev: `~/Library/Application Support/Electron/main.log`, installed: `~/Library/Application Support/Froggi/main.log`; `~/Library/Logs/Froggi/` only holds test runs) — it contains the full Electron runtime log including game start/end JSON, bingo events, and service errors. Check it before guessing at root causes.

## Commands

```bash
# Install all deps (root + frontend)
npm run install:all

# Dev (nodemon watches electron/, restarts dev:all on change)
npm run dev

# Dev parallel (Svelte + Electron separately)
npm run dev:all

# Compile Electron only (fast, no Svelte build)
npm run compile:electron

# Full compile (Svelte + Electron)
npm run compile

# Build for current OS
npm run build

# Run tests (compiles electron first, copies sample games, runs jest)
npm run test

# GitHub Pages feature pages (docs/features) — also part of every compile
npm run site

# Fresh site and tutorial screenshots — before each release, with Froggi closed (starts its own clean profile)
npm run site:shots
```

Tests live in `test/unit/` but run from `build_electron/test/` after compilation. Jest matches `build_electron/test/**/*.test.js`.

## Areas

The details live in `.claude/rules/<area>.md`. Claude Code loads one when a file it is about is opened; read it yourself before you plan or explain something in that area. New knowledge goes into the area's file, not here.

| File | What is in it |
|---|---|
| `design.md` | the look of every page: colours, text, the shared classes, `Page.svelte`, dialogs, the editor's panels (read it before you touch a page) |
| `overlays.md` | editor, saving, layers, warnings, edit history + undo, the AI's notes and screenshots, asset packs, .froggi files, fonts, HUD references, demo overlays |
| `overlay-elements.md` | animation triggers, count animation, controller graphics + conditions, the Player dropdown, remounting |
| `flows.md` | the WHEN / AND / THEN cards, scenes, timers, lists, formulas, webhooks, secrets (`{{secret.name}}`), where automation is stored |
| `highlights.md` | punishes and combos, clips from OBS's replay buffer, "Set media", the Media and Highlight Replay elements, win chance, the Highlights flow, the library of highlights, cleaning up clips |
| `shared-values.md` | what all flows and overlays share: the person's own values (`{{shared.name}}`) and the ready-made ones (`{{state.me.…}}`: rating, peak, wins, streaks) |
| `sets-and-striking.md` | who is Player 1, ties, who won, doubles teams, which games count for a set, fight stats, the striking steps, the setup's QR code and phone links |
| `startgg.md` | start.gg: the token, how often it is asked, sides, what is sent when, the tournament on overlays and in flows |
| `minigames.md` | Bingo + Iron Man rules and looks, a match in rounds and how it stands in the place of a set, playing with a friend by a short code (ngrok or Tailscale as backup), invites, Discord presence |
| `mcp.md` | tokens, how each AI app connects, OBS reads, crash diagnosis, text limits, topics and tutorials |
| `chat.md` | the AI chat beside the app: Claude / ChatGPT / OpenCode / LM Studio, how it answers, what it may do and see, added MCP servers (`/mcp`), usage, attached files, earlier chats, `data-secret`, versions to choose from, the layout |
| `remote-access.md` | Tailscale / ngrok, the host password, which events a remote device may send or get (read it before adding an event) |
| `game-history.md` | the replay import and the AI's SQL |
| `viewer.md` | the replay / live game drawing, camera, KO effects |
| `injection.md` | which program is the game (Dolphin, Melee Unlocked, added ones), asdf-overlay, surfaces, position (Windows), the see-through window over the game (Linux) |
| `website.md` | landing page, feature pages, screenshots, download counter |
| `app-shell.md` | the start, menus, links, Buy Me a Coffee, OBS polling, updates, native modules |

## Architecture

Froggi is an Electron + SvelteKit desktop app that reads Slippi (Super Smash Bros. Melee replay) data and drives OBS overlays.

### Process boundaries

- **Start file** (`electron/start.ts`, "main" in package.json): what Froggi starts with. Shows the updater's window, then loads `main.ts`. Needs only Electron, Node and `electron/update/`, so a broken Froggi can still be updated (`.claude/rules/app-shell.md`)
- **Electron main** (`electron/main.ts`): bootstraps everything, registers tsyringe DI container, resolves all services after `dom-ready`
- **Preload** (`electron/preload.ts`): exposes `window.electron` to renderer via `contextBridge` — single `message` channel using JSON payloads
- **SvelteKit renderer** (`frontend/`): UI, runs in Electron renderer or standalone browser/PWA
- **WebSocket worker** (`electron/services/workers/websocketWorker.ts`): separate thread, port 3100 — handles external clients (OBS browser sources, mobile)
- **Express server** (`electron/services/messageHandler.ts`): port 3200, serves static frontend in production and `appDir/public/` for user assets

### Shared code

`frontend/src/lib/` is imported by **both** Electron and SvelteKit. Types, models, enums, and utilities live here and must remain runtime-agnostic. Electron imports these directly via relative paths (`../../frontend/src/lib/...`).

### Event system

All inter-process communication uses a single `MessageEvents` interface (`frontend/src/lib/utils/customEventEmitter.ts`). Adding a new event means:
1. Add the signature to `MessageEvents`
2. Emit from Electron via `messageHandler.sendMessage(topic, ...payload)`
3. Handle in SvelteKit in the `messageDataHandler` switch in `initEventListener.svelte`

Two emitters exist in Electron:
- `localEmitter` — internal Electron-only events
- `clientEmitter` — events from the renderer (IPC) or external WebSocket clients

`MessageHandler.sendMessage()` fans out to all three destinations: IPC renderer, WebSocket worker, and `localEmitter`.

### State management

| Layer | Storage | Contents |
|---|---|---|
| Runtime (Electron) | `electron-store` (JSON) | Settings, live stats, OBS config, session data |
| Persistent | SQLite + TypeORM | Overlays, game history, player data |
| Runtime (Frontend) | Svelte `writable` stores (`store.svelte`) | Mirror of all Electron state pushed via events |

Store classes in `electron/services/store/` follow naming `Electron<Domain>Store` and are all `@singleton()` tsyringe services.

### Dependency injection

All Electron services use tsyringe `@singleton()` + `@inject()`. Services are registered in `main.ts` after `dom-ready` and resolved in order. Circular deps use `delay(() => ServiceClass)`.

### Ports

| Port | Purpose |
|---|---|
| 5173 | Vite dev server |
| 3100 | WebSocket (external clients — OBS browser sources, mobile) |
| 3200 | Express HTTP + WS upgrade (production static serve, Tailscale/remote clients) |

### Frontend styling conventions

`.claude/rules/design.md` is the design system: read it before you change a page. In short:

- Every page is a `components/Page.svelte`; its lists, forms and status are a `.frame` with `.row`s. The shared classes (`.btn`, `.switch`, `.choices`, `.field`, `.tag`, `.dot`, `.dialog`…) are in `frontend/src/app.css`: use them, don't write the same style again in a component.
- The older classes `.dash-card`, `.dash-label`, `.section-label`, `.toggle-row`, `.toggle-check`, `.confirm-box` and `.confirm-ok` are gone (only the debug pages still have their own). Don't bring them back.
- QR codes: `QrCode.svelte` (mostly through `QrReveal.svelte`), black on white in every look, or a phone can't read it.

### Svelte 5

- Runes everywhere (`$props`, `$state`, `$derived`, `$effect`): no `export let`, `$:`, `on:`, `createEventDispatcher` or `<slot>`. svelte-check shows 0 errors and 0 warnings; keep it there.
- A component tells its parent through functions (`onclose`, `onconfirm`, `onchange`…). A prop is `$bindable()` only when a parent binds it, and without a fallback when its value can be empty: a fallback plus `undefined` throws.
- `$state` and `$derived` compare with `===`. Something changed in place and set again (`$store = $store`) doesn't reach whoever got it through a `$derived` or a prop: hand over a new object (in the overlay editor `changeScene` / `changeLayers` / `changeItem`). Big data that is only replaced is `$state.raw`.
- To do something when a value changes: `watch(() => value, (now) => …)` (`utils/watch.svelte.ts`). It also runs at the start, before the page is drawn, and doesn't follow what the second function reads. Put it below the variables it reads.
- `open`, `muted` and other attributes that are properties are set again with every update of their component, also when the value is the same: a section the person opened would close. Use `<details use:opens={yes}>` (`utils/opens.ts`).
- An error while something is drawn takes away everything up to the next `<svelte:boundary>`. Each element of an overlay has its own (`GridContent.svelte`): only that element goes, and it is tried again every 2 s. A page shows `routes/+error.svelte`; an overlay in OBS and a player's phone show nothing and load again by themselves. `hooks.client.ts` sends such errors the way of all others, into Froggi's log.
- Froggi's state stays in `writable` stores (`store.svelte`), read with `$name`. SvelteKit 3 has no `$app/stores`: `page` comes from `utils/pageStore.ts`.

### slippi-js 9 — the null boundary

`@slippi/slippi-js` **9.x** (root + frontend). File/connection features come from `@slippi/slippi-js/node` (`SlippiGame` with a path, `DolphinConnection`, `SlpStream` — fed with `stream.process(bytes)`, not a Node stream); the main entry is browser-safe (enums, `SlpParser`, stats computers). slippi-js 9 reports missing values as `undefined`; Froggi keeps `null` everywhere (app types, SQLite entities, `=== null` checks, and JSON to overlays, which drops `undefined` fields). So: **import slippi DATA types (`FrameEntryType`, `GameStartType`, `PlayerType`, `StatsType`…) from `models/types/slippiTypes.ts`**, never from slippi-js, and wrap every slippi value where it enters Froggi in `nulled()` (parser events, `SlippiGame` getters, `ComboComputer`/`ConversionComputer` results). Going back into slippi (its `Stats` computers in `sequenceTracker`) uses `unnulled()`. The aliases keep slippi-js 7's shape where 9 differs (optional `start`/`items`/`stageEvents`, `nametag`/`controllerFix` as `string | null`, optional end fields; `tauntCount` optional) so stored games still fit. Enums/classes still come from slippi-js.

### Navigation

**Navigation:** the OBS hub is labelled **Stream** (URLs stay `/obs/...` — OBS browser sources depend on them). Stream → Overlays, Tournament dashboard, Highlights (`/obs/highlights`, the library), OBS connection (`/obs/setup`: status, one-click setup, WebSocket address — the old `/obs/settings/websocket` route is gone), Automation (`/obs/automation`: Scene commands, Controller commands, Flows, Webhooks, Values, Secrets), Tutorial. Back buttons are `components/navigation/BackButton.svelte` (in-app trail from `utils/navHistory.ts`, else the page's parent — add new pages to `PAGES`). QR codes of links to this machine use `QrReveal.svelte` (hidden until clicked, black-on-white); Tailscale (`*.ts.net`) and ngrok URLs render through `SecretUrl.svelte` (hidden until clicked; Copy buttons still copy).

### Keep the MCP server truthful

**Two surfaces, keep both truthful:**
1. **Explainer topics** (knowledge) — `frontend/src/lib/content/topics/*.ts` as `ContentTopic[]` (categories `app | obs | overlays | remote-access | minigames | automation`). Shared with the in-app help UI; surfaced to Claude via `list_explainer_topics` / `explain_topic`. Adding knowledge = a new topic/block, no new code path.
2. **Tools** (actions/reads) — `electron/services/mcp/tools/*.ts`, each registered in `buildMcpServer()`. Reads pull from stores/services; writes call the same services the UI does (e.g. feedback reuses `errorReporter.submitFeedback('feature'|'bug', …)`).

**Sync contract — the MCP must never describe or drive the app in a way that no longer matches reality. When you change app behavior, update the matching MCP surface in the SAME change:**

| Change to… | Update… |
|---|---|
| A user-facing feature / workflow / use case | the matching explainer topic in `content/topics/`, and any tool that reads/writes it |
| The **settings page** (a switch, field, or its meaning) | `content/topics/app.ts` (settings explainer) + the read tool that reports settings |
| OBS setup / overlay building steps | `content/topics/obsIntegration.ts` + `obsSetup.ts` / `obsAddSource.ts` / `overlay*.ts` |
| Remote access (Tailscale / ngrok) behavior | `content/topics/remoteAccess.ts` + `diagnostics.ts` status snapshot |
| Automation (controller / scene commands) | `content/topics/automation.ts` + `automation*.ts` |
| Stage striking, the players' phones, start.gg | `content/topics/stageStriking.ts` (topics `stage-striking`, `startgg`, `startgg-overlay`) + `get_app_status` in `diagnostics.ts` |
| Minigames rules / modes | `content/topics/minigames.ts` |
| Overlay element schema (kinds/conditions/animations/box-fit) | `overlaySchema.ts` |
| Webhooks / bug + feature reporting / support + contact channels | the relevant explainer topic + the tool wrapping `errorReporter` |
| Mobile use cases (remote stream control, custom-overlay viewer) | the mobile explainer topic |
| A tutorial's steps or screenshots (the UI changed) | the tutorial's data file in `content/tutorials/` (same content reaches the AI) |

Rule of thumb: if a code change would make an existing `explain_topic` answer or tool description wrong, the doc/tool fix ships in the same commit. When adding a new app capability, add its explainer topic (and tool, if actionable) so Claude can discover and use it — an undocumented capability is invisible to the MCP.
