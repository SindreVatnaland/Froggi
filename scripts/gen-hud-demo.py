"""Generates hud.json: everything Melee writes on a one on one, for people who hide the game's own.
The game may stand in the middle of the stream in 4:3 or 73:60, or fill it in widescreen: all of it lies between x 84 and
x 428, mirrored about the middle, so it is on the game in every one of them."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403
random.seed(21)

MID = 256
OUTLINE, DARK = {'textStroke': {'size': 3, 'color': INK}}, (0, 3, 4, '#000000aa')
STOCK = dict(fit='contain', data={'assetPack': 'builtin-stock'}, shadow=(0, 2, 3, '#000000cc'))
POP_IN, POP_AWAY = anim('scale', 260, 'backOut', start=0.4), anim('scale', 420, 'cubicOut', start=2.2)
SLAM, BURST = anim('scale', 260, 'backOut', start=1.9), anim('scale', 200, 'cubicOut', start=1.4)
NOT_PAUSED = {'Game Paused': 2}
KO = [{'Player 1 Alive': 2, 'Player 2 Alive': 2}, *on('Game Running')]  # somebody was KO'd and is not back yet

def named(event, come, go=ANIM_NONE):
    """Plays at one of the game's named events."""
    return {'in': come, 'out': go, 'selectedOptions': {event: True}}

def edged(name, x, y, w, h, edge=12, **more):
    """Clean letters with a thick dark edge: the same words twice, the ones behind fatter."""
    return [said(name, x, y, w, h, font=NAMES, color=INK, data={'textStroke': {'size': edge, 'color': INK}}, shadow=(0, edge // 3, 4, '#000000aa'), **more),
            said(name, x, y, w, h, font=NAMES, color=CREAM, **more)]

def callout(words, y, h, vis, come=SLAM, go=BURST, name='CustomString', **more):
    return edged(name, 84, y, 344, h, string=words, vis=vis, vis_in=come, vis_out=go, **more)

def styled(one, **css):
    """CSS that has no field of its own in el()."""
    one['data']['css'].update(css)
    one['data']['advancedStyling'] = any(name.startswith('custom') for name in css)
    return one

def hug(color):
    """A plate just as wide as the words in it, and none at all without words."""
    return f'width: fit-content; margin: 0 auto; padding: 0 1.5%; font-size: 6vw; overflow: hidden; background: linear-gradient({color}, {color}) center / 9900% 100% no-repeat content-box border-box;'

ready = callout('Ready', 74, 84, [*on('Game Ready'), NOT_PAUSED], go=anim('scale', 100, 'cubicIn', start=0.8))
go = callout('Go!', 64, 104, [*on('Game Go'), NOT_PAUSED], anim('scale', 220, 'backOut', start=0.5, delay=50))
end = [part for words, state in (('Game!', 'Game End'), ('Time!', 'Game Time'), ('Tie', 'Game Tie')) for part in callout(words, 64, 104, on(state))]
paused = callout('Paused', 86, 60, on('Game Paused'), after(250, SLAM))
last = callout('', 56, 120, [*on('Game Countdown'), NOT_PAUSED], name='InGameTimerSecondsCountdown', react_to=named('Game Countdown', SLAM, anim('fade', 120)))

clock = dict(edge=8, vis=[{'Game Countdown': 2}])
timer = [*edged('InGameTimerMinutes', MID - 45, 27, 41, 27, align=RIGHT, **clock), *edged('CustomString', MID - 5, 26, 10, 27, string=':', **clock),
         *edged('InGameTimerSeconds', MID + 4, 27, 41, 27, align=LEFT, **clock)]

percent, stocks, names, symbols, left, icons, radars = ([] for _ in range(7))
for n, side, plate, ink in ((1, -1, INK, CREAM), (2, 1, CREAM, INK)):
    cx = MID + side * 86
    percent.append(el(f'InGamePlayer{n}PercentCustom', cx - 57, 229, 92, 36, font=NAMES, color=CREAM, shadow=DARK, vis=on(f'Player {n} Stock 1'),
                      data={'percent': {'startColor': CREAM[:7], 'endColor': '#ff2a12'}, **OUTLINE},
                      react_to=named(f'Player{n} Stock Loss', after(1000, POP_IN), move(420, 92, 36, dx=side * 160, dy=-260))))
    symbols.append(el(f'InGamePlayer{n}CharacterSeriesSymbol', cx - 32, 215, 64, 56, fit='contain', shadow=(0, 0, 2, ink), data={'colorOverlay': {'enabled': True, 'color': plate, 'strength': 100}},
                      react_to=named(f'Player{n} Percent Increase', anim('scale', 200, 'cubicOut', start=1.25), anim('fade', 120))))
    names.append(styled(el(f'MatchPlayer{n}Tag', cx - 64, 266, 128, 17, font=NAMES, color=ink, react_to=react(animation=anim('fade', 200))), customText=hug(plate)))
    for k in range(1, 5):
        out = side * (2.5 - k)  # the row empties toward the middle
        stocks.append(el(f'InGamePlayer{n}Character', round(cx + out * 18 - 8), 209, 16, 16, vis=on(f'Player {n} Stock {k}'), vis_in=after(60 * k, POP_IN), vis_out=POP_AWAY, **STOCK))
        icons.append(el(f'InGamePlayer{n}Character', round(MID + side * (41 + k * 19) - 9), 108, 18, 18, vis=[*on(f'Player {n} Stock {k}'), *KO], vis_in=after(80, POP_IN), vis_out=anim('fade', 160), **STOCK))
    for hit, come in ((2, anim('scale', 420, 'backOut', start=2.4)), (1, POP_IN)):  # the number of who lost the stock slams in
        left += edged(f'InGamePlayer{n}StocksRemaining', MID + side * 26 - 24, 78, 48, 78, vis=[{f'Player {n} Alive': hit}, *KO], vis_in=come, vis_out=anim('fade', 160),
                      react_to=named(f'Player{n} Stock Loss', come))
    # in the corner away from who left the stage first, so that it never covers the play
    radars.append(styled(el('InGamePlayerRadar', 84 if n == 1 else 336, 30, 92, 66, background='#450d21cc', data={'dotSize': 9}, vis=[*on('Radar Right' if n == 1 else 'Radar Left'), NOT_PAUSED, *on('Game Running')],
                            vis_in=move(260, 92, 66, dx=side * 160), vis_out=anim('fade', 200, delay=800)), stroke=CREAM, strokeWidth=8, customBox='paint-order: stroke; stroke-linejoin: round;'))

save('hud.json', 'hud', 'HUD', 'Everything Melee writes on a one on one: timer, stocks, percent and names, Ready, Go and Game, and a map when somebody is off screen. For a full screen game or one in the middle, with the game\'s own display hidden.',
     inGame=scene(layer('Final countdown', *last), layer('Game, Time or Tie', *end), layer('Go', *go), layer('Ready', *ready), layer('Paused', *paused),
                  layer('After a KO: stocks left', *left), layer('After a KO: stock icons', *icons), layer('Timer', *timer), layer('Percent', *percent), layer('Stocks', *stocks),
                  layer('Names', *names), layer('Radar', *radars), layer('Series symbol behind the percent', *symbols),
                  into=anim('fly automatic', 300, delay=-1150), out=anim('fade', 150, delay=850)),
     **{name: off(name) for name in SCENES if name != 'inGame'})
