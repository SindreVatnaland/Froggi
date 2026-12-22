---
paths:
  - "frontend/src/lib/utils/viewer/**"
  - "frontend/src/lib/components/viewer/**"
  - "frontend/src/lib/components/obs/overlays/element/inGame/InGameLiveCamera.svelte"
  - "frontend/src/lib/components/obs/overlays/elementRender/HighlightReplay.svelte"
  - "frontend/src/routes/{live,replays}/**"
  - "frontend/src/routes/obs/debug/ko/**"
  - "frontend/site-viewer/**"
  - "test/unit/koEffects.test.ts"
---

# Live viewer and KO effects

**KO effects (live viewer, `utils/viewer/koEffects.ts`, `test/unit/koEffects.test.ts`, preview page `/obs/debug/ko`):** `GameStateRender` detects a player ENTERING a dead action state (`detectKos`; not when first seen dead): 0–3 (down/left/right/top explosion) → Melee-style blast — a beam of the player's colour + white core + flash + sparks, at the player's last position (previous frame, kept inside the stage `blastZones`), aimed by the state back into the stage, world-sized; 4–5 (star KO) → the player (a still DamageFlyN pose) flies from where they were KO'd toward the stage's middle (≤ 30° from straight down) to a point in the top 30 % of the off-stage zone above its middle (`starEnd`), spinning like a wheel, slowing down and shrinking from 60 % to 10 % (three turns at one speed, around the drawn body's own bounding-box centre — `.star-spin` transform-box) over `STAR_FRAMES` (131 — Melee takes the stock / ends the game exactly 131 frames after a star KO starts; `starFlight`), then a star twinkles where they ended, on the frame the stock count drops (fallback: STAR_FRAMES, or the last frame there is — a highlight replay holds that frame until the twinkle is done) and they stay hidden until they respawn; 6–10 (flying into the screen) → nothing (user decision). Respawn platform drawn under players in Rebirth / RebirthWait (12 / 13). Live camera: follows living players (+ a star-KO flight) with a damped spring (`CAMERA_SPRING/DAMPING`: a fast move can swing ~10 % past its target and settle back), and frames a 73:60 view (the game's) that never leaves the off-stage zone (`getOffStageZone`, the radar's inner border); wider / taller boxes show more around it (`meet`). The blast zone + off-stage outlines are drawn (StageRender) — they only show in a box wider / taller than 73:60. Fountain of Dreams side platforms: replay windows carry both heights on every frame (`storeHighlights.replayFrames`). A player completely off screen (not KO'd) shows in a magnifying-glass bubble glued to the screen edge with a pointer toward them. Held charge shots (Samus, Mewtwo's Shadow Ball, state 0) are drawn in front of the owner (`ViewerItem` HELD_CHARGE — the game reports them at head height); camera = damped spring that never leaves the off-stage zone. Highlight Replay shows `LiveHud` (players, percent, stocks, timer, last-5-seconds countdown; no score/names) and switches instantly (no default fade). CSS keyframes on inner groups with `transform-box: fill-box` (SVG transform origins default to the view box).
