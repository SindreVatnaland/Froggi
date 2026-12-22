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

# Fresh site screenshots — before each release, with Froggi closed (starts its own clean profile)
npm run site:shots
```

Tests live in `test/unit/` but run from `build_electron/test/` after compilation. Jest matches `build_electron/test/**/*.test.js`.

## Areas

The details live in `.claude/rules/<area>.md`. Claude Code loads one when a file it is about is opened; read it yourself before you plan or explain something in that area. New knowledge goes into the area's file, not here.

| File | What is in it |
|---|---|
| `overlays.md` | editor, saving, layers, warnings, edit history + undo, the AI's notes and screenshots, asset packs, .froggi files, fonts, HUD references, demo overlays |
| `overlay-elements.md` | animation triggers, count animation, controller graphics + conditions, the Player dropdown, remounting |
| `flows.md` | the WHEN / AND / THEN cards, scenes, timers, lists, formulas, highlights from the replay buffer, Media elements, webhooks, secrets (`{{secret.name}}`), where automation is stored |
| `sets-and-striking.md` | ports vs player slots, ties, who won, doubles teams, set identity, fight stats, the striking steps and phone links |
| `minigames.md` | Bingo + Iron Man rules and looks, hosting with ngrok or Tailscale, join codes, invites, Discord presence |
| `mcp.md` | tokens, how each AI app connects, OBS reads, crash diagnosis, text limits, topics and tutorials |
| `chat.md` | the AI chat beside the app: Claude / ChatGPT / OpenCode / LM Studio, how it answers, what it may do and see, added MCP servers (`/mcp`), usage, attached files, earlier chats, `data-secret`, versions to choose from, the layout |
| `remote-access.md` | Tailscale / ngrok, the host password, which events a remote device may send or get (read it before adding an event) |
| `game-history.md` | the replay import and the AI's SQL |
| `viewer.md` | the replay / live game drawing, camera, KO effects |
| `injection.md` | asdf-overlay, surfaces, position (Windows) |
| `website.md` | landing page, feature pages, screenshots, download counter |
| `app-shell.md` | menus, links, Buy Me a Coffee, OBS polling, updates, native modules |

## Architecture

Froggi is an Electron + SvelteKit desktop app that reads Slippi (Super Smash Bros. Melee replay) data and drives OBS overlays.

### Process boundaries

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

Custom CSS classes are defined in `frontend/src/app.css`. Use them — do not inline equivalent Tailwind chains.

| Class | Purpose |
|---|---|
| `.btn` | Base button style (background, color, font-weight, transition). Add sizing/border on top. |
| `.background-primary-color` | Primary background (`--primary-color`) |
| `.background-secondary-color` | Secondary background |
| `.text-secondary-color` | Text in secondary color |
| `.border-secondary` | 1px border + secondary color + slight radius |
| `.border-secondary-color` | Border color only (no width/radius) |

`background-color-primary` and `color-secondary` are removed aliases — do not use them.

#### Dashboard / settings page conventions

Pages use `<main class="flex justify-center"><div class="w-full max-w-{N}">` for centered content. Max widths: `xl` for settings, `2xl` for nav/list pages, `3xl` for the dashboard.

Dashboard cards use `.dash-card border-secondary` with `.dash-label` (0.7rem, uppercase, 0.4 opacity) for section headers. Section labels in settings use `.section-label` (same style, defined per-page).

Compact toggle rows: `label.toggle-row.border-secondary` with `span.toggle-label` + `input[type=checkbox].toggle-check` (0.9rem). Used in both SceneCommands and the OBS dashboard.

Modals follow the ConfirmModal pattern: `.confirm-box.background-primary-color.border-secondary`, title paragraph, body, footer with Cancel + action button where action button uses `.confirm-ok` (inverted colors). Max-width ~400px.

Do not use `h1`/`h2` for section labels inside cards — use `.dash-label` or a small `<p>` with `font-size: 0.7rem; opacity: 0.4`.

#### Third-party components

`svelte-qrcode`: renders as JPEG via qrious. Props: `value`, `size` (string px), `color` (hex), `background` (hex). No CSS variable support — use hex values. Import with `// @ts-ignore`.

#### Page transitions

No page-level transitions (`in:fade`, `out:fade`, `in:fly`, `out:fly` on `<main>`). Step-navigation animations within a page (e.g. TutorialPages.svelte) are acceptable.

