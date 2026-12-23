"""Generates demo-overlays/Tournament.json: a tournament's screens with words and numbers from start.gg.
Between sets: the top 8. Before a set: who plays, their seeds and what they did against each other.
In game: names, seeds and score in the corners. After the set: the result, and an upset.
Every line is made of small elements, and what is only there now and then has a condition ("start.gg ...").
One look everywhere: Froggi's own dark red and cream halves, yellow for what counts right now."""
import json, pathlib, random, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import ANIM_NONE, FADE_IN, FADE_OUT, POP_IN, item, no_overlaps, on

random.seed(41)
ROOT = pathlib.Path(__file__).resolve().parent.parent
IDS = {m[1]: int(m[2]) for m in re.finditer(r'^\s*(\w+)\s*=\s*(\d+)', (ROOT / 'frontend/src/lib/models/constants/customElement.ts').read_text(), re.M)}

INK, CREAM, YELLOW = '#450d21ff', '#fbf0e5ff', '#f9c22eff'
QUIET = {INK: '#d3b1b0ff', CREAM: '#7f5660ff'}  # small words on dark red, on cream
LINE = '#c4acaaff'
LEFT, RIGHT, CENTER = 'justify-start', 'justify-end', 'justify-center'
NAMES, TEXT = 'Melee', 'A-OTF Folk Pro M'
STANDINGS, SET, UPSET, LEADS, MET = (on(f'start.gg {name}') for name in ('Standings', 'Set', 'Upset', 'Lower Seed Leads', 'Played Before'))
NEVER_MET = SET + [{'start.gg Played Before': 2}]

def el(name, x, y, w, h, *, font=TEXT, row=None, bold=0, **more):
    data = {**more.pop('data', {}), 'font': {'family': font}, **({'row': row} if row else {}),
            **({'textStroke': {'size': bold, 'color': more['color']}} if bold else {})}
    return item(IDS[name], x, y, w, h, data=data, **{'rounded': '', **more})

def text(words, *box, **more):
    return el('CustomString', *box, string=words, **more)

def box(x, y, w, h, color, **more):
    return el('CustomBox', x, y, w, h, background=color, **more)

def after(delay, animation=FADE_IN):
    return {**animation, 'options': {**animation['options'], 'delay': delay}}

def layer(title, *items):
    return {'title': title, 'items': list(items), 'preview': True, 'id': None}

def scene(*layers, active=True, fallback='menu'):
    for i, one in enumerate(layers):
        one['index'] = i
    fade = {'options': {'delay': 0, 'duration': 250, 'easing': 'sineOut', 'start': 0, 'x': 0, 'y': 0}, 'type': 'fade'}
    return {
        'active': active, 'fallback': fallback, 'layers': list(layers), 'font': {'family': TEXT},
        'animation': {'duration': 250, 'in': fade, 'out': fade, 'layerRenderDelay': 0},
        'background': {'color': '#000000', 'customImage': {}, 'image': {}, 'opacity': 100, 'type': 'None', 'animation': {'in': ANIM_NONE, 'out': ANIM_NONE}},
    }

# ── Between sets: the top 8 ─────────────────────────────────────────────────────────────────────
SPLIT, TOP, ROW = 184, 22, 33

def place(n):
    y = TOP + (n - 1) * ROW
    look = dict(vis=STANDINGS, vis_in=after(80 * n), color=INK)
    quiet = {**look, 'color': INK if n == 1 else QUIET[CREAM]}
    return [
        el('TournamentStandingsPlace', 194, y + 6, 28, 21, row=n, bold=1, **look),
        el('TournamentStandingsName', 232, y + 7, 172, 19, row=n, align=LEFT, **look),
        el('TournamentStandingsRecord', 408, y + 10, 44, 13, row=n, **quiet),
        el('TournamentStandingsSeed', 462, y + 10, 34, 13, row=n, **quiet),
    ]

