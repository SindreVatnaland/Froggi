"""Generates GameStats.json: what viewers see between two games (Post game) and after a set (Post set), a full 16:9 page.
At the sides the players or teams, from the chest up and looking at each other. Between them the numbers and the best moments, along
the floor the games of the set so far. The winner is yellow."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

SINGLES, DOUBLES = {'Doubles Game': 2}, {'Doubles Game': 1}
SIDE, ON = {1: INK, 2: CREAM}, {1: CREAM, 2: INK}
HEAD, FLOOR = 48, 248  # the names end here, the games of the set begin here
WIDE = 156  # a side
TABLE = 'Damage', 'Damage per opening', 'Average KO percent', 'Neutral wins', 'Edgeguards'

def page(key, heading, winner, fights, stats):
    """fights / stats: the elements with this game's numbers, or with the whole set's."""
    won, scores, names, clips, drawn, emblem, numbers, chars, big, plates, back = ([] for _ in range(11))
    at = lambda p, x, w: x if p == 1 else 512 - x - w  # the right half is the left one in a mirror
    for p in (1, 2):
        wins, look = {f'Post Game Player {p} Win': 1}, dict(font=NAMES, color=CREAM, align=RIGHT if p == 1 else LEFT)
        won += [box(at(p, 0, WIDE), FLOOR - 34, WIDE, 34, YELLOW, vis=[wins]), text(winner, at(p, 4, WIDE - 8), FLOOR - 33, WIDE - 8, 32, font=NAMES, color=INK, vis=[wins])]
        scores.append(said(f'CurrentSetGameRecentPlayer{p}Score', at(p, 208, 47), -2, 47, 54, font=NAMES, color=INK))
        names += [said(f'Team{p}Name', at(p, 6, 196), 7, 196, 34, font=NAMES, color=color, vis=[{f'Post Game Player {p} Win': state}]) for color, state in ((ON[p], 2), (INK, 1))]
        emblem.append(el(f'InGamePlayer{p}CharacterSeriesSymbol', 206, 164, 100, 64, fit='contain', opacity=0.12, vis=[wins], data={'colorOverlay': {'enabled': True, 'color': INK[:7], 'strength': 100}}))
        for i, name in enumerate((f'{fights}{p}Damage', f'{stats}{p}OverallDamagePerOpening', f'{fights}{p}AvgKoPercent', f'{stats}{p}OverallNeutralWinsCount', f'{stats}{p}Edgeguards')):
            numbers.append(said(name, at(p, 160, 46), 65 + i * 17, 46, 19, vis=[SINGLES], **look))
        for i, name in enumerate(('Damage', 'Kos', 'AvgKoPercent')):
            big.append(said(f'{fights}{p}{name}', at(p, 160, 46), 67 + i * 28, 46, 24, vis=[DOUBLES], **look))
        chars += fighters(p, at(p, 0, WIDE), HEAD, WIDE, FLOOR - HEAD, f'InGamePlayer{p}Character')
        plates += [box(at(p, 0, 208), 0, 208, HEAD, YELLOW, vis=[wins]), box(at(p, 208, 48), 0, 48, HEAD, YELLOW)]
        back.append(box(at(p, 0, 256), 0, 256, 288, SIDE[p]))
    words = [text(word, 210, 67 + i * 17, 92, 14, color=QUIET[NIGHT], bold=0.6, vis=[SINGLES]) for i, word in enumerate(TABLE)]
    big += [text(word, 210, 71 + i * 28, 92, 15, color=QUIET[NIGHT], bold=0.6, vis=[DOUBLES]) for i, word in enumerate(('Damage', 'KOs', 'Average KO percent'))]
    panel = [box(170, 150, 172, 96, CREAM)]
    plates += [box(255, 0, 2, HEAD, INK), box(WIDE, HEAD, 512 - 2 * WIDE, FLOOR - HEAD, NIGHT), box(0, FLOOR, 512, 288 - FLOOR, NIGHT)]
    # Always in the middle, however many games there are: so each number of games has a row of its own
    games = []
    for count in range(5, 0, -1):
        played = [{f'Post Game {count} Summary Completed': 1}, *([{f'Post Game {count + 1} Summary Completed': 2}] if count < 5 else [])]
        icons, lost, partners, cream, tiles = [], [], [], [], []
        for n in range(1, count + 1):
            x = 257 - count * 51 + (n - 1) * 102
            tiles.append(el(f'CurrentSetGame{n}Stage', x, FLOOR + 2, 100, 23, fit='cover', vis=played))
            for p in (1, 2):
                here = [*played, {f'Post Game {n} Summary Player {p} Win': 1}]
                icon = lambda k, slot, vis, **more: el(f'CurrentSetGame{n}Player{p}CharacterIcon', x + (2 + k * 12 if p == 1 else 86 - k * 12), FLOOR + 26, 12, 12, slot=slot, fit='contain', vis=[*here, *vis], **more)
                (tiles if p == 1 else cream).append(box(x, FLOOR + 25, 100, 14, SIDE[p], vis=here))
                icons += [icon(k, f't{p}p1', [{f'Post Game {n} Summary Player {p} Stock {k + 1}': 1, **(DOUBLES if k == 0 else {})}, *([SINGLES] if k else [])]) for k in range(4)]
                lost += [icon(k, f't{p}p1', [{f'Post Game {n} Summary Player {p} Stock {k + 1}': 2}, SINGLES], opacity=0.25) for k in range(4)]
                partners.append(icon(1, f't{p}p2', [DOUBLES]))
        name = f'{count} games' if count > 1 else '1 game'
        games += [layer(f'{name}, stocks left', *icons), layer(f'{name}, stocks lost', *lost), layer(f'{name}, partners', *partners), layer(f'{name}, won by the right', *cream), layer(name, *tiles)]
    drawn.append(el('HighlightReplay', 170, 150, 172, 96, data={'replay': {'list': 'slippiReplay' + key.capitalize()}}))
    clips.append(el('PostGameHighlightVideo', 170, 150, 172, 96, data={'video': {'key': key, 'volume': 0}}))
    return scene(layer('Winner', *won), *games, layer('Score', *scores), layer('Names', *names), layer('Best moments, OBS clip', *clips), layer('Best moments, drawn', *drawn), layer('Emblem of the winner', *emblem), layer('Best moments, plate', *panel),
                 layer('Numbers', *numbers), layer('Words', text(heading, 206, HEAD + 1, 100, 17, font=NAMES, color=CREAM), *words), layer('Doubles, numbers', *big), layer('Characters', *chars), layer('Plates', *plates), layer('Two halves', *back),
                 into=anim('fly', 420, 'cubicOut', y=320), out=anim('fade', 200, 'sineIn'), stagger=30, fallback='postGame')

random.seed(23)
save('GameStats.json', 'game-stats', 'Game and set stats', 'Between games and after a set: both players, the numbers, the best moments, and the games so far with four stocks each, the lost ones faint.',
     postGame=page('game', 'This game', 'Winner', 'LiveTeam', 'PostGamePlayer'), postSet=page('set', 'The whole set', 'Set winner', 'LiveMatchTeam', 'PostGameMatchPlayer'),
     **{name: off(name) for name in SCENES if name not in ('postGame', 'postSet')})
