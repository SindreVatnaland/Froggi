"""Generates the two doubles overlays: Doubles.json for a 4:3 game, Doubles 73x60.json for Melee's own 73:60 picture.
The game fills the right side of a 16:9 stream. The column beside it is a mirror, as on most doubles streams: camera, team
and score at the top and at the bottom, the round in between. Until a camera is placed there (above this overlay in OBS),
the team's two characters fill its spot. Percent, stocks and names stand along the bottom of the game, teams side by side.
What a team plays in (red, blue, green) comes from the game."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

STOCKS = {'t1p1': 'Player 1 Stock {}', 't2p1': 'Player 2 Stock {}', 't1p2': 'Team 1 Player 2 Stock {}', 't2p2': 'Team 2 Player 2 Stock {}'}
OUT = {s: [{name.format(1): 2}, *RUNNING] for s, name in STOCKS.items()}
NOT_OUT = {s: [{name.format(1): 1, 'Game Running': 2}, {name.format(1): 1, 'Game Paused': 2}] for s, name in STOCKS.items()}
SAMPLE = {1: 'Red', 2: 'Blue'}  # the color on top in the editor and the previews, where all of them show
POP_AWAY = anim('scale', 420, 'cubicOut', start=2.2)
SETTLED = 420      # ms: the last stock has popped away, or the bar under the game is up. Then what follows it comes
NEXT = after(200)  # for words in the place of others that are still leaving

def doubles(file, overlay_id, title, ratio, col, cam):
    random.seed(11)
    half, middle, edge, strip, score = (512 - col) // 2, col // 2, 4, 14, 32
    rise = lambda w, h: dict(vis=RUNNING, vis_in=move(420, w, h, dy=200, delay=120), vis_out=move(220, w, h, dy=200, easing='cubicIn'))
    cams, ghosts, names, numbers, plates, won, tints, edges, live, tags, lines = ([] for _ in range(11))
    bar = [box(col, 268, 512 - col, 20, INK, **rise(512 - col, 20))]
    for team in (1, 2):
        top = team == 1
        pair = (f't{team}p1', f't{team}p2')
        at = lambda y, h: y if top else 288 - y - h
        cam_y, edge_y, strip_y, score_y = at(0, cam), at(cam, edge), at(cam + edge, strip), at(cam + edge + strip, score)
        in_color = lambda x, y, w, h, shade, **more: [box(x, y, w, h, color[shade], **{**more, 'vis': on(f'Team {team} {name}') + more.get('vis', [])}) for name, color in sorted(TEAM_COLORS.items(), key=lambda c: c[0] == SAMPLE[team])]
        # The camera's spot, with the team's two characters until there is a camera
        for i, s in enumerate(pair):
            x = i * middle
            who = lambda **more: closeup('InGamePlayer1Character', i + 1, x, cam_y, middle, cam, slot=s, react_to=react(animation=move(380, middle, cam, dy=40)), **more)
            cams.append(who(vis=NOT_OUT[s], vis_in=anim('fade', 300), vis_out=after(SETTLED, anim('fade', 300))))
            ghosts.append(who(opacity=0.22))  # what stays of a player who is out
        tints += [box(0, cam_y, col, cam, NIGHT)] + in_color(0, cam_y, col, cam, 1)
        lines.append(box(middle, cam_y, 1, cam, INK, data={'playerSlot': pair[1]}))
        # Each player's own name over their character, and the score between the two
        names += [said('MatchPlayer1Tag', i * middle + 3, strip_y - 1, middle - 6, 18, slot=s, font=NAMES, color=INK) for i, s in enumerate(pair)]
        edges += in_color(0, edge_y, col, edge, 0)
        won.append(box(0, strip_y, col, strip, YELLOW, vis=[*on(f'Post Game Player {team} Win'), *NOT_RUNNING], vis_in=move(420, col, strip, dx=-col * 3.75, delay=KNOWN), vis_out=anim('fade', 200)))
        plates += [box(0, strip_y, col, strip, CREAM), box(middle - 18, score_y, 36, score, YELLOW)]
        numbers.append(said(f'CurrentSetGameRecentPlayer{team}Score', middle - 18, score_y - 5, 36, score + 12, slot=pair[0], font=NAMES, color=INK, react_to=react(when='increase', animation=STAMP)))
        # Along the bottom of the game: stocks, percent and name of a player on one center
        left = col if top else 512 - half
        bar += in_color(left, 268, half, edge, 0, **rise(half, edge))
        for i, s in enumerate(pair):
            center = left + half // 4 + i * half // 2
            for k in range(1, 5):
                live.append(el('InGamePlayer1Character', center - 45 + k * 15, 223, 14, 14, slot=s, fit='contain', data={'assetPack': 'builtin-stock'}, shadow=(0, 2, 3, '#000000cc'),
                               vis=[*RUNNING, {STOCKS[s].format(k): 1}], vis_in=after(SETTLED + 60 * k, anim('scale', 260, 'backOut', start=0.4)), vis_out=POP_AWAY))
            percent = el('InGamePlayer1PercentCustom', center - 37, 241, 74, 29, slot=s, font=NAMES, color=CREAM, vis=[*RUNNING, {STOCKS[s].format(1): 1}], vis_in=after(SETTLED),
                         data={'percent': {'startColor': CREAM[:7], 'endColor': '#ff2a12'}, 'textStroke': {'size': 3, 'color': INK}}, shadow=(0, 3, 4, '#000000aa'))
            percent['data']['css']['justifyContent'] = 'center'  # Froggi sets a percent to the right
            live += [percent, text('Out', center - 40, 245, 80, 22, font=NAMES, color=QUIET[INK], vis=OUT[s], vis_in=after(SETTLED, anim('fade', 300)), shadow=(0, 2, 3, '#000000cc'), data={'playerSlot': s})]
            tags.append(said('MatchPlayer1Tag', center - half // 4 + 2, 271, half // 2 - 4, 16, slot=s, font=NAMES, color=CREAM, **rise(half // 2 - 4, 16)))
    # Between the scores: the clock with the set's length under it (between games only the length, big), and over it the round when there is one
    game, pause, small, big = dict(vis=RUNNING, vis_in=NEXT), dict(vis=NOT_RUNNING, vis_in=NEXT), dict(color=QUIET[INK], bold=0.6), dict(font=NAMES, color=CREAM)
    middle_words = [
        said('StrikeRound', 3, 121, col - 6, 12, color=CREAM, bold=0.6),
        text('Best of', middle - 41, 148, 50, 12, align=RIGHT, **small, **game), said('MatchBestOf', middle + 12, 148, 14, 12, align=LEFT, **small, **game),
        said('InGameTimerMinutes', middle - 36, 129, 32, 24, align=RIGHT, **big, **game),
        text(':', middle - 4, 128, 8, 24, **big, **game),
        said('InGameTimerSeconds', middle + 4, 129, 32, 24, align=LEFT, **big, **game),
        text('Best of', 4, 132, middle + 17, 24, align=RIGHT, **big, **pause), said('MatchBestOf', middle + 25, 132, 24, 24, align=LEFT, **big, **pause),
    ]
    save(file, overlay_id, title, f'Doubles for a {ratio} game on the right of a 16:9 stream. Per team: a camera or both characters, both names and the score. Along the bottom of the game: percent, stocks and names, teams side by side. '
         f'Place your cameras ({col * 15 // 4} x {cam * 15 // 4} at 1080p) above this overlay in OBS; without one, the two characters fill the spot. '
         'Made for a game without its own percents: if yours shows them, delete the layers "Percent and stocks", "Names under the game" and "Bar under the game".',
         inGame=scene(
             layer('Score', *numbers), layer('Names of the players', *names), layer('Clock, round and length', *middle_words),
             layer('Percent and stocks', *live), layer('Names under the game', *tags), layer('Bar under the game', *bar),
             layer('Between the characters', *lines), layer('Characters, or your cameras on top', *cams), layer('Who is out of stocks', *ghosts), layer('Winner of the game', *won),
             layer('Team colors', *edges), layer('Plates', *plates), layer('Behind the characters', *tints), layer('Column', box(0, 0, col, 288, INK)),
             into=anim('fly', 420, 'cubicOut', x=-320), out=anim('fade', 200, 'sineIn'), stagger=30))

doubles('Doubles.json', 'doubles', 'Doubles (4:3 game)', '4:3', 128, 68)
doubles('Doubles 73x60.json', 'doubles-73-60', 'Doubles (73:60 game)', '73:60', 162, 70)