top_8 = scene(
    layer('Tournament',
          el('TournamentName', 16, 92, 154, 36, font=NAMES, color=CREAM, align=LEFT, vis=STANDINGS),
          el('TournamentEvent', 16, 132, 154, 16, color=YELLOW, align=LEFT, vis=STANDINGS),
          el('TournamentEntrants', 16, 230, 154, 26, bold=1, color=CREAM, align=LEFT, vis=STANDINGS),
          text('entrants', 16, 258, 154, 12, color=QUIET[INK], align=LEFT, vis=STANDINGS)),
    layer('Top 8', text('Sets', 408, 9, 44, 9, color=QUIET[CREAM], vis=STANDINGS), text('Seed', 462, 9, 34, 9, color=QUIET[CREAM], vis=STANDINGS),
          *[one for n in range(1, 9) for one in place(n)]),
    layer('First place', box(SPLIT, TOP, 512 - SPLIT, ROW, YELLOW, vis=STANDINGS)),
    layer('Lines', *[box(196, TOP + n * ROW, 300, 1, LINE, vis=STANDINGS) for n in range(2, 8)]),
    layer('Halves', box(0, 0, SPLIT, 288, INK, vis=STANDINGS), box(SPLIT, 0, 512 - SPLIT, 288, CREAM, vis=STANDINGS)),
)

# ── Two halves: Player 1 on dark red, Player 2 on cream ─────────────────────────────────────────
HALVES = layer('Halves', box(0, 0, 256, 288, INK), box(256, 0, 256, 288, CREAM))
ROUND = [layer('Round', el('StrikeRound', 184, 6, 144, 13, color=INK, vis=SET)), layer('Round: background', box(172, 0, 168, 25, YELLOW, rounded='rounded-b-md', vis=SET))]

def people(name_1, name_2):
    return layer('Players',
                 el(name_1, 18, 34, 220, 42, font=NAMES, color=CREAM, align=LEFT), el(name_2, 274, 34, 220, 42, font=NAMES, color=INK, align=RIGHT),
                 text('Seed', 18, 80, 24, 14, color=QUIET[INK], align=LEFT, vis=SET), el('TournamentPlayer1Seed', 45, 80, 24, 14, color=CREAM, align=LEFT, vis=SET),
                 text('Seed', 446, 80, 24, 14, color=QUIET[CREAM], align=RIGHT, vis=SET), el('TournamentPlayer2Seed', 473, 80, 21, 14, color=INK, align=LEFT, vis=SET))

# ── Before a set: who plays, and what they did against each other ───────────────────────────────
def earlier(n):
    y = 190 + (n - 1) * 32
    look = dict(row=n, vis=MET, vis_in=after(150 * n))
    return [
        el('TournamentEarlierSetTournament', 164, y, 126, 13, color=INK, align=LEFT, **look),
        el('TournamentEarlierSetRound', 164, y + 14, 126, 10, color=QUIET[CREAM], align=LEFT, **look),
        el('TournamentEarlierSetScore', 302, y + 3, 46, 18, color=INK, align=RIGHT, bold=1, **look),
    ]

next_set = scene(
    *ROUND,
    people('StrikePlayer1Name', 'StrikePlayer2Name'),
    layer('Head to head',
          text('Head to head', 196, 116, 120, 11, color=INK, vis=MET),
          el('TournamentPlayer1HeadToHead', 186, 130, 54, 44, bold=2, color=INK, align=RIGHT, vis=MET),
          text('-', 244, 130, 24, 44, bold=2, color=INK, vis=MET),
          el('TournamentPlayer2HeadToHead', 272, 130, 54, 44, bold=2, color=INK, align=LEFT, vis=MET),
          *[one for n in (1, 2, 3) for one in earlier(n)]),
    layer('First meeting', text('First meeting', 176, 136, 160, 20, color=INK, vis=NEVER_MET)),
    layer('Lines', *[box(164, 217 + n * 32, 184, 1, LINE, vis=MET) for n in (0, 1)]),
    layer('Card', box(152, 110, 208, 68, YELLOW, vis=MET), box(152, 178, 208, 110, CREAM, vis=MET)),
    layer('Card: first meeting', box(152, 124, 208, 44, YELLOW, vis=NEVER_MET)),
    layer('Characters',
          el('StrikePlayer1Character', 8, 112, 140, 176, fit='contain', vis=on('Strike Player 1 Character Selected'), data={'assetPack': 'builtin-render-left'}),
          el('StrikePlayer2Character', 364, 112, 140, 176, fit='contain', vis=on('Strike Player 2 Character Selected'), data={'assetPack': 'builtin-render-right'})),
    HALVES,
)

