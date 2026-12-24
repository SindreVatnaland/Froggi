"""Generates the three overlays about Slippi ranked, for the player who streams: Rank Card - Inject.json (the moment after a
ranked set, drawn into the game; Rank - Inject.json is the older small one for the same moment, made in the editor), RankPreview.json (a card with the rank) and SessionRankTracker.json (a tall card for the session).
What Froggi sends after a set: first the new rank beside the old one, 3 seconds later the new one takes the old one's place. Only in
between it knows the difference and who won ("Match Won"). So the difference stands on a plate that goes into the rating as it starts
to count, and what belongs to a won set is there early, under a plate, and gets a long way out (HOLD). A plate steps aside by playing
its way in with a delay: until then it can't be seen. "Has no rank" can't be asked for either: that look lies under the plates too."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

LAND, HOLD = 1300, 8000  # when a better rank lands (the rating has counted by then), and how long it stays marked
AT_ONCE = anim('fade', 0)
WIPE = anim('slide', 220, 'cubicInOut')
RANKED = on('Rank Stats Pre Update', 'Rank Stats Post Update')
WON, LOST = [{'Rank Stats Match Won': 1}], [{'Rank Stats Match Won': 2}]
STAYS = dict(vis=WON, vis_in=AT_ONCE, vis_out=after(HOLD, anim('fade', 400)))
COUNT = react(animation=anim('count', 900, 'cubicOut', delay=200))
ROSE = react(when='increase', animation=after(300, STAMP))
FELL = react(when='increase', animation=after(300, anim('fade', 500)))

def rank(x, y, w, h, icon, line, news, *without):
    """The rank on its plate: picture and name. A better one is announced on yellow while the rating counts, then it lands and its name
    stays marked for a while. A worse one only fades in. `without` = what stands here when there is no rank."""
    def shown(name, *place, vis=(), **more):
        lands = after(LAND, anim('scale', 460, 'backOut', start=2.2)), after(600, anim('fade', 700))
        return [el(name, *place, vis=[{'Post Game Current Player Win': toggle}, *vis], vis_in=AT_ONCE, vis_out=AT_ONCE, react_to=react(animation=land), **more) for toggle, land in zip((1, 2), lands)]
    icons = shown('SlippiRankCurrentPlayerRankIcon', *icon, fit='contain', vis=RANKED)
    names = shown('SlippiRankCurrentPlayerRankText', x + 10, line[0], w - 20, line[1], font=NAMES, color=INK)
    aside = lambda out, back: react(icons[0]['id'], animation=back, out=out)
    cut = line[0] - y  # the picture's part of the plate, the name has the rest
    return [layer('Rank icon', *icons), layer('Rank name', *names),
            layer('Rank plate', box(x, y, w, cut, CREAM, vis=RANKED, react_to=aside(after(60, WIPE), after(LAND - 160, WIPE))),
                  box(x, y + cut, w, h - cut, CREAM, vis=RANKED, react_to=aside(anim('slide', 80), after(HOLD, anim('fade', 400))))),
            layer('Rank up', *(text(word, x + 8, top, w - 16, size, font=NAMES, color=INK, **STAYS) for word, top, size in news)),
            layer('Behind "Rank up"', box(x, y, w, h, YELLOW, **STAYS)),
            layer('Without a rank', *(text(word, x + 8, top, w - 16, size, font=NAMES, color=INK) for word, top, size in without)), layer('Behind the plate', box(x, y, w, h, CREAM))]

def difference(x, y, w, h, up, size):
    """What the set was worth, on a plate that goes into the rating when it counts. A lost set leaves quietly."""
    word = lambda **more: said('SlippiRankChangeRatingDifference', x + 4, y + (h - size) // 2, w - 8, size, font=NAMES, vis_out=AT_ONCE, **more)
    return [layer('What the set was worth', word(color=INK, vis=WON, vis_in=after(160, STAMP)), word(color=CREAM, vis=LOST, vis_in=after(200, anim('fade', 300)))),
            layer('Behind what the set was worth', box(x, y, w, h, YELLOW, vis=WON, vis_in=move(320, w, h, dy=h * 3.75), vis_out=move(260, w, h, dy=-up * 3.75, easing='cubicIn')),
                  box(x, y, w, h, NIGHT, vis=LOST, vis_in=anim('fade', 300), vis_out=anim('fade', 300)))]

def numbers(x, y, w, h, rating, record, small, *without):
    """The rating, wins and losses. `without` = what stands here when there is no rank."""
    half, (top, size) = w // 2, record
    return [layer('Rating', said('SlippiRankCurrentPlayerRating', x + 8, rating[0], w - 16, rating[1], font=NAMES, color=CREAM, react_to=COUNT, vis=RANKED)),
            layer('Wins and losses', *(said(f'SlippiRankCurrentPlayer{name}', x + 8 + i * (half - 8), top, half - 8, size, font=NAMES, color=CREAM, react_to=trigger, vis=RANKED) for i, (name, trigger) in enumerate((('Wins', ROSE), ('Losses', FELL))))),
            layer('Words under wins and losses', *(text(word, x + 8 + i * (half - 8), small[0], half - 8, small[1], color=QUIET[INK], bold=0.6, vis=RANKED) for i, word in enumerate(('wins', 'losses')))),
            layer('Behind the numbers', box(x, y, w, h, INK, vis=RANKED)),
            layer('Numbers without a rank', *(text(word, x + 8, at, w - 16, high, font=NAMES, color=CREAM) for word, at, high in without))]

# After a ranked set, over the dimmed game. A narrow game crops the sides of a 16:9 overlay, so everything stands in the middle.
random.seed(21)
x, w = 152, 208
save('Rank Card - Inject.json', 'rank-change-card-inject', 'Rank Change Card - Inject', 'Your rank after a ranked set, for a few seconds over the dimmed game: what the set was worth, your new rating and your rank. Made to be shown inside the game.',
     **{s: off(s) for s in SCENES if s != 'rankChange'},
     rankChange=scene(
         *difference(x, 226, w, 62, 74, 58), *rank(x, 0, w, 152, (x + 46, 4, 116, 112), (116, 32), [('Rank up', 50, 52)], ('?', 40, 76)),
         *numbers(x, 152, w, 136, (152, 78), (224, 44), (262, 20), ('Slippi', 166, 56), ('ranked', 216, 56)),
         layer('Column', box(x, 0, w, 288, INK)), layer('Dimmed game', box(0, 0, 512, 288, '#2a0714a6')),
         into=anim('fly', 480, 'cubicOut', y=-900), out=anim('fly', 260, 'cubicIn', y=-500), stagger=25))

# The rank as a card, for any corner of a stream: badge left, numbers right.
random.seed(22)
b = 212
save('RankPreview.json', 'rank-preview', 'Rank', 'Your Slippi rank, rating, wins and losses on one card, always there: in the menus, while you play and after a game. Make it as small as you like and put it in any corner of your stream.',
     menu=scene(
         *difference(b, 172, 512 - b, 116, 90, 104), *rank(0, 0, b, 288, (16, 14, 180, 200), (222, 42), [('Rank', 40, 88), ('up', 118, 88)], ('?', 60, 150)),
         layer('Connect code', said('SlippiRankCurrentPlayerConnectCode', b + 12, 14, 512 - b - 24, 34, color=QUIET[INK], bold=0.6)),
         *numbers(b, 0, 512 - b, 288, (40, 132), (172, 70), (232, 38), ('Slippi', 60, 88), ('ranked', 138, 88)),
         layer('Card', box(0, 0, 512, 288, INK)),
         into=anim('fly', 420, 'cubicOut', x=-320), stagger=25))

# The session as a tall card. A unit is 2.1 px wide and 6.7 px high here, so edges stand on every third one.
random.seed(23)
PLUS, MINUS = [{'Session Positive Net Rating': 1}], [{'Session Positive Net Rating': 2}]
turn = dict(vis_in=anim('fade', 200), vis_out=AT_ONCE)
save('SessionRankTracker.json', 'session-win-loss', 'Session Win/Loss', 'Your ranked session on a tall card: sets won and lost, how much your rating has changed, and the rank and rating you have now.', ratio=(9, 16),
     menu=scene(
         layer('Title', text('This session', 20, 1, 472, 26, font=NAMES, color=CREAM)),
         layer('Wins and losses', *(said(f'Session{name}', 10 + 256 * i, 26, 236, 64, font=NAMES, color=color, react_to=react(when='increase', animation=how)) for i, (name, color, how) in enumerate((('Wins', INK, STAMP), ('Losses', CREAM, anim('fade', 500)))))),
         layer('Words under wins and losses', *(text(word, 10 + 256 * i, 81, 236, 16, color=color, bold=0.6) for i, (word, color) in enumerate((('wins', QUIET[CREAM]), ('losses', QUIET[INK]))))),
         layer('Change of the rating', *(said('SessionRating', 20, 98, 472, 50, font=NAMES, color=color, vis=when, react_to=react(animation=after(200, STAMP)), **turn) for color, when in ((INK, PLUS), (CREAM, MINUS)))),
         layer('Word under the change', *(text('rating', 20, 140, 472, 14, color=color, bold=0.6, vis=when, **turn) for color, when in ((INK, PLUS), (QUIET[NIGHT], MINUS)))),
         layer('A session that goes down', box(0, 99, 512, 57, NIGHT, vis=MINUS, **turn)),
         layer('Rating', said('SlippiRankCurrentPlayerRating', 20, 246, 472, 34, font=NAMES, color=INK, react_to=COUNT, vis=RANKED)),
         *rank(0, 156, 512, 132, (156, 165, 200, 51), (222, 20), [('Rank up', 177, 28)], ('?', 166, 50), ('Slippi ranked', 249, 27)),
         layer('Plates', box(0, 27, 256, 72, CREAM), box(0, 99, 512, 57, YELLOW)),
         layer('Card', box(0, 0, 512, 288, INK)),
         into=anim('fly', 420, 'cubicOut', x=-320), stagger=25))
