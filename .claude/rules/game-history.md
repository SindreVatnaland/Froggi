---
paths:
  - "electron/services/history/**"
  - "electron/services/workers/historyWorker.ts"
  - "electron/services/mcp/tools/gameHistory.ts"
  - "frontend/src/lib/components/settings/GameHistorySettings.svelte"
  - "frontend/src/lib/models/types/history.ts"
  - "test/unit/historyDb.test.ts"
---

# Game history (history.sqlite)

**Game history (`electron/services/history/`, `workers/historyWorker.ts`, MCP `tools/gameHistory.ts`, `test/unit/historyDb.test.ts`):** every replay in the Slippi replay folder → `history.sqlite` (appDir, SEPARATE from database.sqlite so the AI's SQL can never see webhook/OAuth secrets; better-sqlite3 directly, no TypeORM). Tables `games` / `players` (one column per stat; `GAME_COLUMNS` / `PLAYER_COLUMNS` in historyRows.ts are both the DDL and the AI's column docs — bump `HISTORY_SCHEMA_VERSION` when they change → rebuilt from replays) + `files` (path + mtime bookkeeping) + views `my_games` (singles, me vs opp: `my_*` / `opp_*`) and `game_players` (`is_me`). "Me" = ONLY the signed-in connect code (user decision; `meta.me_code`, follows `settings.currentPlayer.connectCode`). Winners/ties via gamePredicates (teams ties: `isTeamsTie`). The full import is USER-triggered (user decision: Settings "Import replays" / MCP import_replays): worker `count` (lists the folder → `pending`, at startup + on status requests ≤ 1/min), `import` (newest first, one file per tick, progress bar), `cancel` (imported stays; next import picks up the rest via the `files` table); pauses while `GameState` is Running/Paused; skips files modified < 60 s ago. Each finished game is imported 3 s after `PostGameStats` (`history.importOnGameEnd`, default on). Doubles: slippi-js computes stats only for 2 players — `teamsStats.enableTeamsStats` (history worker only) patches its permutation helper so stocks/actions/inputs run per player; damage/KOs come from `fightStatsFromFrames`; conversion columns (`singlesOnly`) are NULL in teams. AI queries: read-only connection, one statement, `stmt.reader && stmt.readonly`, ATTACH/DETACH refused, row cap, 15 s timeout → worker restarted. Settings → Game history (`GameHistorySettings.svelte`): "Add each game when it ends", "Import replays" / "Stop" / "Resume import", progress bar (`HistoryStatus`). MCP: `get_game_history_schema`, `query_game_history` (read), `import_replays` (write). Explainer `game-history`.
