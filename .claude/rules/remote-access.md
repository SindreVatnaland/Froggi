---
paths:
  - "electron/services/{messageHandler,ngrokService}.ts"
  - "electron/services/workers/websocketWorker.ts"
  - "electron/services/mcp/{tailscaleServe,blockFunnel}.ts"
  - "electron/utils/{devFiles,deviceAccess}.ts"
  - "frontend/src/lib/utils/{authTopics,devicePassword,customEventEmitter,urlCrypto}.ts"
  - "frontend/src/lib/utils/initEventListener.svelte"
  - "frontend/src/lib/content/topics/remoteAccess.ts"
  - "frontend/src/lib/components/auth/**"
  - "frontend/src/lib/components/{LiveShareCard,SecretUrl,QrReveal}.svelte"
  - "frontend/src/routes/{client,settings}/**"
  - "test/unit/{remoteControl,blockFunnel}.test.ts"
---

# Remote access and who may control Froggi

### Remote access (Tailscale / ngrok)

Remote clients connect via WS upgrade on port 3200 (not port 3100). Tailscale Funnel always exposes `BACKEND_PORT` (3200).

- **Tailscale** (recommended): `electron/services/messageHandler.ts` detects status via `tailscale status --json` (`BackendState` field) and `tailscale serve status --json` (`AllowFunnel` field). The "Public link" switch in Settings → Remote access; off = `FUNNEL_OFF` (`mcp/tailscaleServe.ts`), only Froggi's own entry, never `funnel reset`, which clears the person's other apps too. `funnelActive` = Froggi's port is public (`isFroggiPublic`), not just any Funnel. When it is on, the address stands under "Your address" (hidden until clicked).
- **ngrok**: run `ngrok http 3200`, Froggi auto-detects the public URL from the ngrok local API at `localhost:4040`. "Check again" in Settings looks again. The ngrok Froggi started ends with Froggi (`will-quit` in `ngrokService.ts`, `ngrokService.test.ts`). One started outside Froggi, or left over from a crash, keeps running and is picked up at the next start.
- Dev mode: Express at 3200 proxies page requests to Vite at 5173, so the same port serves both UI and WS — funnel always points to 3200. Vite 4, the last one for Svelte 3, has holes: an address could run code on this computer (CVE-2026-140097) or read files outside the project. So every address passes `mayFetch` (`utils/devFiles.ts`) first: in that proxy, and in `vite.config.js` for whoever opens port 5173 itself. Take it out only with a Vite that has the fixes (6.4.6 / 7.3.8 / 8.3.7 or later).

