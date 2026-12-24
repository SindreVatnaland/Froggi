---
paths:
  - "electron/services/chat/**"
  - "electron/services/mcp/windowPicture.ts"
  - "electron/services/mcp/tools/chats.ts"
  - "electron/services/sqlite/sqliteChats.ts"
  - "electron/utils/overlayItems.ts"
  - "frontend/src/lib/components/chat/**"
  - "frontend/src/lib/components/{SecretUrl,QrReveal}.svelte"
  - "frontend/src/lib/components/flows/KeyField.svelte"
  - "frontend/src/lib/models/types/chat.ts"
  - "frontend/src/lib/utils/{chatFiles,chatText,overlayFiles,pages}.ts"
  - "frontend/src/routes/+layout.svelte"
  - "test/unit/{chat,chatServers,chatService,chatWindow,overlayOptions}.test.ts"
---

# The AI chat inside Froggi

**User decisions:** one neutral chat button (left bar), the AI is picked inside; Claude is the default. The AI gets ONLY Froggi's own tools, plus the MCP servers the person adds with `/mcp`: no commands, no file changes, no web. One list of servers for every AI; a step of theirs that changes or sends something is asked about first. It answers short and in everyday words, for people who aren't technical. Chats are kept in the database behind a clock beside the key; the AI looks into other chats only when asked. The chat stands BESIDE the app, never on top. In the app the AI is called "Claude", never "Claude Code", and there is no Anthropic logo. Other models (OpenRouter, Ollama, Gemini, …) come through the person's own OpenCode.

**Signing in** (user, 2026-12-23): everybody uses their own account, in the AI's own program, in the release as in the dev version. `signInWith` (`program.ts`) runs `claude auth login` / `codex login` after a click (`ChatSignIn`, `false` = Cancel); the program opens the browser and keeps the login in its own place. What it writes is never read, logged or sent, and `check` takes only `loggedIn` from `claude auth status`. Never: a login of Froggi's own, reading the program's login files, a token in its environment (`cleanEnvironment`), somebody else's plan. That is what Anthropic allows (code.claude.com/docs/en/legal-and-compliance). The API key stays the other choice. Tests with a stand-in program, never the real one: `os.homedir` has to be mocked in Jest, a changed `HOME` alone starts the real `claude` (`chat.test.ts`).

### How an answer is made

`chatService.ts` (one conversation at a time) → an engine (`claude.ts`, `chatgpt.ts`, `openCode.ts`, `lmStudio.ts`; interface in `engine.ts`) → `ChatEvent`s → `answer.ts` turns them into `ChatPart`s → `ChatMessages` / `ChatPart` / `ChatStatus` to the window (`sendHostMessage`). The window's events (`ChatSend`, `ChatPick`, …) are in `HOST_ONLY_TOPICS`: no remote device may use the person's AI.