### slippi-js 9 — the null boundary

`@slippi/slippi-js` **9.x** (root + frontend). File/connection features come from `@slippi/slippi-js/node` (`SlippiGame` with a path, `DolphinConnection`, `SlpStream` — fed with `stream.process(bytes)`, not a Node stream); the main entry is browser-safe (enums, `SlpParser`, stats computers). slippi-js 9 reports missing values as `undefined`; Froggi keeps `null` everywhere (app types, SQLite entities, `=== null` checks, and JSON to overlays, which drops `undefined` fields). So: **import slippi DATA types (`FrameEntryType`, `GameStartType`, `PlayerType`, `StatsType`…) from `models/types/slippiTypes.ts`**, never from slippi-js, and wrap every slippi value where it enters Froggi in `nulled()` (parser events, `SlippiGame` getters, `ComboComputer`/`ConversionComputer` results). Going back into slippi (its `Stats` computers in `sequenceTracker`) uses `unnulled()`. The aliases keep slippi-js 7's shape where 9 differs (optional `start`/`items`/`stageEvents`, `nametag`/`controllerFix` as `string | null`, optional end fields; `tauntCount` optional) so stored games still fit. Enums/classes still come from slippi-js.

### Navigation

**Navigation:** the OBS hub is labelled **Stream** (URLs stay `/obs/...` — OBS browser sources depend on them). Stream → Overlays, Tournament Dashboard, OBS Connection (`/obs/setup`: status, one-click setup, WebSocket address — the old `/obs/settings/websocket` route is gone), Automation (`/obs/automation`: Scene/Controller Commands, Flows, Webhooks, Secrets), Tutorial. Back buttons are `components/navigation/BackButton.svelte` (in-app trail from `utils/navHistory.ts`, else the page's parent — add new pages to `PAGES`). QR codes of links to this machine use `QrReveal.svelte` (hidden until clicked, black-on-white); Tailscale (`*.ts.net`) and ngrok URLs render through `SecretUrl.svelte` (hidden until clicked; Copy buttons still copy).

### Keep the MCP server truthful

**Two surfaces, keep both truthful:**
1. **Explainer topics** (knowledge) — `frontend/src/lib/content/topics/*.ts` as `ContentTopic[]` (categories `app | obs | overlays | remote-access | minigames | automation`). Shared with the in-app help UI; surfaced to Claude via `list_explainer_topics` / `explain_topic`. Adding knowledge = a new topic/block, no new code path.
2. **Tools** (actions/reads) — `electron/services/mcp/tools/*.ts`, each registered in `buildMcpServer()`. Reads pull from stores/services; writes call the same services the UI does (e.g. feedback reuses `errorReporter.submitFeedback('feature'|'bug', …)`).

**Sync contract — the MCP must never describe or drive the app in a way that no longer matches reality. When you change app behavior, update the matching MCP surface in the SAME change:**

| Change to… | Update… |
|---|---|
| A user-facing feature / workflow / use case | the matching explainer topic in `content/topics/`, and any tool that reads/writes it |
| The **settings page** (a toggle, field, or its meaning) | `content/topics/app.ts` (settings explainer) + the read tool that reports settings |
| OBS setup / overlay building steps | `content/topics/obsIntegration.ts` + `obsSetup.ts` / `obsAddSource.ts` / `overlay*.ts` |
| Remote access (Tailscale / ngrok) behavior | `content/topics/remoteAccess.ts` + `diagnostics.ts` status snapshot |
| Automation (controller / scene commands) | `content/topics/automation.ts` + `automation*.ts` |
| Minigames rules / modes | `content/topics/minigames.ts` |
| Overlay element schema (kinds/conditions/animations/box-fit) | `overlaySchema.ts` |
| Webhooks / bug + feature reporting / support + contact channels | the relevant explainer topic + the tool wrapping `errorReporter` |
| Mobile use cases (remote stream control, custom-overlay viewer) | the mobile explainer topic |
| A tutorial's steps or screenshots (the UI changed) | the tutorial's data file in `content/tutorials/` (same content reaches the AI) |

Rule of thumb: if a code change would make an existing `explain_topic` answer or tool description wrong, the doc/tool fix ships in the same commit. When adding a new app capability, add its explainer topic (and tool, if actionable) so Claude can discover and use it — an undocumented capability is invisible to the MCP.
