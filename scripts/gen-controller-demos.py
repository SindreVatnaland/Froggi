"""Generates the three controller overlays: the player at this computer, Player 1 and Player 2. One layout: both sticks side
by side, the A group to their right and the D-pad under and between them, so every part is as large as a small corner of a
stream allows. Lines are equally thick on every part. A part that is pressed turns yellow at once."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

THICK = 15  # px of a line at 1080p
# part: x, y, w, h and the size of its own drawing (Froggi's line width counts in the drawing's units)
PARTS = {
    'AnalogL': (8, 8, 242, 18, 0, 0), 'AnalogR': (262, 8, 242, 18, 0, 0),
    'AnalogStickL': (4, 34, 140, 140, 100, 100), 'AnalogStickR': (160, 48, 112, 112, 100, 100),
    'DPad': (111, 148, 76, 76, 100, 100),
    'ButtonB': (292, 158, 56, 56, 100, 100), 'ButtonA': (342, 86, 104, 104, 100, 100), 'ButtonY': (322, 32, 90, 63, 100, 70),
    'ButtonX': (443, 84, 63, 90, 70, 100), 'ButtonZ': (440, 34, 64, 38, 100, 60),
}
STYLE = dict(outline=CREAM, outlinePressed=YELLOW, fill=INK, fillPressed=YELLOW)

def part(who, name):
    x, y, w, h, wide, high = PARTS[name]
    if name in ('AnalogL', 'AnalogR'):
        return el(f'InGame{who}Controller{name}', x, y, w, h, background=INK, border=(THICK / 16, CREAM), rounded='rounded-full', data={'controller': {**STYLE, 'width': 0}})
    stick = 'Stick' in name
    return el(f'InGame{who}Controller{name}', x, y, w, h, **(dict(background=INK, rounded='rounded-full') if stick else {}),
              data={'controller': {**STYLE, 'width': round(THICK / 3.75 / min(w / wide, h / high), 1)}})

def controller(file, overlay_id, title, who, about, tag, plate, letters):
    random.seed(23)
    strip = (0, 232, 512, 56)
    save(file, overlay_id, title, f'{about} controller while a game runs, with the name and the character. Made to be small: put it in a corner of the game or under your camera.',
         inGame=scene(
             layer('Name', said(tag, 60, 236, 392, 48, font=NAMES, color=letters)),
             layer('Character', el(f'InGame{who}Character', 8, 236, 48, 48, fit='contain', data={'assetPack': 'builtin-stock'}, react_to=react(animation=anim('scale', 420, 'backOut', start=1.7)))),
             layer('Name plate', box(*strip, plate)),
             layer('D-pad', part(who, 'DPad')),
             layer('Sticks', part(who, 'AnalogStickL'), part(who, 'AnalogStickR')),
             layer('Triggers', part(who, 'AnalogL'), part(who, 'AnalogR')),
             layer('Buttons', *[part(who, name) for name in PARTS if name.startswith('Button')]),
             into=anim('scale', 340, 'backOut', start=0.6), out=anim('fade', 180, 'sineIn'), stagger=20),
         waitingForDolphin=scene(
             layer('Waiting', text('Waiting for a game', 60, 236, 392, 48, font=NAMES, color=letters)), layer('Name plate', box(*strip, plate)),
             into=anim('fly', 380, 'cubicOut', y=60), stagger=60),
         **{name: off(name) for name in ('menu', 'postGame', 'postSet', 'rankChange', 'strikePhase')})

controller('Current Player Controller.json', 'current-player-controller', 'My controller', 'CurrentPlayer', 'Your', 'SlippiRankCurrentPlayerTag', INK, CREAM)
controller('Player1 Controller.json', 'player1-controller', 'Player 1 controller', 'Player1', "Player 1's", 'MatchPlayer1Tag', INK, CREAM)
controller('Player2 Controller.json', 'player2-controller', 'Player 2 controller', 'Player2', "Player 2's", 'MatchPlayer2Tag', CREAM, INK)
