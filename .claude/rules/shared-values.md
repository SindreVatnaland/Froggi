---
paths:
  - "electron/services/sharedValues.ts"
  - "electron/services/mcp/tools/values.ts"
  - "frontend/src/lib/utils/sharedValues.ts"
  - "frontend/src/lib/components/obs/overlays/elementRender/Custom.svelte"
  - "frontend/src/routes/obs/values/**"
  - "test/unit/sharedValues.test.ts"
---

# Values shared by all flows and overlays (Stream → Automation → Values)

**Two kinds, two keys.** The person's own are `{{shared.<name>}}`; the ones Froggi keeps are state keys, `{{state.me.*}}` (`FlowMe` in `flowState.ts`, names in `flowLabels.ts`, group `READY_MADE`), so labels, checks, "Insert a value" and live texts come by themselves. On the pages they are "My values" and "My stats". A new one of those = a field in `FlowMe` + `NOBODY`, its row in `flowLabels.ts`, and who fills it (`know()` in `electron/services/sharedValues.ts`).

- **The name is the key:** "Season wins" is `shared.Season_wins` (`sharedKey` / `sharedName`), letters of every language, up to 60. Upper or lower case is the same value (`nameOf`, `resolveIndexKey`). No renaming: delete and add.
- **`SharedValuesService`** holds everything in memory and writes electron-store's `sharedValues` (`own`, and `peaks` by connect code) once it rests for a second, at the latest after ten, and when Froggi closes. It sends `SharedValues` (all of them) on every change and in `initData`. At most 200, a text up to 1,000 characters.
- **Everybody with the link gets them**, because an overlay in OBS has no password (`public-link`, `docs/privacy.html`). So never a password: `looksSecret` shows the hint on the page, and `set_value` refuses. A flow's web request with the default body leaves the person's own values out; they go only where somebody wrote them.
- `SharedValueSet` / `SharedValueDelete` are in no list in `authTopics.ts`: another device needs the host password for them. The page works on a phone (from the Dashboard).

## Flows
- Calculate and Set text save one: `key: "shared.<name>"`, on the card the switch "Share with all flows". No card of its own. The switch gives the value its new key, also in the card's own formula; other cards that use it say "Unknown value", as after a new name. Clear values and an empty Set text empty it, the name stays. "Test" saves nothing.
- **Nothing gets lost between two flows:** `flowService` takes the newest values right before every card (`sharedNow`), and reading, counting and saving happen in one go without waiting. Keep an `await` out of that path.
- One that isn't there is empty: 0 in a formula, no text elsewhere, no error in a formula and no warning in the flow.

## Texts on an overlay
- The Text element (`CustomString`) is filled in `Custom.svelte` with `fillTemplate(text, sharedTokens($sharedValues), '')`: an unknown or empty one shows nothing, and what is left in braces ("{{No such name}}", a secret) goes too (`withoutBraces`). In the editor the names stand in for a text that would be empty. Only these values work there; for others, "Set text" with "Keep it up to date".
- The overlay page loads `flowEngine.ts` for it, so nothing in there may be newer than OBS 30's browser (Chromium 103) or look behind in a regular expression.

- A condition of an element ("Shown when", "My values") asks for one too: `utils/valueConditions.ts`, in `overlay-elements.md`.

## My stats
- **Rating and rank** come with `CurrentPlayer`: the new rank before the old, never a made-up one (`isMock`, the editor's "Run replay"), and only after a ranked set this season (`ratingOf`: Slippi says 1100 for everybody before), the rank from the fifth on. They stay while the history doesn't know yet who is signed in, and are unknown for another account until Slippi answers.
- **Peak:** seen for the first time the best season Slippi remembers (`ratingOrdinal` of seasons with five sets or more), then every new high that came with a rank. Over all seasons. Froggi's own forecast right after a set (`isPredicted`, `statsDisplay.ts`) is shown but not kept. `state.me.peakRating` is the only one a person can set: never under the rating of now; emptied it is what Froggi knows.
- **Wins, losses and streaks** are SQL on `my_games` (`MY_NUMBERS`): singles, no ties, no warm-ups, the day of this computer. Counted again when the number of games, the player or the day changes, not while an import runs. **A game counts the moment it ends** (`played()`, by the same rules), because flows hear "Game ends" seconds before its replay is read; the history's numbers then take over. So the service has to be resolved before `WebhookService` (`main.ts`). Without "Add each game when it ends" today's numbers and the streak would be wrong, so they are unknown.
- Not known is `null`. Where people read it stands why (`notYet` in `flowLabels.ts`: "No games today"); it is empty in a text.