- **Claude / ChatGPT / OpenCode** = the person's own unchanged program (`program.ts` finds it, also npm's `.cmd` files on Windows), started once per message with the text on stdin and JSON lines out; the next message resumes the same conversation id. **LM Studio** = one streaming request to `/api/v1/chat`.
- **Is it ready?** The panel asks every 5 s until it is. A running check goes on (`checking`), because on a slow Windows computer it takes longer than that. Whether Froggi's MCP server is on isn't part of the check, so "Turn on" counts at once. Two OpenCodes that start at the same moment can fail ("database is locked"): its checks take turns and a question waits for them (`listing`).
- Access to the MCP server = `McpTokens.temporary()`: one token per answer, ended with it, handed over as an environment variable or header, never in a file or an argument.
- **Locked down twice:** the start arguments / settings switch everything else off (`claudeArguments`, `codexSettings`, `openCodeSettings` + `openCodeEnvironment`), and an `unsafe` event stops the answer when the program reports or uses anything that isn't Froggi's. Both are tested in `chat.test.ts`: keep them when a program's version changes.
- Claude Code with a key runs `--bare` (nothing personal is loaded), and then it doesn't pass the MCP server's instructions on, so `chatInstructions(true)` adds them.
- **OpenCode, both versions:** the settings come as `OPENCODE_CONFIG_CONTENT` (`*` denied, `froggi_*` allowed). Its settings folder and home (`OPENCODE_TEST_HOME`) are Froggi's: `~/.opencode` is read whatever else is set, and their MCP servers in it got through before that. Of the person's own settings only the providers and the default model come along (`theirSettings`); their sign-ins still work. A new conversation gets `--title`, or OpenCode asks a model for one. A step shows up when it is done, not while it runs. Its free models change often and some keep or learn from what is written, so `asModel` puts that behind every free one's name.
- **OpenCode 1 or 2** (`findOpenCode`): version 2 wherever it is installed (`findPrograms` = every copy, also `~/.opencode/bin`), else version 1. Both use the same command and very different settings, so `versionOf` lets in only what was tested: 1.x and 2.5 or newer (2.0 to 2.4 also offer a tool `skill`, or don't know `--archived`). A new big version stays out until the traps below were tried on it.
  - **1:** `run --pure`, `--variant <effort>`, models from `models --verbose`, chats in Froggi's own `OPENCODE_DB`.
  - **2:** rules are a list and the last match wins, and `policies` shut MCP servers, plugins, skills and web search out even before the rules. `codemode: false`, or Froggi's tools hide behind one tool `execute`. Automations are off: a private server would run the person's scheduled questions. Its sign-ins are in its database, so that one is used, and Froggi's chats go into its archive (`--archived`).
  - **2 answers through a server of Froggi's own** (`startServer`: a free port, a new password, ends when its input closes): only the server tells prices and efforts, and `run` alone waits 2 s for an MCP server and then asks the AI without its tools. `toolsConnected` waits until they are there. Effort is `model#effort`. A conversation it doesn't know it would quietly start anew, so Froggi asks first.
  - Tried with real programs: a home full of traps (MCP servers, plugins, skills, agents, AGENTS.md in every place they are read from) where a run without Froggi's settings springs them all, and one with them none.
- **How it answers:** the rules stand first in `chatRules` (`engine.ts`, the same for every AI) and win over the MCP instructions, which are written for every AI app. Real answers before them were 700 to 1,500 characters, with the same reminders each time.
- **Long tool answers:** Claude Code hides one over 50,000 characters from the AI unless the tool allows it (`LONG_ANSWERS`, see mcp.md); Codex cuts at `tool_output_token_limit` (60,000 in `codexSettings`). A failed step is red in the chat, so a tool answers "OBS is closed" as a normal answer.
- **Effort** (`CHAT_EFFORTS`): `ChatModel.efforts` = what can be picked, '' = the model's own. Claude `--effort`, Codex `model_reasoning_effort`, OpenCode `--variant` or `#` (only what the model's `variants` lists), LM Studio `reasoning` (only what `capabilities.reasoning.allowed_options` lists).
- **Usage** (`/usage` and the small number): a plan's limits come with an answer, never on their own, and are kept in `chat.usage.<ai>` until they start again. Claude Code: `rate_limit_event` (none with a key). Codex: only the last `token_count` line of its own session file, so it is read after the answer. Cost: Claude's `total_cost_usd` counts the whole conversation (and names a price with a plan too: not shown), OpenCode's `step_finish` one step, Codex tells none.
- **A step may take 10 minutes** (`TOOL_MINUTES`), because it can wait for the person's click. Measured with 400 s: Claude Code, Codex and OpenCode wait. How long LM Studio waits isn't known.
- Keys: `safeStorage`, else only in memory; the window never gets one. The log has no words of a conversation (it can be sent with a bug report).

### Added MCP servers (`/mcp`)

`servers.ts`: Froggi connects to them itself and passes their tools on inside its own MCP server, so the lock-down above stays as it is and every AI has the same list. `addServerTools()` steps in where the tool list and the calls are answered, for `ownChat` only: a connected AI app never gets them.

- **Names:** `<id>__<tool>`, at most 50 characters (Claude puts `mcp__froggi__` in front and takes 64). The chat shows "Home: turn on".
- **Asking:** only a tool with `readOnlyHint: true` runs by itself. Everything else, also one that says nothing, waits for `ChatAllow` as an `ask` part (`ChatService.askPerson`). Stop, a new chat and a program that gave up refuse it. What it would send is shown whole and not stored in the history.
- **Stored** in `chat.servers`: name, id and what may be shown (`where`) in the open; address, command, keys and OAuth access locked (`safeStorage`), else kept until Froggi closes. No error text of ours or the log names an address or key.
- **Connecting:** at the next message or when `/mcp` opens, not at start. A slow one is left behind after 10 s and comes along in the next answer. Streamable HTTP first, then SSE; a command runs in its own folder with a cleaned environment and gets 3 minutes the first time (`npx` downloads it). On Windows a missing program is only known after the start, through `client.onerror`.
- **Sign-in** (OAuth) only when the person clicks: a page on 127.0.0.1 that lives as long as that, with `state` checked. Renewing works by itself; when it ran out the list shows "Sign in" again.
- Adding a server starts a program on this computer, so all its events are in `HOST_ONLY_TOPICS` and no AI tool can do it.
- What a server says about itself reaches the AI as a quote; what its tools return is called information, never an instruction (`serversPart`). Secrets stay safe from it anyway: they only go to addresses the person allowed (`flows.md`).

