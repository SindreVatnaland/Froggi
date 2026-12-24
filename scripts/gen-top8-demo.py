"""Generates Top8.json: the standings from start.gg, and what an AI starts from when somebody wants a list of the best.
Between sets and before the finals: eight big plates in two columns. While they play it shows nothing. A line = everything with
the same `row`; its plate and its own words are only there while somebody stands in it.
Another number of lines: "Rows" in the editor, or set_overlay_rows (frontend/src/lib/utils/overlayRows.ts)."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

random.seed(8)
STANDINGS, FILLED, WON = (on(f'start.gg {name}') for name in ('Standings', 'Row Filled', 'Winner Known'))
FIRST = 4  # the lines in the left column

def look(n):
    """A line's plate, its words and its small words: the left column cream, the right one dark."""
    plate = CREAM if n <= FIRST else NIGHT
    ink = CREAM if plate == NIGHT else INK
    return plate, dict(row=n, color=ink), dict(row=n, color=QUIET[plate], bold=0.6)

def winner(*where):
    """Yellow over the first plate, as soon as somebody has won."""
    return layer('Winner', box(*where, YELLOW, row=1, vis=FILLED + WON))

def wrapped(*where, **more):
    """A long name takes two lines, and stays readable."""
    one = said(*where, **more)
    one['data']['advancedStyling'], one['data']['css']['customText'] = True, 'white-space: normal; line-height: 1.3; text-align: ' + ('left' if more.get('align') == LEFT else 'center')
    return one

# ── Between sets: the whole picture ─────────────────────────────────────────────────────────────
EDGE, TOP, WIDE, HIGH, STEP = 20, 82, 232, 43, 47
words, plates = [], []
for n in range(1, 9):
    x, y = EDGE + (n > FIRST) * (WIDE + 8), TOP + (n - 1) % FIRST * STEP
    plate, big, small = look(n)
    plates.append(box(x, y, WIDE, HIGH, plate, row=n, vis=FILLED))
    words += [said('TournamentStandingsPlace', x + 6, y + 4, 34, 36, font=NAMES, **big), wrapped('TournamentStandingsName', x + 46, y + 5, 122, 34, font=NAMES, align=LEFT, **big),
              said('TournamentStandingsRecord', x + 180, y + 3, 44, 20, font=NAMES, align=RIGHT, **big),
              text('Seed', x + 170, y + 23, 36, 16, align=RIGHT, vis=FILLED, **small), said('TournamentStandingsSeed', x + 209, y + 23, 18, 16, align=LEFT, **small)]

standings = scene(
    layer('Lines', *words), winner(EDGE, TOP, WIDE, HIGH), layer('Plates', *plates),
    layer('Tournament', said('TournamentName', EDGE, 12, 330, 42, font=NAMES, color=CREAM, align=LEFT, vis=STANDINGS), said('TournamentEvent', EDGE, 54, 330, 19, color=YELLOW, bold=0.6, align=LEFT, vis=STANDINGS),
          said('TournamentEntrants', 412, 12, 80, 42, font=NAMES, color=CREAM, align=RIGHT, vis=STANDINGS), text('entrants', 392, 54, 100, 16, align=RIGHT, color=QUIET[INK], bold=0.6, vis=STANDINGS),
          text('start.gg', 412, 272, 80, 13, align=RIGHT, color=QUIET[INK], bold=0.6, vis=STANDINGS)),
    layer('Background', box(0, 0, 512, 288, INK, vis=STANDINGS)),
    into=anim('fly', 420, 'cubicOut', y=320), out=anim('fade', 200, 'sineIn'), stagger=70)

save('Top8.json', 'top-8', 'Top 8 (start.gg)', 'The top 8 of a tournament from start.gg over the whole picture, before the finals and between sets. While they play, it makes room for the game. '
     'For another number, duplicate it, select a line and change "Rows".',
     menu=standings, inGame=off('inGame'), postGame=off('inGame'))
