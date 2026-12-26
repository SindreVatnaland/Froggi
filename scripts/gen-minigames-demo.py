"""Generates the two overlays for Bingo and Iron Man: Minigames.json for a 4:3 game, Minigames 73x60.json for Melee's own 73:60 picture.
The game stands at the left of a 16:9 stream, and in the column beside it: both names with the rounds won, the Bingo board or both rosters,
and the friend's running game (between their games the two characters). Alone: one name, the board or the roster, and the character.
Nothing shows while no minigame runs. In the editor every condition holds: what a match of Bingo shows lies on top, each part on its own plate."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

FRIEND, ALONE, ROUNDS = (on(f'Minigame {o}') for o in ('Friend', 'Alone', 'More Rounds'))
PLAYED = on('Minigame Friend', 'Minigame Alone')  # a match that is over leaves when somebody plays on
BINGO, IRON = [*on('Bingo Active'), *PLAYED], [*on('Iron Man Active'), *PLAYED]
ONE_ROUND, NO_GAME = [{'Minigame More Rounds': 2}], [{'Minigame Friend Playing': 2}]
MATCH_RUNS = [{'Player 1 Won The Set': 2}, {'Player 2 Won The Set': 2}]
TOP, ROW, SCORE = 14, 22, 26  # the strip with the game's name, a player, the box for a score
GROUND = '#0b0e13ff'  # what Froggi gives the friend's game
MUTED = '#7f5660ff'  # the small counters on the board
DARK = dict(paper=INK, ink=CREAM)  # my bar on my dark plate: a cream one looks full when it is empty

def own(name, *place, done=None, paper=CREAM, ink=INK, **more):
    """The board, a roster or a bar: they follow the light or dark look of the computer they are on, here always this overlay's colors.
    `done`: what a bar is filled with, where the player's own color doesn't show. `paper` and `ink`: the empty bar and its edge."""
    one = el(name, *place, **more)
    one['data']['advancedStyling'], one['data']['css']['customParent'] = True, f'--primary-color: {paper}; --secondary-color: {ink}; --accent-color: {done or YELLOW}; --line-color: {done or LINE}; --muted-color: {MUTED};'
    return one

def minigames(file, overlay_id, title, ratio, col, window):
    random.seed(17)
    x, half, name, board = 512 - col, col // 2, col - SCORE, 288 - TOP - 2 * ROW - window
    middle, low = TOP + 2 * ROW, 288 - window
    # Comes in from the edge of the picture and leaves there: all of the column in one piece
    side = lambda w, h: dict(vis_in=move(420, w, h, dx=col * 3.75), vis_out=move(220, w, h, dx=col * 3.75, easing='cubicIn'))
    under = lambda w, h: dict(vis_in=ANIM_NONE, vis_out=move(220, w, h, dx=col * 3.75, easing='cubicIn', delay=260))  # the winner's yellow: the plate above slides away from it, and back over it
    put = lambda make, name_, px, py, w, h, *rest, **more: make(name_, px, py, w, h, *rest, **{**side(w, h), **more})
    plate = lambda px, py, w, h, color, vis, **more: box(px, py, w, h, color, vis=vis, **{**side(w, h), **more})

    over = [*FRIEND, *on('Player 1 Won The Set', 'Player 2 Won The Set')]
    names, plates, won, winner, bars, rounds, steps, rosters, halves, faces, behind = ([] for _ in range(11))
    for p, y, color, ink in ((1, TOP, INK, CREAM), (2, TOP + ROW, CREAM, INK)):
        tag = lambda color, vis, **more: put(said, f'MatchPlayer{p}Tag', x + 4, y, name - 8, 17, font=NAMES, color=color, align=LEFT, vis=vis, **more)
        normal = [*FRIEND, {f'Post Game Player {p} Win': 2}, *MATCH_RUNS]
        names.append(tag(ink, normal))
        plates.append(plate(x, y, name, ROW, color, normal))
        this = [*FRIEND, *on(f'Post Game Player {p} Win')]
        bar = lambda vis, **more: put(own, f'MinigamePlayer{p}ProgressBar', x + 4, y + 16, name - 8, 4, vis=vis, **more)
        bars.append(bar(normal, **(DARK if p == 1 else {})))
        won += [plate(x, y, name, ROW, YELLOW, this, **under(name, ROW)), tag(INK, this, **under(name - 8, 17)), bar(this, done=INK, **under(name - 8, 4))]
        winner.append(put(said, f'MatchPlayer{p}Tag', x + 4, TOP + 3, name - 8, 24, font=NAMES, color=INK, align=LEFT, vis=[*FRIEND, *on(f'Player {p} Won The Set')], vis_in=after(200)))
        number = lambda element, vis: put(said, element, x + name, y - 2, SCORE, ROW + 4, font=NAMES, color=INK, react_to=react(when='increase', animation=STAMP), vis=[*FRIEND, *vis])
        rounds.append(number(f'CurrentSetGameRecentPlayer{p}Score', ROUNDS))
        steps.append(number(f'MinigamePlayer{p}Progress', ONE_ROUND))
        # Iron Man: a half each, how many characters are left and which
        left, vis = x + (p - 1) * half, [*IRON, *FRIEND]
        halves.append(plate(left, middle, half, board, color, vis))
        rosters += [put(said, f'IronManPlayer{p}CharactersRemaining', left + 3, middle + 1, half // 2 - 3, 19, font=NAMES, color=YELLOW if p == 1 else INK, align=RIGHT, react_to=react(animation=STAMP), vis=vis),
                    put(text, 'left', left + half // 2 + 3, middle + 4, half // 2 - 6, 15, font=NAMES, color=ink, align=LEFT, vis=vis),
                    put(own, f'IronManPlayer{p}Roster', left + 2, middle + 21, half - 4, board - 23, vis=vis)]
        faces.append(put(lambda *a, **k: closeup(a[0], p, *a[1:], **k), f'InGamePlayer{p}Character', left, low, half, window, vis=[*FRIEND, *NO_GAME]))
        behind.append(plate(left, low, half, window, color, FRIEND))

    word = lambda words, vis, **more: put(text, words, x + 5, 1, half, 12, font=NAMES, color=CREAM, align=LEFT, vis=vis, **more)
    big = 34  # alone: the box for how far I am
    alone = [
        put(said, 'MatchPlayer1Tag', x + 5, TOP + 3, col - big - 10, 28, font=NAMES, color=CREAM, align=LEFT, vis=ALONE),
        put(own, 'MinigamePlayer1ProgressBar', x + 5, TOP + 34, col - big - 10, 6, vis=ALONE, **DARK),
        put(said, 'MinigamePlayer1Progress', x + col - big, TOP + 1, big, 32, font=NAMES, color=INK, react_to=react(when='increase', animation=STAMP), vis=ALONE),
        put(text, 'of', x + col - big, TOP + 30, big // 2 - 2, 13, font=NAMES, color=INK, align=RIGHT, vis=ALONE),
        put(said, 'MinigameGoal', x + col - big // 2 + 1, TOP + 30, big // 2 - 1, 13, font=NAMES, color=INK, align=LEFT, vis=ALONE),
        put(own, 'IronManPlayer1Roster', x + 3, middle + 4, col - 6, board - 8, vis=[*IRON, *ALONE]),
        put(lambda *a, **k: closeup(a[0], 2, *a[1:], **k), 'InGamePlayer1Character', x, low, col, window, vis=ALONE),
    ]
    alone_plates = [plate(x, TOP, col - big, 2 * ROW, INK, ALONE), plate(x + col - big, TOP, big, 2 * ROW, YELLOW, ALONE), plate(x, middle, col, board + window, INK, ALONE)]
    up = lambda ms, easing: move(ms, col, window, dy=window * 3.75, easing=easing)

    save(file, overlay_id, title, f'Bingo and Iron Man beside a {ratio} game on the left of a 16:9 stream. Against a friend: both names with the rounds won, the board or both rosters, and your friend\'s running game. '
         'Alone: your name, your board or roster, and your character. It shows only while you play Bingo or Iron Man.',
         inGame=scene(
             layer('Rounds won', *rounds), layer('Rounds won, plate', plate(x + name, TOP, SCORE, 2 * ROW, YELLOW, [*FRIEND, *ROUNDS])),
             layer('How far each is, one round', *steps), layer('How far each is, plate', plate(x + name, TOP, SCORE, 2 * ROW, YELLOW, FRIEND)),
             layer('Best of', put(text, 'Best of', x + half, 1, half - 14, 12, font=NAMES, color=CREAM, align=RIGHT, vis=[*FRIEND, *ROUNDS]),
                   put(said, 'MatchBestOf', x + col - 13, 1, 8, 12, font=NAMES, color=YELLOW, align=RIGHT, vis=[*FRIEND, *ROUNDS])),
             layer('How far each is', *bars), layer('Names', *names), layer('Names, plates', *plates),
             layer('Winner of the match', *winner, put(text, 'wins the match', x + 4, TOP + 26, name - 8, 15, font=NAMES, color=INK, align=LEFT, vis=over, vis_in=after(300))),
             layer('Winner of the match, plate', plate(x, TOP, name, 2 * ROW, YELLOW, over, **under(name, 2 * ROW))),
             layer('Winner of the round', *won),
             layer("Your friend's game", el('MinigameFriendLiveGame', x, low, col, window, background=GROUND, data={'stageBehind': True}, vis=[*FRIEND, *on('Minigame Friend Playing')], vis_in=up(420, 'cubicOut'), vis_out=up(220, 'cubicIn'))),
             layer('Between the characters', put(text, 'vs', x + half - 20, low + window // 2 - 14, 40, 30, font=NAMES, color=CREAM, shadow=(4, 3, 1, INK), data={'textStroke': {'size': 3, 'color': INK}}, vis=[*FRIEND, *NO_GAME])),
             layer('Both characters', *faces), layer('Both characters, plates', *behind),
             layer('Bingo board', put(own, 'BingoBoard', x, middle, col, board, vis=BINGO)),
             layer('Both rosters', *rosters), layer('Both rosters, plates', *halves),
             layer('Bingo', word('Bingo', BINGO)), layer('Bingo, plate', plate(x, 0, col, TOP, NIGHT, BINGO)),
             layer('Iron Man', word('Iron Man', IRON)), layer('Iron Man, plate', plate(x, 0, col, TOP, NIGHT, IRON)),
             layer('Alone', *alone), layer('Alone, plates', *alone_plates),
             into=anim('fly', 420, 'cubicOut', x=320), out=anim('fade', 200, 'sineIn'), stagger=10))

minigames('Minigames.json', 'minigames', 'Minigames (4:3 game)', '4:3', 128, 102)
minigames('Minigames 73x60.json', 'minigames-73-60', 'Minigames (73:60 game)', '73:60', 162, 96)