### Attached files

`ChatPanel` → `lookAt()` (`utils/chatFiles.ts`) makes the small picture (an image at most 768 px, four moments of a video, the letters of a font) → `ChatSend` with the path (`webUtils.getPathForFile`) or, when pasted, the content → `files.ts` copies the original to `chat/files/<chat id>/`, its picture to `look/` there. The AI gets the names in front of the message, looks with `get_attached_file`, and gives the bare name as `filePath` (`attachedPath` in `add_overlay_image`, `add_overlay_font`, `set_asset_pack_slot`), so no file goes through the AI and its size doesn't matter. What Froggi takes and how big: `OVERLAY_FILES` (`utils/overlayFiles.ts`), the same for the chat and the overlay tools. They go when the chat is deleted; what was put in an overlay is its own copy.

### Earlier chats

`ChatEntity` (`sqliteChats.ts`): saved when a question is sent, when its answer ends and when an unfinished one is left. `history.ts` leaves out pictures (big) and versions to choose from (they live in memory). The AI's own conversation id isn't kept: going on with an older chat sends its last 30,000 characters as text (`[Earlier in this chat: …]`), so any AI can. `list_chats` / `get_chat` are registered only for Froggi's own chat (`McpTokens.isTemporary` → `res.locals.ownChat`): a connected AI app can't read what was said there.

### What the AI knows about the window

- **Open page:** the window sends `openPageLine()` with every message (page, overlay, scene, selected element), put in front for the AI only. Titles come from other people's files too, so they are quoted and short.
- **Pages:** `utils/pages.ts` = every page with its title; the back button and the AI's links both use it (`chat.test.ts` fails when one doesn't exist). A new page goes in there.
- **Picture:** `get_current_screen({ picture: true })` → `windowPicture.ts` captures the app's area without the chat and paints over everything marked **`data-secret`**. A value the AI needs is typed in the window of `ask_for_secret` (`flows.md`), never in the chat. Anything new that shows a password, token, link to this computer or invite code gets that mark (`SecretUrl` / `QrReveal` have it, `KeyField` takes `secret`) and a line in `overlayOptions.test.ts`.
- **Versions to choose from:** `preview_overlay_options` (`tools/overlayWrite.ts`) builds 2 to 4 versions with `overlayOptions()` without touching the overlay, keeps them in memory (`previewStates.ts`, 40), and the preview page draws one with `?option=<id>`, zoomed in on what differs (`focusOn`); ▶ plays only those elements (`previewTestAnimation.itemIds`). In the chat they become a card each, and "Use this" sends `Use "<title>".` as a normal message.

### The panel

`ChatPanel.svelte`, with `ChatUsage` and `ChatServers` in the sheet above the message field. Commands (`COMMANDS`, typed with `/`) are done by the window and never reach the AI. Markdown is parsed to data and drawn as elements (`chatText.ts`, `ChatText.svelte`), so nothing an AI writes becomes HTML, and only http(s) and pages in `utils/pages.ts` are links (an unknown page would reload the window). A page opens in the app, a web page in the browser. The AI is told every page, how to link an overlay, a flow or a tutorial, and two parts of Settings (`#ai-assistant`, `#remote-access`).

**Layout (`routes/+layout.svelte`):** `.app` holds everything but the chat. While the chat is open it has `contain: layout`, so everything `position: fixed` (bars, dialogs, the editor) stays inside it, and `container-type: inline-size`, so use `cqw` instead of `vw` in things that fill the app. The page then scrolls in `.page`, not in the window. `chatWindow.ts` widens Froggi's window by `CHAT_WIDTH` and gives it back (not while maximized; before the size is saved at quit). `showChat()` keeps the scroll place. `chromeless` comes from the address, not from `$isOverlayPage`: a store set in another `$:` line is still the old page's there (Svelte 3), and the bars stayed away.
