"""Generates StageStriking.json: what viewers see while two players strike stages on their phones.
At the top both names with the score between them. Whoever has to act gets a yellow plate that says what they do. The characters
stand at the sides, and the middle belongs to the step: rock paper scissors, the six stages, the stage that is played, the result."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

random.seed(7)
CHARS, RPS, ORDER, STRIKE, BAN, PICK, COUNTER, PLAY, OVER = (f'Strike Phase: {name}' for name in (
    'Char Select', 'RPS', 'RPS Result', 'Striking', 'Stage Ban', 'Stage Pick', 'Character Pick (game 2+)', 'Playing', 'Complete'))
ASKED, GAME_1, DOUBLES = 'Strike: Stage Agreement Pending', 'Strike: Game 1', 'Strike: Fountain of Dreams Locked'  # only doubles plays without that stage
STAGES = [('BF', 'Battlefield', 'Battlefield'), ('FoD', 'Fountain of Dreams', 'Fountain of Dreams'), ('FD', 'Final Destination', 'Final Destination'),
          ('DL', 'Dream Land', 'Dream Land'), ('PS', 'Pokemon Stadium', 'Pokémon Stadium'), ('YS', 'Yoshis Story', "Yoshi's Story")]
BAND, SIDE, MIDDLE, LINE_H = 64, 122, 268, 16  # the names above, a character's column, what is between the columns, its first line
SHUFFLE = 1550  # the hands need this long to land: nothing may tell who won before

def no(*options):  # none of these
    return [{o: 2} for o in options]

def styled(one, **css):  # what only Froggi's own CSS fields can do
    one['data']['advancedStyling'] = True
    one['data']['css'].update(css)
    return one

def slide(w, h, dx=0, dy=0, delay=0):
    return dict(vis_in=move(380, w, h, dx=dx * 3.75, dy=dy * 3.75, delay=delay), vis_out=move(220, w, h, dx=dx * 3.75, dy=dy * 3.75, easing='cubicIn'))

SOON = dict(vis_in=after(140, anim('fade', 180)), vis_out=anim('fade', 100))
doing, on_yellow, turns, names, waiting, people, unknown, hands, results, cells = ([] for _ in range(10))
for p in (1, 2):
    left, color, plate = p == 1, (CREAM, INK)[p - 1], (INK, CREAM)[p - 1]
    at = lambda x, w: x if left else 512 - x - w
    side, inward, out = LEFT if left else RIGHT, RIGHT if left else LEFT, -1 if left else 1
    mine, other, ready, hand = f'Strike Player {p} Turn', f'Strike Player {3 - p} Turn', f'Strike Player {p} Character Selected', f'Strike Player {p} RPS Selected'
    acts = [*on(CHARS, RPS, STRIKE, BAN, PICK, COUNTER), {CHARS: 2, ready: 2}, {RPS: 2, hand: 2}, *({phase: 2, mine: 1} for phase in (STRIKE, BAN, COUNTER)),
            {PICK: 2, mine: 1, ASKED: 1}, {PICK: 2, other: 1, ASKED: 2}]
    # The name, the score, and the yellow plate with both of them once more
    for ink, where, more in ((color, names, {}), (INK, on_yellow, dict(vis=acts, **SOON))):
        where.append(said(f'StrikePlayer{p}Name', at(10, 176), 4, 176, 34, font=NAMES, color=ink, align=side, **more))
        where.append(said(f'StrikePlayer{p}Score', at(192, 60), 4, 60, 56, font=NAMES, color=ink, react_to=react(when='increase', animation=STAMP), **{**more, 'vis': more.get('vis', []) or no(OVER)}))
    turns.append(box(at(0, 256), 0, 256, BAND, YELLOW, vis=acts, **slide(256, BAND, dx=out * 256)))
    line = (at(10, 176), 37, 176, 22)
    for words, when in (('Picks a character', [*on(CHARS, COUNTER), {CHARS: 2, ready: 2}, {COUNTER: 2, mine: 1}]), ('Rock, paper or scissors?', on(RPS) + no(hand)),
                        ('Picks the stage', on(PICK) + on(mine) + no(ASKED)), ('Says yes or no', on(PICK) + on(other) + on(ASKED))):
        doing.append(text(words, *line, color=INK, bold=0.6, align=side, vis=when, **SOON))
    for phase, words, w in ((STRIKE, 'to strike', 60), (BAN, 'to ban', 46)):  # "1 to strike", on both sides in this order
        doing.append(said('StrikeBansRemaining', 10 if left else 483 - w, 38, 16, 24, font=NAMES, color=INK, align=side, vis=on(phase) + on(mine), **SOON))
        doing.append(text(words, 24 if left else 502 - w, 37, w, 22, color=INK, bold=0.6, align=side, vis=on(phase) + on(mine), **SOON))
    for words, when in (('Ready', [*on(CHARS, RPS), {CHARS: 2, ready: 1}, {RPS: 2, hand: 1}]), ('Wants a stage again', on(PICK) + on(mine) + on(ASKED))):
        waiting.append(text(words, *line, color=QUIET[plate], bold=0.6, align=side, vis=when, **SOON))
    # The character. The first ones are picked blind: nobody sees one before both are in.
    known, column = on(ready) + no(CHARS), at(0, SIDE)
    for name, y, h, when in ((f'StrikePlayer{p}Character', BAND, 288 - BAND, no(DOUBLES)), (f'StrikePlayer{p}Character', BAND, 112, on(DOUBLES)), (f'StrikePlayer{p}PartnerCharacter', BAND + 112, 112, on(DOUBLES))):
        people.append(closeup(name, p, column, y, SIDE, h, vis=known + when, **slide(SIDE, h, dx=out * SIDE)))
    people.append(box(column, BAND + 111, SIDE, 2, NIGHT, vis=known + on(DOUBLES), **SOON))
    unknown.append(text('?', at(0, SIDE), 111, SIDE, 130, bold=2, color=NIGHT if left else LINE, vis=[{ready: 2, CHARS: 1}], **SOON))
    # Rock paper scissors: the hand stays the same element from the pick to the reveal, that is what makes it shuffle
    cell = at(SIDE, MIDDLE // 2)
    spot, won = (cell + 11, 112, 112, 112), on(ORDER) + on(mine)
    hands += [text('?', *spot, bold=2, color=NIGHT if left else LINE, vis=on(RPS) + no(hand), **SOON), el(f'StrikeRpsPlayer{p}Icon', *spot, color=color, vis=on(RPS, ORDER)),
              box(cell, BAND, MIDDLE // 2, 288 - BAND, YELLOW, vis=won, vis_in=after(SHUFFLE, move(320, MIDDLE // 2, 288 - BAND, dy=-(288 - BAND) * 3.75))), el(f'StrikeRpsPlayer{p}Icon', *spot, color=INK, vis=won, vis_in=after(SHUFFLE, anim('fade', 120))),
              text('Strikes first', cell + 4, 232, 126, 22, color=INK, bold=0.6, vis=won, vis_in=after(SHUFFLE + 200)), text('or second?', cell + 4, 254, 126, 22, color=INK, bold=0.6, vis=won, vis_in=after(SHUFFLE + 200))]
    # The result. Which side won is told by the set's score.
    ahead = on(OVER) + [{f'Player {p} Score 1': 1}, {f'Player {3 - p} Score 3': 2}, {f'Player {p} Score 2': 1, f'Player {3 - p} Score 1': 2}, {f'Player {p} Score 3': 1, f'Player {3 - p} Score 2': 2}]
    results += [said(f'StrikePlayer{p}Score', cell, 96, 134, 130, font=NAMES, color=color, vis=on(OVER), vis_in=after(250, STAMP)),
                box(cell, BAND, MIDDLE // 2, 288 - BAND, YELLOW, vis=ahead, vis_in=after(700, move(320, MIDDLE // 2, 288 - BAND, dy=-(288 - BAND) * 3.75))),
                said(f'StrikePlayer{p}Score', cell, 96, 134, 130, font=NAMES, color=INK, vis=ahead, vis_in=after(700, anim('fade', 120))),
                text('Wins the set', cell + 4, 232, 126, 26, color=INK, bold=0.6, vis=ahead, vis_in=after(900))]

# ── The stages ──────────────────────────────────────────────────────────────────────────────────
# Fountain of Dreams and Pokémon Stadium share the middle column: where one of them is not in, the other four still stand around it.
GRID, TILE, NAME = on(STRIKE, BAN, PICK, COUNTER, PLAY), 84, 16
STAY = dict(vis_out=after(450, anim('fade', 100)))  # until the picked stage covers it
rise = lambda w, h, delay=0: slide(w, h, dy=288 - BAND, delay=delay)
stamps, picked, words, veils, out_names, tile_names, pictures = ([] for _ in range(7))
for i, (short, name, label) in enumerate(STAGES):
    x, y = SIDE + 4 + i % 3 * 88, BAND + LINE_H + 2 + i // 3 * 104
    state = lambda *states: GRID + on(*(f'Strike: {name} {s}' for s in states))
    title = lambda color, behind, **more: styled(el('CustomString', x, y + TILE, TILE, NAME, string=label, color=color, background=behind, bold=0.4, **more), customText='padding: 2% 3% 0')
    come = 40 * i
    pictures.append(el(f'StrikeStageImage{short}', x, y, TILE, TILE, fit='cover', vis=GRID, **rise(TILE, TILE, come)))
    tile_names.append(title(INK, CREAM, vis=GRID, **rise(TILE, NAME, come)))
    out_names.append(title(QUIET[INK], INK, vis=state('Struck Or Banned', 'DSR Blocked'), **STAY))
    picked.append(title(INK, YELLOW, vis=state('Picked'), vis_in=anim('fade', 150)))
    veils.append(box(x, y, TILE, TILE, NIGHT[:7] + 'a8', vis=state('Struck Or Banned', 'DSR Blocked'), vis_in=anim('fade', 200), **STAY))
    for word, first in (('Struck', 1), ('Banned', 2)):
        stamps.append(styled(el('CustomString', x + 5, y + 28, TILE - 10, 26, string=word, font=NAMES, color=INK, background=CREAM, vis=state('Struck Or Banned') + [{GAME_1: first}], vis_in=STAMP, data={'transform': {'rotate': -8, 'scale': '1, 1', 'translate': {'x': 0, 'y': 0}}}), customText='padding: 5% 6% 0'))
    words.append(text('Already won', x + 4, y + 32, TILE - 8, 20, color=CREAM, bold=0.6, vis=state('DSR Blocked'), **STAY))
    if short in ('FoD', 'PS'):
        out_names.append(title(QUIET[INK], INK, vis=state('Locked'), **rise(TILE, NAME, come)))
        veils.append(box(x, y, TILE, TILE, NIGHT[:7] + 'c0', vis=state('Locked'), **rise(TILE, TILE, come)))
        words.append(text('Not in doubles' if short == 'FoD' else 'From game 2', x + 4, y + 33, TILE - 8, 18, color=QUIET[NIGHT], vis=state('Locked'), **rise(TILE - 8, 18, come)))

# The stage that is played grows over the others. In game 1 the last strike has to land first.
top, tall = BAND + LINE_H, 288 - BAND - LINE_H
stage = [[], [], []]
for first, wait in ((1, 650), (2, 150)):
    look = dict(vis=on(COUNTER, PLAY) + [{GAME_1: first}], vis_out=anim('fade', 200))
    stage[0].append(said('StrikeFinalStageName', SIDE + 8, 252, MIDDLE - 16, 36, font=NAMES, color=INK, vis_in=after(wait + 350, move(320, MIDDLE - 16, 36, dy=36 * 3.75)), **look))
    stage[1].append(box(SIDE, 252, MIDDLE, 36, YELLOW, vis_in=after(wait + 350, move(320, MIDDLE, 36, dy=36 * 3.75)), **look))
    stage[2].append(el('StrikeFinalStageImage', SIDE, top, MIDDLE, tall, fit='cover', vis_in=after(wait, anim('scale', 420, 'cubicOut', start=TILE / MIDDLE)), **look))

quiet = dict(color=QUIET[NIGHT], bold=0.6, vis=GRID)
before = no(RPS, ORDER, STRIKE, BAN, PICK, COUNTER, PLAY, OVER)
save('StageStriking.json', 'stage-striking', 'Stage striking', 'What two players do on their phones before a game: characters, rock paper scissors, strikes, bans and the stage that is played. Fills the whole picture while Froggi is in the stage striking scene.',
     strikePhase=scene(  # what comes in first is at the bottom: the band above, the characters, then the middle
         layer('Rock paper scissors', *hands), layer('Result', *results),
         layer('Stage that is played: name', *stage[0]), layer('Stage that is played: name plate', *stage[1]), layer('Stage that is played', *stage[2]),
         layer('Struck or banned', *stamps), layer('Out for another reason', *words), layer('Picked', *picked), layer('Out: names', *out_names), layer('Out', *veils),
         layer('Stage names', *tile_names), layer('Stages', *pictures),
         layer('Round and length', said('StrikeRound', SIDE + 6, BAND + 1, 106, 14, align=LEFT, **quiet, **rise(106, 14)), said('StrikeTimerSeconds', 237, BAND, 38, 16, font=NAMES, color=YELLOW, vis=no(RPS, ORDER, OVER), **SOON), text('Best of', 312, BAND + 1, 65, 14, align=RIGHT, **quiet, **rise(65, 14)), said('MatchBestOf', 379, BAND + 1, 7, 14, align=LEFT, **quiet, **rise(14, 7))),
         layer('Before the set', said('StrikeRound', SIDE + 8, 118, MIDDLE - 16, 28, color=CREAM, bold=0.6, vis=before, **SOON), text('Best of', SIDE + 4, 150, 178, 60, font=NAMES, color=CREAM, align=RIGHT, vis=before, **SOON), said('MatchBestOf', SIDE + 196, 150, 40, 60, font=NAMES, color=CREAM, align=LEFT, vis=before, **SOON)),
         layer('Behind the stages', box(SIDE, BAND, MIDDLE, 288 - BAND, NIGHT, vis=no(RPS, ORDER, OVER), **rise(MIDDLE, 288 - BAND))),
         layer('Characters', *people), layer('Not picked yet', *unknown),
         layer('What they do', *doing), layer('Whose turn: name and score', *on_yellow), layer('Whose turn', *turns),
         layer('Waiting', *waiting), layer('Names and score', *names),
         layer('Halves', box(0, 0, 256, 288, INK), box(256, 0, 256, 288, CREAM)),
         into=anim('fly', 420, 'cubicOut', y=-420), out=anim('fade', 200, 'sineIn'), stagger=14))