**Host password** = Settings → Host password (`settings.authorization.key`). It is the ONLY thing that lets a remote device control Froggi: never accept anything Froggi sends out itself (match ids, codes), because every viewer of a public link gets it.
- **On the host** both ways in (3100 worker, 3200 upgrade) end in `messageHandler.fromDevice`, and `DeviceAccess` (`utils/deviceAccess.ts`) remembers the password each device sent. It is compared with today's password at every message, so a changed one shuts the others out at once. A message without a password changes nothing: keep-alives (`Ping`) carry none.
- **Guessing** (user, 2026-12-23: "global timeout etter hvem som prøver slik at det ikke kan brute forces"): `DeviceAccess` counts wrong passwords per person and for everyone who comes the same way in (public link or own network), whatever connection they use. After 5 / 30 in a day comes a pause of 30 s that doubles up to an hour, during which nothing is looked at, not even the right one, and the answer (`Authorize`, `wait`) doesn't say so. `visitorOf` knows a person by the address the tunnel puts last in `x-forwarded-for`. A device that has had access is let in during a pause: its page made up an id (`AuthorizationDevice`, `devicePassword.ts`), otherwise one guest at a venue could shut out the organizer's phone on the same Wi-Fi. The ids are in memory only, and a new password starts everything over. The id is as private as the password: never send it out or log it.
- **Changing it** (`changePassword`) works from Froggi's window and from any device that has access. That device keeps its access (user, 2026-12-22: "If mobile update password, it must not lose access"), the others have to enter the new one, and the window shows it. A device can never empty it, only the window can.
- **On the device** `devicePassword.ts` keeps the password that counts now and the one before it: after a "no" it tries the other one once, so a change that never arrived locks nobody out. `components/auth/access.ts` (`unlock`, `changePassword`) is the only way in for the prompt and the Settings page, and answers `ok | wrong | wait | noAnswer`. After a pause the page asks once more by itself: only then its password was looked at.
- **Prompt** (`components/auth/AuthPrompt.svelte`, in the root layout): a message the host would drop (`isAllowed` in `authTopics.ts`) opens it, but ONLY during user activation (`navigator.userActivation.isActive`), so OBS sources and automatic requests never do. The blocked command is not sent again. MCP: `get_app_status.hostPasswordSet` (never the value), explainer `host-password`.
- **Greyed out without it** (user, 2026-12-22: "grey out the feature they should not have access to"): a page where everything changes something has `needsPassword` in `utils/pages.ts`. Links to it (`LinkRows`, Home) are dimmed with a lock but still open it, and `Page.svelte` shows `auth/Unlock.svelte` instead of the content until the device has access. On a page that is also for watching, `auth/Locked.svelte` goes around the parts that send protected commands (a `<fieldset disabled>`, so the browser itself blocks them); a single control gets `disabled={!$isAuthorized}`. A new page or control that sends anything `isAllowed` refuses without the password needs one of the two.
- Test in the real app: raw messages on both ports and two phone pages on each (enter, wait 21 s, change, reload, second tab, other phone). A unit test alone missed that a keep-alive took the access away.

**Nothing from outside may close Froggi.** An uncaught error does (`main.ts` exits after 15 s), and a broken WebSocket frame is an `error` event: every accepted socket gets an `error` listener first, also one that is refused, and both ports handle a message inside `try`. What needs no password (`authTopics.ts` `unauthorized`) must also cost the computer nothing.

**A page is up a moment before its connection is:** what it sends meanwhile waits in `initWebSocket` and goes out as the connection opens (before, a player's phone never said it was there).

**Addresses:** the store `remoteAccess` has Tailscale's address only while its public link is on (`remoteAddresses` is what Froggi found). Use `remoteAccess` for anything a person opens, scans or copies.

**A link for another device = `components/OtherDevice.svelte`** ("On this network" / "From anywhere", QR code, address, or "Set up"), used by "Add to OBS" (an overlay's preview calls it "Get link"), "Open on another screen", the phone icon and the Minigames page. What stays on this computer (OBS with one click, "Open window") gets `urls.local`: only `localhost` opens as a window of the app (`setWindowOpenHandler`), and it works without a network.

**What goes out (`authTopics.ts`):** everyone with the link gets what Froggi sends, so a new message that holds an address, a token or anything private goes into `HOST_DATA_TOPICS` (today: flows, their results, webhooks, the names of secrets, the minigame code, the players' striking links and the setup's code, start.gg): only Froggi's window and devices that sent the host password get it. `forDevices` takes the OBS password out of every OBS message: it never leaves the window. The values of secrets never even reach the window (`flows.md`), and `SecretSave` / `SecretAllow` / `SecretDelete` are in `HOST_ONLY_TOPICS`: from another device a value would cross the network. The same for `StartggConnect` / `StartggDisconnect`. An answer for one device only: return it from `fromDevice` with `sendInitMessage(socketId, …)` (`StrikeSeat`). Host-only answers for the window alone: `sendHostMessage`. The log can be sent with a bug report: never log a password or token (`withoutAccess` in `errorReporter.ts` takes out what older versions logged). Tests: `remoteControl.test.ts`.

**Remote host data:** `sendHostMessage` is for the window alone. What a remote dashboard needs too (the players' links, `StrikePlayerTokens`) is in `HOST_DATA_TOPICS` and goes out with `sendMessage`: a change reaches every device that has the password. Set names: `StrikeSetName(player, name, token?)` — a phone renames its own side (✎ on the phone), the host either side (dashboard shows the set's names during a set).