# ── In game: the two upper corners, the timer keeps its place ───────────────────────────────────
in_game = scene(
    layer('Players',
          el('MatchPlayer1Tag', 8, 12, 82, 14, color=CREAM, align=LEFT), el('MatchPlayer2Tag', 422, 12, 82, 14, color=INK, align=RIGHT),
          text('Seed', 92, 14, 18, 10, color=QUIET[INK], align=RIGHT, vis=SET), el('TournamentPlayer1Seed', 112, 14, 14, 10, color=QUIET[INK], align=LEFT, vis=SET),
          text('Seed', 387, 14, 17, 10, color=QUIET[CREAM], align=RIGHT, vis=SET), el('TournamentPlayer2Seed', 406, 14, 14, 10, color=QUIET[CREAM], align=LEFT, vis=SET),
          el('MatchPlayer1Score', 130, 10, 20, 18, bold=1, color=INK), el('MatchPlayer2Score', 362, 10, 20, 18, bold=1, color=INK)),
    layer('Lower seed leads', text('Lower seed leads', 212, 42, 88, 9, color=INK, vis=LEADS)),
    layer('Lower seed leads: background', box(204, 39, 104, 15, YELLOW, rounded='rounded-md', vis=LEADS, vis_in=POP_IN)),
    layer('Round and tournament', el('StrikeRound', 8, 33, 92, 9, color=INK, align=LEFT, vis=SET), el('TournamentName', 412, 33, 92, 9, color=CREAM, align=RIGHT, vis=SET)),
    layer('Score', box(128, 8, 24, 22, YELLOW), box(360, 8, 24, 22, YELLOW)),
    layer('Plates', box(0, 8, 128, 22, INK), box(384, 8, 128, 22, CREAM),
          box(0, 30, 108, 15, CREAM, vis=SET), box(404, 30, 108, 15, INK, vis=SET)),
)

# ── After the set: the result ───────────────────────────────────────────────────────────────────
WON = [on(f'Post Game Player {p} Win') for p in (1, 2)]
result = scene(
    *ROUND,
    people('MatchPlayer1Tag', 'MatchPlayer2Tag'),
    layer('Upset', text('Upset!', 160, 218, 192, 40, font=NAMES, color=INK, vis=UPSET, vis_in=after(500, POP_IN))),
    layer('Upset: background', box(152, 210, 208, 56, YELLOW, vis=UPSET, vis_in=after(350))),
    layer('Score',
          el('MatchPlayer1Score', 156, 116, 96, 76, bold=2, color=INK, vis=WON[0]), el('MatchPlayer1Score', 156, 116, 96, 76, bold=2, color=QUIET[INK], vis=[{'Post Game Player 1 Win': 2}]),
          el('MatchPlayer2Score', 260, 116, 96, 76, bold=2, color=INK, vis=WON[1]), el('MatchPlayer2Score', 260, 116, 96, 76, bold=2, color=QUIET[CREAM], vis=[{'Post Game Player 2 Win': 2}])),
    layer('Winner', box(152, 110, 104, 88, YELLOW, vis=WON[0]), box(256, 110, 104, 88, YELLOW, vis=WON[1])),
    layer('Characters',
          el('InGamePlayer1Character', 8, 112, 140, 176, fit='contain', data={'assetPack': 'builtin-render-left'}),
          el('InGamePlayer2Character', 364, 112, 140, 176, fit='contain', data={'assetPack': 'builtin-render-right'})),
    HALVES,
)

overlay = {
    'isDemo': True,
    'description': 'A tournament with start.gg, made of small elements you can move and restyle. Between sets: the top 8 with their sets and seeds. Before a set: who plays, their seeds and how often they beat each other. In game: names, seeds and score in the corners. After the set: the result, with a banner when the lower seed won. The banner and the head to head are only there when start.gg has something to say (Shown when: start.gg).',
    'froggiVersion': '2.0.0-beta.100', 'id': 'startgg', 'aspectRatio': {'width': 16, 'height': 9}, 'title': 'Tournament (start.gg)',
    'waitingForDolphin': scene(active=False), 'menu': top_8, 'strikePhase': next_set, 'inGame': in_game,
    'postGame': scene(active=False, fallback='inGame'), 'postSet': result, 'rankChange': scene(active=False),
}
json.dump(no_overlaps(overlay), open(ROOT / 'demo-overlays' / 'Tournament.json', 'w'), indent=2, ensure_ascii=False)
print({name: sum(len(one['items']) for one in part['layers']) for name, part in overlay.items() if isinstance(part, dict) and 'layers' in part}, 'elements')
