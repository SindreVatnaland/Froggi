"""Generates Tournament.json: a tournament's screens with words and numbers from start.gg.
Between sets: the top 8. Before a set: who plays, their seeds and what they did against each other. While they play: the columns
beside a 4:3 or 73:60 game. After the set: the result. start.gg wants its name where its data is shown: a small one on every scene.
What is only there now and then has a condition ("start.gg ...")."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

random.seed(41)
STANDINGS, FILLED, WON, SET, MET = (on(f'start.gg {name}') for name in ('Standings', 'Row Filled', 'Winner Known', 'Set', 'Played Before'))
NEVER_MET = SET + [{'start.gg Played Before': 2}]
quiet = lambda behind, **more: dict(color=QUIET[behind], bold=0.6, **more)

# ── Between sets: the top 8 ─────────────────────────────────────────────────────────────────────
SPLIT, TOP, ROW = 176, 24, 33

def place(n):
    y, look = TOP + (n - 1) * ROW, dict(row=n, color=INK)
    small = {**look, 'color': QUIET[CREAM], 'bold': 0.6}
    return [said('TournamentStandingsPlace', SPLIT + 10, y + 3, 30, 27, font=NAMES, **look), said('TournamentStandingsName', SPLIT + 50, y + 4, 172, 25, font=NAMES, align=LEFT, **look),
            said('TournamentStandingsRecord', 404, y + 8, 48, 17, **small), said('TournamentStandingsSeed', 460, y + 8, 40, 17, **small)]

def shown(*items):
    for one in items:
        one['data']['visibility']['selectedOptions'] = STANDINGS
    return items

top_8 = scene(
    layer('Tournament', *shown(
        text('start.gg', 14, 14, 148, 14, align=LEFT, **quiet(INK)),
        said('TournamentName', 14, 88, 148, 40, font=NAMES, color=CREAM, align=LEFT), said('TournamentEvent', 14, 130, 148, 20, color=YELLOW, bold=0.6, align=LEFT),
        said('TournamentEntrants', 14, 222, 148, 40, font=NAMES, color=CREAM, align=LEFT), text('entrants', 14, 258, 148, 16, align=LEFT, **quiet(INK)))),
    layer('Top 8', *shown(text('Sets', 404, 7, 48, 13, **quiet(CREAM)), text('Seed', 460, 7, 40, 13, **quiet(CREAM)), *[one for n in range(1, 9) for one in place(n)])),
    layer('First place', box(SPLIT, TOP, 512 - SPLIT, ROW, YELLOW, row=1, vis=FILLED + WON)),
    layer('Lines', *[box(SPLIT + 10, TOP + (n - 1) * ROW, 512 - SPLIT - 20, 1, LINE, row=n, vis=FILLED) for n in range(3, 9)]),
    layer('Halves', *shown(box(0, 0, SPLIT, 288, INK), box(SPLIT, 0, 512 - SPLIT, 288, CREAM))),
    into=anim('fly', 420, 'cubicOut', y=320), out=anim('fade', 200, 'sineIn'), stagger=60)

# ── Two halves: Player 1 on dark red, Player 2 on cream. Names above, characters at the sides, the middle belongs to the scene ─────
BAND, SIDE, MIDDLE = 96, 152, 208
halves = lambda: layer('Halves', box(0, 0, 256, 288, INK), box(256, 0, 256, 288, CREAM))
round_tab = lambda: [layer('Round', said('StrikeRound', 180, 5, 152, 17, color=INK, bold=0.6, vis=SET)), layer('Round, plate', box(172, 0, 168, 26, YELLOW, vis=SET))]

def people(name_1, name_2, **more):
    return layer('Players',
                 text('start.gg', 14, 8, 120, 14, align=LEFT, vis=SET, **quiet(INK)),
                 said(name_1, 14, 32, 228, 42, font=NAMES, color=CREAM, align=LEFT, **more), said(name_2, 270, 32, 228, 42, font=NAMES, color=INK, align=RIGHT, **more),
                 text('Seed', 14, 74, 30, 16, align=LEFT, vis=SET, **quiet(INK)), said('TournamentPlayer1Seed', 43, 74, 30, 16, color=CREAM, bold=0.6, align=LEFT, vis=SET),
                 text('Seed', 440, 74, 30, 16, align=RIGHT, vis=SET, **quiet(CREAM)), said('TournamentPlayer2Seed', 473, 74, 25, 16, color=INK, bold=0.6, align=LEFT, vis=SET))

side = lambda p: (p, 0 if p == 1 else 512 - SIDE, BAND, SIDE, 288 - BAND)
from_side = lambda p: move(380, SIDE, 288 - BAND, dx=(-1 if p == 1 else 1) * SIDE * 3.75)

# ── Before a set: who plays, and what they did against each other ───────────────────────────────
def earlier(n):
    y, look = 172 + (n - 1) * 38, dict(row=n, vis=MET)
    return [said('TournamentEarlierSetTournament', SIDE + 10, y + 5, 140, 16, color=CREAM, bold=0.6, align=LEFT, **look), said('TournamentEarlierSetRound', SIDE + 10, y + 20, 140, 13, align=LEFT, **quiet(NIGHT), **look),
            said('TournamentEarlierSetScore', SIDE + 154, y + 8, 46, 23, font=NAMES, color=CREAM, align=RIGHT, **look)]

SINGLES, DOUBLES = ({'Strike: Fountain of Dreams Locked': locked} for locked in (2, 1))  # only doubles plays without that stage
known = lambda p: [*on(f'Strike Player {p} Character Selected'), {'Strike Phase: Char Select': 2}]  # the first ones are picked blind
next_set = scene(
    *round_tab(), people('StrikePlayer1Name', 'StrikePlayer2Name'),
    layer('Head to head', text('Head to head', SIDE + 10, BAND + 5, MIDDLE - 20, 17, color=INK, bold=0.6, vis=MET),
          *[said(f'TournamentPlayer{p}HeadToHead', SIDE + 4 + (p - 1) * 104, BAND + 16, 96, 64, font=NAMES, color=INK, vis=MET) for p in (1, 2)], *[one for n in (1, 2, 3) for one in earlier(n)]),
    layer('First meeting', text('First meeting', SIDE + 10, 170, MIDDLE - 20, 34, font=NAMES, color=INK, vis=NEVER_MET)),
    layer('Lines', *[box(SIDE + 10, 172 + n * 38, MIDDLE - 20, 1, '#6d3a4aff', vis=MET) for n in (1, 2)]),
    layer('Behind the head to head', box(SIDE, BAND, MIDDLE, 76, YELLOW, vis=MET), box(SIDE, BAND + 76, MIDDLE, 116, NIGHT, vis=MET), box(SIDE, 160, MIDDLE, 54, YELLOW, vis=NEVER_MET)),
    layer('Characters', *[one for p in (1, 2) for one in fighters(*side(p), f'StrikePlayer{p}Character', f'StrikePlayer{p}PartnerCharacter', singles=SINGLES, doubles=DOUBLES, vis=known(p), vis_in=from_side(p))]),
    layer('Not picked yet', *[text('?', side(p)[1], 126, SIDE, 130, bold=2, color=NIGHT if p == 1 else LINE, vis=[{f'Strike Player {p} Character Selected': 2, 'Strike Phase: Char Select': 1}]) for p in (1, 2)]),
    halves(), into=anim('fly', 420, 'cubicOut', y=-420), out=anim('fade', 200, 'sineIn'), stagger=30)

# ── After the set: the result ───────────────────────────────────────────────────────────────────
PLAYED = [{'Player 1 Score 1': 1, 'Player 2 Score 1': 1}]  # after a DQ the last game is one of the match before
scores, winner = [], []
for p in (1, 2):
    x, won = SIDE + (p - 1) * 104, {f'Player {p} Won The Set': 1}
    scores += [said(f'CurrentSetGameRecentPlayer{p}Score', x, 118, 104, 120, font=NAMES, color=color, vis=[{f'Player {p} Won The Set': state}]) for color, state in ((INK, 1), (CREAM, 2))]
    scores.append(text('Wins the set', x + 4, 236, 96, 22, color=INK, bold=0.6, vis=[won]))
    winner.append(box(x, BAND, 104, 288 - BAND, YELLOW, vis=[won]))
OVER, NO_SET = [{'Strike Phase: Complete': 1}], [{'Strike Phase: Complete': 2}]
result = scene(
    *round_tab(), people('StrikePlayer1Name', 'StrikePlayer2Name', vis=OVER),
    layer('Players without a set on the Dashboard', said('MatchPlayer1Tag', 14, 32, 228, 42, font=NAMES, color=CREAM, align=LEFT, vis=NO_SET), said('MatchPlayer2Tag', 270, 32, 228, 42, font=NAMES, color=INK, align=RIGHT, vis=NO_SET)), layer('Score', *scores), layer('Winner', *winner), layer('Behind the score', box(SIDE, BAND, MIDDLE, 288 - BAND, NIGHT)),
    layer('Characters', *[one for p in (1, 2) for one in fighters(*side(p), f'InGamePlayer{p}Character', vis=PLAYED)]), halves(),
    into=anim('fly', 420, 'cubicOut', y=-420), out=anim('fade', 200, 'sineIn'), stagger=30)

# ── While they play ─────────────────────────────────────────────────────────────────────────────
right = 512 - COLUMN
in_game = scene(
    *columns(258, seed=14, words=[
        *[one for x, behind, p in ((0, INK, 1), (right, CREAM, 2)) for one in (text('Seed', x + 4, 98, 32, 13, align=RIGHT, vis=SET, **quiet(behind)), said(f'TournamentPlayer{p}Seed', x + 39, 98, 20, 13, align=LEFT, vis=SET, **quiet(behind)))],
        said('StrikeRound', 3, 259, 58, 13, color=CREAM, bold=0.6), text('Best of', 6, 273, 36, 13, align=RIGHT, **quiet(INK)), said('MatchBestOf', 45, 273, 12, 13, align=LEFT, **quiet(INK)),
        said('TournamentName', right + 3, 259, 58, 13, color=INK, bold=0.6, vis=SET), text('start.gg', right + 3, 273, 58, 13, vis=SET, **quiet(CREAM))]),
    into=BESIDE, out=anim('fade', 200, 'sineIn'), stagger=30)

save('Tournament.json', 'startgg', 'Tournament (start.gg)', 'A tournament with start.gg. Between sets: the top 8. Before a set: who plays, their seeds and how often they beat each other. '
     'While they play: names, seeds, score and characters in the columns beside a 4:3 or 73:60 game in the middle of the stream. After the set: the result.',
     menu=top_8, strikePhase=next_set, inGame=in_game, postGame=off('inGame'), postSet=result)
