---
paths:
  - "electron/services/startggService.ts"
  - "frontend/src/lib/utils/{startgg,strikeSides,tournament}.ts"
  - "frontend/src/lib/models/types/startgg.ts"
  - "frontend/src/lib/components/dashboard/StartggCard.svelte"
  - "frontend/src/lib/components/dashboard/Modals/StartggConnectModal.svelte"
  - "frontend/src/routes/set/station/**"
  - "frontend/src/lib/components/obs/overlays/elementRender/Tournament.svelte"
  - "frontend/src/lib/components/obs/overlays/selector/**/Startgg*.svelte"
  - "demo-overlays/Tournament.json"
  - "scripts/gen-tournament-demo.py"
  - "test/unit/{startgg,tournament}.test.ts"
---

# start.gg on the Tournament dashboard

**What it does** (user, 2026-12-22): connect an account, choose a tournament and a station or stream, start the next set with one click (in Froggi or on the host's phone), and the rest happens by itself. Decided with it: one setup per Froggi; every game goes out as it ends; the set's winner only after the host's click, because that moves the bracket on; one QR code per setup instead of messages (start.gg's API can't write to players). It stays optional: without an account nothing asks start.gg and nothing is missing.

**The pieces:** `startggService.ts` (Electron, the only place that talks to start.gg), `utils/startgg.ts` (its answers → `StartggSet`, Froggi's games → its `gameData`, both checked field by field), `StartggState` (store `startgg`, a `HOST_DATA_TOPICS` message), `TournamentInfo` (store `tournament`, what overlays and flows may know: public, `utils/tournament.ts`), `StartggCard.svelte` (the box), `StartggConnectModal.svelte` (the token), `/set/station` (the players' page).

**The token** is a password for the account: encrypted with `safeStorage` (`startgg.key`), never in the state, the log, the MCP server or on a phone. `StartggConnect` / `StartggDisconnect` are `HOST_ONLY_TOPICS`. A computer that can't encrypt keeps it until Froggi closes.

**Asking:** start.gg allows 80 requests a minute and 1,000 objects in one answer. One request at a time (`now`), every 10 s for the next sets, and only while a dashboard on screen says so (`StartggLook`, every 30 s; one of the `PASSIVE_TOPICS`, or each would send everything again), every 30 s for the set that is played, every 2 minutes for the account, stations and streams (`readAt`), every 10 minutes for the Slippi codes, every minute for the standings (up to 3 hours after the dashboard was closed), 1 s after a new game, a minute's break after "rate limit". What is only good to have (codes, standings, earlier sets) goes through `besides`: its errors are not shown. `busy` + `timer`: a look that comes in meanwhile never starts another round (the card once answered every news with a new look: 89,999 requests in a minute in the test).

**A set** (`link` = the set, how many games were sent, done or not):
- `start` → `ResetSet` (always new phone links), then `StartSet` with names, round, best of (start.gg can leave it open: the card asks after the click); `keepUp` then marks it as started. Froggi doesn't wait for the answer.
- **What the host clicks goes out until start.gg has it.** A `Later` error (no answer, 5xx, rate limit) is tried again with the next look ("Froggi keeps trying."), a `Problem` is shown and ends it. Only connecting and choosing a tournament have to be clicked again ("Try again."). Any other `StartSet`, `ResetSet` or a set that is closed ends the link (`unlink`).
- **The result** is taken down at the click (`takeDown` → `results`, `link.sending`), because the host may start the next set at once; `deliver` sends it, however long that takes, also after a restart. A game changed meanwhile takes it down again; a set that goes on takes it back.
- `keepUp` asks what start.gg has: ended there = done here; a result taken back there = the set goes on (asked every 30 s while somebody looks, `doneAt`).
- **Sides:** a set's names follow start.gg (entrant 1 = link 1), Froggi's sides follow the ports. `sidesSwapped` maps between them (`entrantOf`), `sidesSure` says that it is proven: Slippi's names online, the characters picked on the phones offline (`sidesFit`), or the host's answer to "Who won game N?" (`StrikePeople(swapped)`, said absolutely: two devices or a double click change nothing twice). Said before the first game it is `'offline'`: at one setup it holds unless the picks say otherwise, online the first game drops it (Slippi gives the ports), and the names or the question decide. The set keeps its entrants in the order it started with, whatever order start.gg answers in (`current`). Games go out when `winnersKnown(state)`: the sides are sure, or the host said every winner by name (`byName`). The card asks about the first game nobody named. A winner the host named at End match goes out without the games.
- `unsent()` compares the whole list with what was sent (`sentGames`; null = nobody knows, after a restart or a second start), so a changed or deleted game goes out again. `gameData` is always the complete list: it replaces start.gg's.
- `deliver` asks start.gg first: a set that is done there is never overwritten, other players in it = nothing is sent. A pool that begins gives its sets new ids: `findAgain` looks for the same two in the same round.

**The list:** a station shows started, called, then waiting sets; the whole tournament called, waiting, then started ones; a stream its queue, Melee only. 55 sets fit into one answer (`SETS`; `more` says that there are others). `<select>` in Svelte only follows `value` when that changes: the card sets both lists in `afterUpdate`.

**Who plays (online events):** people can link their Slippi code on start.gg (`connectedAccounts`, typed by hand: compare with `plainCode`). `playedBy` finds the open set of the two who play on this computer: both found = "Playing now", one of them, or only by the tag = "Playing now?", and that set is on top of the list. It never starts by itself. `tagOf(connectCode)` also gives a running set its sides and the names on stream.

**On overlays and in flows (`TournamentInfo`):** the tournament, its top 32, and Froggi's set when it is one of its sets: seeds, sets won against each other, earlier sets, upset, the lower seed leads. Every name and number is an element of its own (`5400`-`5442`; `payload.row` = which line of a list), and "upset" is a condition ("Shown when" → start.gg) and a flow value (`state.startgg`), not an element (user, 2026-12-22). No "Upset" in a demo overlay and not as an example in a text (user, 2026-12-23). start.gg's terms want its name where its data is shown: the demo has a small "start.gg" on every such scene, keep it. Nothing from start.gg = the element is empty. `upsetFactor` is the usual one. A finished event's standings are asked for once more (`finalOf`). Demo "Tournament (start.gg)" is made by `scripts/gen-tournament-demo.py`.

**Checked against the docs and other tools, not yet against a real tournament:** games without a winner keep the set open; an empty list deletes the games; entrant 1 = the first slot; what a helper's account may do; doubles with two characters per team; how a linked Slippi code is written; the standings while an event runs. Try these with a test tournament first (sources: `~/.claude/plans/froggi-startgg.md`).

**Tests** never reach start.gg: `startgg.test.ts` has a stand-in for `global.fetch`. The numbers of characters and stages come from replay-manager-for-slippi (MIT).
