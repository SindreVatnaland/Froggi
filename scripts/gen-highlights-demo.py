"""Generates Highlights.json: what the "Highlights" flow shows. Post game = the game's best 5, Post set = the set's best 15,
Menu = today's best. The clip OBS saved (Media, key game / set / daily) lies on top of the same moments drawn from the replays
(Highlight Replay, list slippiReplayGame / Set / Daily), which show when OBS saved none. After a game the players stand at the sides."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

random.seed(43)
NOBODY = [{'Post Game Player 1 Win': 2}, {'Post Game Player 2 Win': 2}]  # no game played yet

EMBLEM = lambda: [el(f'InGamePlayer{p}CharacterSeriesSymbol', 176, 104, 160, 136, fit='contain', opacity=0.12, vis=on(f'Post Game Player {p} Win'), data={'colorOverlay': {'enabled': True, 'color': INK[:7], 'strength': 100}}) for p in (1, 2)]

def clips(key, title, x, w):
    """16:9 clips along the floor, a title above them, and the winner's emblem while there are none."""
    h = w * 9 // 16
    y = 288 - h
    return [layer('Title', text(title, x + 8, y // 2 - 20, w - 16, 40, font=NAMES, color=CREAM)),
            layer('Clips from OBS', el('PostGameHighlightVideo', x, y, w, h, data={'video': {'key': key, 'volume': 0}})),
            layer('Clips drawn from the replays', el('HighlightReplay', x, y, w, h, data={'replay': {'list': 'slippiReplay' + key.capitalize()}, 'stageBehind': True})),
            layer('While there are no clips', *EMBLEM(), text('Highlights', 96, 128, 320, 80, font=NAMES, color=INK, opacity=0.12, vis=NOBODY)), layer('Clips, plate', box(x, y, w, h, CREAM))]

def after_a(key, title):
    return scene(*columns(288), *clips(key, title, COLUMN, 512 - 2 * COLUMN), layer('Behind the clips', box(COLUMN, 0, 512 - 2 * COLUMN, 288, NIGHT)), into=anim('fly', 420, 'cubicOut', y=320), out=anim('fade', 200, 'sineIn'), stagger=30)

today = scene(*clips('daily', "Today's best", 32, 448), layer('Behind the clips', box(0, 0, 512, 288, INK)),
              into=anim('fly', 420, 'cubicOut', y=320), out=anim('fade', 200, 'sineIn'), stagger=30)

save('Highlights.json', 'highlights', 'Highlights', 'What the "Highlights" flow shows: the best moments after a game and after a set with both players beside them, and today\'s best in the menus. '
     'The clips OBS saved, or the same moments drawn from the replays when there are none. Turn the flow on in Automation → Flows.',
     menu=today, postGame=after_a('game', 'Best of this game'), postSet=after_a('set', 'Best of the set'))
