<div align="center">

<img src="frontend/static/icon.png" width="96" alt="" />

# Froggi

**Stream and tournament tool for Super Smash Bros. Melee**

Live overlays, stage striking on phones, automation and minigames, straight from Slippi.

**[Website](https://sindrevatnaland.github.io/Froggi/)** &nbsp;&nbsp;&nbsp; **[Download](https://github.com/SindreVatnaland/Froggi/releases/latest)** &nbsp;&nbsp;&nbsp; **[Try the 2.0 beta](https://github.com/SindreVatnaland/Froggi/releases)** &nbsp;&nbsp;&nbsp; **[Discord](https://discord.gg/rX7aQmbrEa)**

<a href="https://sindrevatnaland.github.io/Froggi/"><img src="docs/image/site/hero.jpg" width="820" alt="A Melee game on stream with a Froggi overlay: characters, names and score beside the game, stocks and percent on it" /></a>

<a href="https://buymeacoffee.com/sindrevatnw"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" height="48" alt="Buy me a coffee" /></a>

Made in spare time. A coffee keeps it going.

</div>

## What it does

- **[Live overlays](https://sindrevatnaland.github.io/Froggi/features/live-overlays.html)**: percent, stocks, rank, win chance and more. Build your own or start from a demo.
- **[On any screen](https://sindrevatnaland.github.io/Froggi/features/any-screen.html)**: your phone, a TV or a big screen at the venue. If it has a browser, it shows your overlay.
- **[On the game window](https://sindrevatnaland.github.io/Froggi/features/game-window.html)**: overlays right on the Dolphin game window, on Windows and Linux.
- **[Flows](https://sindrevatnaland.github.io/Froggi/features/flows.html)**: when something happens in your game, Froggi does the rest. OBS, clips, recordings, Discord.
- **[Stage striking on phones](https://sindrevatnaland.github.io/Froggi/features/stage-striking.html)**: picks, strikes, bans and DSR, live on stream.
- **[Remote tournament control](https://sindrevatnaland.github.io/Froggi/features/remote-control.html)**: run your stream from anywhere: on your phone at the venue, or from the comfort of home.
- **[Highlights](https://sindrevatnaland.github.io/Froggi/features/highlights.html)**: the best moments of each game, set and day, as video or redrawn from the replay.
- **[Share your live game](https://sindrevatnaland.github.io/Froggi/features/share-live-game.html)**: send a friend a link and they watch your game live in their browser.
- **[Build with AI](https://sindrevatnaland.github.io/Froggi/features/ai-chat.html)**: ask Claude or ChatGPT right beside the app, or connect the AI app you already use.
- **[Minigames](https://sindrevatnaland.github.io/Froggi/features/minigames.html)**: Bingo and Iron Man, solo or online with a friend.

## See it in action

Every picture leads to its film, made with the 2.0 beta. The rest is on **[the website](https://sindrevatnaland.github.io/Froggi/)**.

<p align="center">
<a href="https://sindrevatnaland.github.io/Froggi/features/live-overlays.html"><img src="docs/film/live-overlays.jpg" width="270" alt="Make your own HUD" /></a>
<a href="https://sindrevatnaland.github.io/Froggi/features/game-window.html"><img src="docs/film/game-window.jpg" width="270" alt="Overlays inside your game" /></a>
<a href="https://sindrevatnaland.github.io/Froggi/features/flows.html"><img src="docs/film/flows.jpg" width="270" alt="Your stream runs itself" /></a>
<a href="https://sindrevatnaland.github.io/Froggi/features/remote-control.html"><img src="docs/film/remote-control.jpg" width="270" alt="Pick the next match" /></a>
<a href="https://sindrevatnaland.github.io/Froggi/features/ai-chat.html"><img src="docs/film/ai-chat.jpg" width="270" alt="Ask Claude for a hand" /></a>
<a href="https://sindrevatnaland.github.io/Froggi/features/minigames.html"><img src="docs/film/minigames.jpg" width="270" alt="Bingo on your stream" /></a>
</p>

## Download

**[Froggi](https://github.com/SindreVatnaland/Froggi/releases/latest)** for Windows, macOS and Linux.

[![Downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FSindreVatnaland%2FFroggi%2Fstats%2Fdownloads.json)](https://github.com/SindreVatnaland/Froggi/releases)

## Build with AI

Ask an AI to build an overlay, set up a flow or look at your games. Use the one you like: ChatGPT, Claude, any model through OpenCode or LM Studio, or your own AI app through the local MCP server. Froggi shows you how to connect it.

Are you an AI? Everything Froggi's own assistant knows is in [`frontend/src/lib/content`](frontend/src/lib/content).

## Questions and ideas

Talk to us and other players on [Discord](https://discord.gg/rX7aQmbrEa), also if you want to help build Froggi.

## For developers

With [Node](https://nodejs.org/en) installed:

```bash
npm run install:all
npm run dev
```

`npm run dev` starts Froggi and follows your changes. `npm run build` makes an installer for your own system.

- **Electron** (`electron/`) is the source of truth. It reads the game from Slippi, talks to OBS, and keeps settings in Electron Store and overlays, players and past games in SQLite.
- **Svelte** (`frontend/`) is everything you see: the app, the overlays in OBS and the pages on a phone.
- **One event system** connects them, with IPC inside the app and WebSockets to every other device. Froggi serves its own pages, so a phone or a TV only needs a browser.

## Credits

The drawn games are a port of [SlippiLab](https://github.com/frankborden/slippilab) by Frank Borden ([MIT license](frontend/static/licenses/slippilab.txt)).

<sub>Not affiliated with Nintendo or Project Slippi.</sub>
