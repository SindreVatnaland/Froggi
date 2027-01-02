---
paths:
  - "frontend/src/**/*.svelte"
  - "frontend/src/app.css"
  - "frontend/src/lib/styles/**"
  - "frontend/src/lib/utils/pages.ts"
  - "test/unit/design.test.ts"
---
# Design system

One look for every page (user decision, 2026-12-22): paper, ink and thin lines. `test/unit/design.test.ts` fails on what breaks the rules it can see. Before a big visual change: show the user example pictures and ask.

## Colours (tokens in `frontend/src/app.css`, light + dark)

| Token | For |
|---|---|
| `--primary-color` | paper: every background |
| `--secondary-color` | ink: text, frames, the main button |
| `--accent-color` | mine: your Bingo tiles, your Iron Man characters, the selected element in the editor. Nothing else |
| `--muted-color` | notes, counts, what is not active |
| `--line-color` | thin lines, control borders, "theirs" |
| `--tint-color` | hover, the area around the editor's canvas |
| `--success-color` `--warning-color` `--danger-color` | dots only, words stay ink (an error message may be `--danger-color`) |
| `--success-ink` on `--success-tint` (warning, danger alike) | a state as a tag (`.tag-ok` `.tag-warning` `.tag-danger`), a finished setup step |

Never a hand-written colour, `opacity` as a text colour, a shadow or a gradient. Exceptions: brand marks (Discord, the yellow in Buy Me a Coffee's cup), flow card kinds, the game drawing, overlay elements (their colours belong to the overlay). No `color-mix()` or `:has()` in anything that shows on stream: OBS 30 is Chromium 103.

## Words

The app explains itself (user, 2026-12-22: "i want it to be intuitive and not have a lot of text to explain functionality and features … if someone needs to learn anything, ask the LLM").

- Say it with the control: a name that needs no explanation, an example as placeholder, the unit beside the field, a preview of the result, only the fields this choice uses.
- No text that explains how something works, what it is good for or where to find something else. That lives in the topics and tutorials (`lib/content/`), and the chat reads them and sees the open page. Before you take a text away, check that a topic has it.
- A `.note` is for one of these, in one line of at most 14 words: a warning before something that is lost, public or costs money; a state ("Waiting for Player 2"); what is missing and what to do now; a value.
- `title` is for buttons with only an icon. Never hide a paragraph in it.
- Something bigger to learn or to set up: a small button with `ChatIcon` that asks the AI, `askChat('Put the Bingo board inside my game')` (`chat/ChatPanel.svelte`; it fills the message field, the person sends it). Only in Froggi's window (`$isElectron`).
- What this computer can't do stays visible with a `.tag` that says why ("Windows only").
- What this device may not do without the host password is dimmed with a lock (`remote-access.md`).

## Text

- Title 1.375rem / 700, body .875rem, controls and notes .8125rem, tags .75rem (the smallest). One big number per page at most (the set's score).
- A button says what it does in whole words: "Correct result", "DQ a player", "Search all values". No "…" after it (user, 2026-12-30: "WE should be able to see the text inserted"): it reads as cut off. Only something that is going on has one ("Sending…").
- Sentence case everywhere: titles, buttons, scene names. No capitals-only labels, no letter-spacing, no middle dots between facts, no em or en dashes, no "→" after a link or between words, also on a flow's card ("Set Froggi scene to In game"). The D-pad's buttons keep theirs: "D↓" is their name.
- Names: `utils/pages.ts` for pages, `SCENE_NAMES` in `utils/flowProblems.ts` for scenes, `utils/optionLabel.ts` for conditions and triggers. Buttons say what happens ("Save", "Connect OBS"), the same word through the whole flow.
- Lines stay under about 62 characters (`max-width: 62ch`).

## Page

`components/Page.svelte` is the frame of every page: way back, title with the page's buttons on the right, the content. `lead` = one line under the title, only for a warning or a state. 45rem, `wide` (70rem) for galleries and dashboards, `fill` for a page that is exactly as tall as the window (the overlay editor). No page transitions.

- `.heading` = a section's name, outside the frame. `.note` = quiet text.
- `.frame` with `.row`s = every list, form and status. A row: icon or dot, `<span class="grow"><b>Name</b></span>` (a `.note` under the name only for a state or a value), then its control on the right. `a.row`, `button.row`, `label.row` react to the pointer. A frame never stands inside a frame. `.row.wrap` when a long value (an address) stands beside buttons: on a phone the buttons go below.
- `navigation/LinkRows.svelte` = a hub page's list. `.gallery` = pictures to choose from.
- Empty: one row that says what to do, not "No data".

## Controls

- `.btn`; `.btn-main` for the one thing to do here (one per view, and the answers in a waiting row); `.btn-icon` (with `aria-label` + `title`); `.btn-quiet` for small actions in a row.
- `.row-waits` = this row stands still until the person does something: pale yellow, an orange line at its left, its answer filled (`.btn-main`; two equal answers, "Fox won game 1. Who played Fox?", are both filled). Only that: a row that informs, a setup nobody has begun, a dialog (it already stands in front) and something wrong (red) stay plain. Of a list only the next step. No dot and no `.tag-warning` in it, the row says it (a plain `.tag` may); nothing in it blinks or moves. **At most two on a screen, the most urgent:** `utils/waitingRow.ts` counts: `const waits = waitingRow()`, `$: waits.set(0…3)` (3 = somebody waits, 2 = something isn't sent or doesn't work until then, 1 = it can wait), `class:row-waits={$waits}`. Players' phones have one ("your turn") and don't count.
- On / off = `<input type="checkbox" class="switch">`. One of a few = `.choices` + `.choice[aria-pressed]`. One of many = `<select class="field">`.
- `.field` for text, numbers, lists. On a touch screen its text is 16 px: an iPhone zooms the page in for anything smaller, and out again only by hand. The label stands above as `.note`, or left in a `.prop` row (editor panels).
- `.slider` = an amount on a line (`<input type="range">`) with its value as a `.note` beside it: opacity, blur, volume.
- What folds out is a `<details>`: a whole row gets `ChevronDown` on its right, a line of text gets `class="fold"` with `ChevronRight` in front. The arrow turns by itself.
- `.value` = a value inside a text (flows, webhooks): its name as a small label, with a lock for a secret (a background picture, `--lock-icon` per colour scheme: a button shows no `::before`), underlined in red when nothing makes it. Only `keyHtml` makes them (`flows.md`).
- `.tag` = a short state or kind. With a colour only when it means good (`.tag-ok`: set, up to date, playing now), waits for you (`.tag-warning`: called; in a yellow row the tag is plain) or wrong (`.tag-danger`); "Windows only", "singles" and the like stay plain. Not a tag and a dot for the same thing. `.dot` `.dot-ok` `.dot-warning` `.dot-danger` = status, always with words beside it.
- Icons: lucide-svelte, 16 px in buttons, 18 to 20 px in rows, stroke 1.5 to 2.
- For a finger (`max-width: 640px` or `pointer: coarse`) what is tapped in a hurry is 2.75rem (44 px): the favourite scenes, a game's "Edit" and "Delete" (`EditSetModal`: on a computer they stand in the row, for a finger on a line of their own).
- Corners .25rem on controls, .375rem on frames. Focus is visible (ink outline), disabled is 45 %.
- Tailwind's reset is in `@layer reset` (top of `app.css`): the flow canvas has its styles in a layer too, and an unlayered reset would beat them.

## Movement

Movement answers the person (hover, focus, something opens) or shows work that ends (loading, the AI writes, a player picks a stage). **Nothing moves by itself for ever:** one 8 px dot that pulses keeps the whole window drawing, about 40 % of a processor core in all (measured 2026-12-25 in a hidden test window; without it Froggi at rest uses close to nothing). `design.test.ts` lists the exceptions. A state that can last all day (OBS is closed) has a dot that stands still.

Two things that change places ("Swap sides") slide past each other, 260 ms: `places()` and `slide` in `utils/places.svelte.ts`, without movement for who asked for none.

## Dialogs

`modal/Modal.svelte` + `<div class="dialog">` (25rem, wider through `style`): `.dialog-title`, content, `.dialog-actions` (Cancel, then the main button). A question only: `ConfirmModal.svelte`. It opens in the middle, a tall one at the top edge, and once somebody has pressed something in it its top stays where it is (`stay`), so a list can get shorter or a row can open without moving away under the finger. It goes up only as far as it must to fit, never over the edge: on a phone it can be taller than its place, which ends 8rem above the bottom. Escape closes only the window on top; a control in it that uses Escape itself (a rename field) calls `preventDefault`. Settings that change what is beside them belong in a panel, not in a dialog.

## Overlay editor (`components/obs/overlays/edit/`)

Panels on the sides (user decision), as in Figma: layers with their elements left, the canvas in the middle with the scenes as tabs, settings right: the selected element's, or the scene's when nothing is selected. Froggi's menus stay visible, nothing covers the canvas, each panel folds away (the live preview too: the canvas makes room for it until somebody moves it). In a panel: `.prop` = label left, control right (`.inset` / `.insets` = the unit inside or in front of a number); `edit/Part.svelte` = one group of settings that folds, its value in short on the right of the name. Changes are saved as they are made, no Save button.

## Phones and the stream

Everything works at 375 px.

**A phone (`$isMobile`, no tablet) has a bar at the bottom instead of the menus** (user, 2026-12-24: simple, not every feature of the computer): `navbar/PhoneBar.svelte`, at most five places with a sign and one word. Those, and the pages reached from Home or the Dashboard, are the ones with `phone` in `utils/pages.ts`; the AI is told the same list (chat.md). So a new page gets `phone` or not, and a button that leads to a page without it isn't shown on a phone. Players' pages, overlays and a shared link to the live game have no bar.

`--bar` = its height with the iPhone's home line, not set anywhere else. What fills the screen or stands at its bottom counts with it: `calc(100dvh - var(--bar, 0rem))`, `bottom: var(--bar, 0rem)`. `--home-line` and `--home-button` (the room for them where there is no bar) are 0 on a phone.

The players' striking page and `/live` use the same tokens (the live game itself is dark). `/obs/game-preview`, Bingo and Iron Man show on stream: same look, transparent outside the board.
