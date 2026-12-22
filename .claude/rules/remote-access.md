---
paths:
  - "electron/services/{messageHandler,ngrokService}.ts"
  - "electron/services/workers/websocketWorker.ts"
  - "electron/services/mcp/{tailscaleServe,blockFunnel}.ts"
  - "electron/utils/devFiles.ts"
  - "frontend/src/lib/utils/{authTopics,websocketAuthentication,customEventEmitter,urlCrypto}.ts"
  - "frontend/src/lib/utils/initEventListener.svelte"
  - "frontend/src/lib/content/topics/remoteAccess.ts"
  - "frontend/src/lib/components/auth/**"
  - "frontend/src/lib/components/{NgrokShareRow,LiveShareCard,SecretUrl,QrReveal}.svelte"
  - "frontend/src/routes/{client,settings}/**"
  - "test/unit/{remoteControl,blockFunnel}.test.ts"
---

# Remote access and who may control Froggi

### Remote access (Tailscale / ngrok)

Remote clients connect via WS upgrade on port 3200 (not port 3100). Tailscale Funnel always exposes `BACKEND_PORT` (3200).

- **Tailscale** (recommended): `electron/services/messageHandler.ts` detects status via `tailscale status --json` (`BackendState` field) and `tailscale serve status --json` (`AllowFunnel` field). Toggle in Settings → Remote Access; off = `FUNNEL_OFF` (`mcp/tailscaleServe.ts`), only Froggi's own entry, never `funnel reset`, which clears the person's other apps too. `funnelActive` = Froggi's port is public (`isFroggiPublic`), not just any Funnel. After enabling funnel, the URL appears in "Detected tunnel".
- **ngrok**: run `ngrok http 3200`, Froggi auto-detects the public URL from the ngrok local API at `localhost:4040`. Hit ↻ in Settings to refresh. The ngrok Froggi started ends with Froggi (`will-quit` in `ngrokService.ts`, `ngrokService.test.ts`). One started outside Froggi, or left over from a crash, keeps running and is picked up at the next start.
- Dev mode: Express at 3200 proxies page requests to Vite at 5173, so the same port serves both UI and WS — funnel always points to 3200. Vite gives out files by path (`/@fs/…`) and had holes there (4.5.9 gave out ANY file on the computer: keep it up to date), so `mayFetch` (`utils/devFiles.ts`) lets only files of the project through.

**Host password prompt (`components/auth/AuthPrompt.svelte`, mounted in the root layout):** the host password = Settings → Authorization (`settings.authorization.key`). It is the ONLY thing that lets a remote device control Froggi (`messageHandler.isKeyAuthorized`, `sendAuthenticatedMessage`): never accept anything Froggi sends out itself (match ids, codes), because every viewer of a public link gets it. A remote client's outgoing message the host would drop (`!isAuthorized` and not `isAllowedUnauthenticated` — `utils/authTopics.ts`, browser-safe, re-exported by websocketAuthentication.ts) opens the prompt, but ONLY during user activation (`navigator.userActivation.isActive`) so OBS sources / automatic requests never prompt. Submit stores the key (localStorage + `authorizationKey`), sends `Ping`, and waits for the next `Authorize` reply (`authorizeReplyAt`) → Connected / Wrong password / no answer (5 s). The blocked command is not re-sent. MCP: `get_app_status.hostPasswordSet` (never the value), explainer `host-password`.

**What goes out (`authTopics.ts`):** everyone with the link gets what Froggi sends, so a new message that holds an address, a token or anything private goes into `HOST_DATA_TOPICS` (today: flows, their results, webhooks, the names of secrets): only Froggi's window and devices that sent the host password get it. `messageHandler.hostKeys` remembers the password each device sent and checks it again at every message, so a changed one shuts them out at once (keep-alives come without a password and change nothing). `forDevices` takes the OBS password out of every OBS message: it never leaves the window. The values of secrets never even reach the window (`flows.md`), and `SecretSave` / `SecretAllow` / `SecretDelete` are in `HOST_ONLY_TOPICS`: from another device a value would cross the network. Host-only answers for the window alone: `sendHostMessage`. The log can be sent with a bug report: never log a password or token (`withoutAccess` in `errorReporter.ts` takes out what older versions logged). Tests: `remoteControl.test.ts`.

**Remote host data:** `sendHostMessage` is IPC-only; host data an AUTHORIZED remote client (host password) asks for is answered to that socket alone by `messageHandler.replyToHost` (today: `StrikePlayerTokensRequest` → the remote dashboard's phone links). Set names: `StrikeSetName(player, name, token?)` — a phone renames its own side (✎ on the phone), the host either side (dashboard shows the set's names during a set).
