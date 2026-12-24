"""Shared helpers for the demo-overlay generators (gen-*-demo.py): build overlay items in the same
JSON shape the editor saves, with visibility conditions and payload fields."""
import json, pathlib, random, re, string

def nid(prefix='ss'):
    return prefix + ''.join(random.choice(string.ascii_lowercase + string.digits) for _ in range(7))

ANIM_NONE = {"options": {"delay": 0, "duration": 0, "easing": "", "start": 0, "x": 0, "y": 0}, "type": "none"}
FADE_IN = {"options": {"delay": 0, "duration": 150, "easing": "sineOut", "start": 0, "x": 0, "y": 0}, "type": "fade"}
FADE_OUT = {"options": {"delay": 0, "duration": 150, "easing": "sineIn", "start": 0, "x": 0, "y": 0}, "type": "fade"}
# State colour boxes "jump" in: scale from 80% with a slight overshoot (backOut) while fading in.
POP_IN = {"options": {"delay": 0, "duration": 260, "easing": "backOut", "start": 0.8, "x": 0, "y": 0}, "type": "scale"}

def item(element_id, x, y, w, h, *, string='', vis=None, background='#00000000', color='#ffffffff',
         border=None, rounded='rounded-md', fit='cover', align='justify-center', stroke=0, vis_in=None, data=None, opacity=1):
    i = nid()
    bw = f"{border[0]}rem solid" if border else "0rem solid"
    return {
        "512": {"fixed": True, "resizable": True, "draggable": True, "customDragger": False, "customResizer": True,
                "min": {"w": 1, "h": 1}, "max": {"y": 511, "h": 513}, "w": w, "h": h, "x": x, "y": y, "id": i},
        "elementId": element_id, "id": i,
        "data": {
            "advancedStyling": False,
            "animationTrigger": {"in": ANIM_NONE, "out": ANIM_NONE, "selectedOptions": {}},
            "class": {"rounded": rounded, "alignment": align},
            "css": {"background": background, "borderLeft": bw, "borderRight": bw, "borderTop": bw, "borderBottom": bw,
                    "borderColor": border[1] if border else "#ffffffff", "color": color, "opacity": opacity,
                    "fill": "#ff000000", "stroke": "#ff000000", "strokeWidth": 3, "fillOpacity": 1},
            "description": "", "percent": {"startColor": "#ffffff", "endColor": "#6f1622"}, "font": {"family": "default"},
            "image": {"objectFit": fit},
            "visibility": {"in": vis_in or FADE_IN, "out": FADE_OUT, "selectedOptions": vis or []},
            "shadow": {"x": 0, "y": 0, "spread": 0, "color": "#000000ff"},
            "string": string,
            "textStroke": {"size": stroke, "color": "#000000ff"},
            "transform": {"rotate": 0, "scale": "1, 1", "translate": {"x": 0, "y": 0}},
            **(data or {}),
        },
    }

def on(*options):            # one group: any of these true
    return [{o: 1 for o in options}]


def _overlap(a, b):
    a, b = a['512'], b['512']
    return a['x'] < b['x'] + b['w'] and b['x'] < a['x'] + a['w'] and a['y'] < b['y'] + b['h'] and b['y'] < a['y'] + a['h']

def split_overlaps(layers):
    """Elements that overlap never share a layer (Froggi refuses it): each layer is split into stacked layers,
    keeping the draw order (an item drawn later in a layer sits above the ones it covers; layer 0 = on top)."""
    out = []
    for layer in layers:
        level = []
        for i, it in enumerate(layer['items']):
            level.append(1 + max((level[j] for j in range(i) if _overlap(layer['items'][j], it)), default=-1))
        top = max(level, default=0)
        for lv in range(top, -1, -1):
            title = layer.get('title', '')
            if lv < top:
                title = f"{title}, behind" if top == 1 else f"{title}, {top - lv + 1}"
            out.append({**layer, 'title': title, 'items': [it for it, l in zip(layer['items'], level) if l == lv]})
    for i, l in enumerate(out):
        l['index'] = i
    return out

def no_overlaps(overlay):
    """split_overlaps on every scene of an overlay (call right before writing the JSON)."""
    for scene in overlay.values():
        if isinstance(scene, dict) and 'layers' in scene:
            scene['layers'] = split_overlaps(scene['layers'])
    return overlay

# ── The look all shipped overlays share ─────────────────────────────────────────────────────────
# Froggi's dark red and cream, yellow for what counts right now. Names and big numbers in the font of Froggi's HUD
# overlays (close to the damage numbers in the game), small words in Melee's menu font. Sizes in grid units: 512 x 288 is the whole picture, one unit = 3.75 px at 1080p.
# A text box is 1.5 times as high as its letters (line height), so 12 is the smallest box a phone can still read.
INK, NIGHT, CREAM, YELLOW = '#450d21ff', '#2a0714ff', '#fbf0e5ff', '#f9c22eff'
QUIET = {INK: '#d3b1b0ff', NIGHT: '#d3b1b0ff', CREAM: '#7f5660ff'}  # small words, by what is behind them
LINE = '#c4acaaff'
CLEAR = '#00000000'
# What Melee calls a team's color: the light one for lines, the dark one behind characters.
TEAM_COLORS = {'Red': ('#e23c43ff', '#7d1424ff'), 'Blue': ('#4a86f0ff', '#1b2f6bff'), 'Green': ('#3fb566ff', '#174a2bff')}
LEFT, RIGHT, CENTER = 'justify-start', 'justify-end', 'justify-center'
NAMES, TEXT = 'Roboto Bold Italic', 'A-OTF Folk Pro M'
HIGH = {'Roboto Bold Italic': 0.01}  # how much too high a font draws its letters, as a part of the box's height (the others: 0.075)
RUNNING, NOT_RUNNING = [{'Game Running': 1, 'Game Paused': 1}], [{'Game Running': 2}, {'Game Paused': 2}]

ROOT = pathlib.Path(__file__).resolve().parent.parent
IDS = {m[1]: int(m[2]) for m in re.finditer(r'^\s*(\w+)\s*=\s*(\d+)', (ROOT / 'frontend/src/lib/models/constants/customElement.ts').read_text(), re.M)}

def anim(kind, ms, easing='cubicOut', *, delay=0, start=0, x=0, y=0):
    return {'options': {'delay': delay, 'duration': ms, 'easing': easing, 'start': start, 'x': x, 'y': y}, 'type': kind}

def after(delay, animation=FADE_IN):
    return {**animation, 'options': {**animation['options'], 'delay': delay}}

def move(ms, w, h, *, dx=0, dy=0, easing='cubicOut', delay=0):
    """Fly by so many real pixels (at 1080p). Froggi measures a flight by the element's own size, so a small one hardly moves."""
    scale = (w * 3.75) / 1920 if w >= h else (h * 3.75) / 1080
    return anim('fly', ms, easing, delay=delay, x=round(dx / scale), y=round(dy / scale))

def react(source='self', when='change', animation=None, out=None):
    """Plays when an element (itself, or another one's id) shows something new."""
    return {'in': animation or anim('scale', 420, 'backOut', start=1.6), 'out': out or ANIM_NONE, 'selectedOptions': {}, 'elementTriggers': [{'source': source, 'when': when}]}

def el(name, x, y, w, h, *, font=TEXT, slot=None, row=None, bold=0, react_to=None, shadow=None, vis_out=None, crop=None, **more):
    """One element. bold = an outline in the text's own color, crop = which part of a picture stays when it is cut ('50% 0' = its top)."""
    data = {**more.pop('data', {}), 'font': {'family': font}, **({'playerSlot': slot} if slot else {}), **({'row': row} if row else {}),
            **({'textStroke': {'size': bold, 'color': more.get('color', '#ffffffff')}} if bold else {}),
            **({'animationTrigger': react_to} if react_to else {}),
            **({'shadow': {'x': shadow[0], 'y': shadow[1], 'spread': shadow[2], 'color': shadow[3]}} if shadow else {})}
    one = item(IDS[name], x, y, w, h, data=data, **{'rounded': '', **more})
    if vis_out:
        one['data']['visibility'] = {**one['data']['visibility'], 'out': vis_out}
    if crop:
        one['data']['advancedStyling'], one['data']['css']['customImage'] = True, f'object-position: {crop};'
    return one

def said(name, x, y, w, h, **more):
    """A text element whose letters sit in the middle of this box: fonts draw them a little too high.
    A name that changes comes in again, because Froggi fits a text into its box only when it comes: the next one may be longer."""
    if re.search(r'(Tag|Name|ConnectCode|Event|Round)$', name):
        more = {'react_to': react(animation=anim('fade', 200)), **more}
    return el(name, x, max(0, y + round(h * HIGH.get(more.get('font', TEXT), 0.075))), w, h, **more)

def text(words, *box, **more):
    return said('CustomString', *box, string=words, **more)

def box(x, y, w, h, color, **more):
    return el('CustomBox', x, y, w, h, background=color, **more)

def closeup(name, side, *place, **more):
    """A character from the chest up, looking to the middle. As wide as its plate (0.8 to 1.4 times its height), or an arm ends in the air."""
    return el(name, *place, fit='crop', data={'assetPack': f'builtin-render-{"left" if side == 1 else "right"}'}, **more)

def fighters(side, x, y, w, h, first, partner=None, singles={'Doubles Game': 2}, doubles={'Doubles Game': 1}, vis=(), **more):
    """One close-up, or a team's two above each other. `partner` = the second player's element where it has one of its own (in stage striking)."""
    second = dict(name=partner) if partner else dict(name=first, slot=f't{side}p2')
    half = h // 2
    return [closeup(first, side, x, y, w, h, vis=[*vis, singles], **more), closeup(first, side, x, y, w, half, vis=[*vis, doubles], **more),
            closeup(second.pop('name'), side, x, y + half, w, half, vis=[*vis, doubles], **second, **more),
            box(x, y + half - 1, w, 2, NIGHT, vis=[*vis, doubles])]

def layer(title, *items):
    return {'title': title, 'items': list(items), 'preview': True, 'id': None}

# ── One on one around the game ─────────────────────────────────────────────────────────────────
# A 4:3 game in the middle leaves a column of 64 on each side, Melee's own 73:60 leaves 81: what stands in 64 fits both.
COLUMN = 64
BESIDE = anim('fly automatic', 420, delay=-400)  # how the columns come in, each from its own side
STAMP = anim('scale', 420, 'backOut', start=1.7)
KNOWN = 400  # ms after a game until Froggi knows who won it: before that the winner of the game before it stands there

def columns(line, seed=0, words=()):
    """The layers of the two columns beside a game: character, name, score, and the stages a player has won on (a row per game).
    `seed` = the height of a line under the name, `words` = the caller's own elements, `line` = where the stages end."""
    names, won, scores, plates, stages, people, crests, back = ([] for _ in range(8))
    face, name, score = 80, 20, 46
    top = face + name + seed + score
    row = (line - top) // 5
    for p in (1, 2):
        x, plate, ink = (0, INK, CREAM) if p == 1 else (512 - COLUMN, CREAM, INK)
        out = -240 if p == 1 else 240
        people += fighters(p, x, 0, COLUMN, face, 'InGamePlayer1Character' if p == 1 else 'InGamePlayer2Character', react_to=react(animation=move(380, COLUMN, face, dx=out)))
        winner = [*on(f'Post Game Player {p} Win'), *NOT_RUNNING]
        won.append(box(x, face, COLUMN, name, YELLOW, vis=winner, vis_in=move(420, COLUMN, name, dx=out, delay=KNOWN)))
        for where, color, look in ((names, ink, {}), (won, INK, dict(vis=winner, vis_in=after(KNOWN)))):
            where += [said(tag, x + 3, face + 2, COLUMN - 6, name - 3, font=NAMES, color=color, **{**look, 'vis': [*look.get('vis', ()), {'Doubles Game': doubles}]}) for tag, doubles in ((f'MatchPlayer{p}Tag', 2), (f'Team{p}Name', 1))]
        plates.append(box(x, top - score, COLUMN, score, YELLOW))
        scores.append(said(f'CurrentSetGameRecentPlayer{p}Score', x, top - score - 4, COLUMN, score + 10, font=NAMES, color=INK, react_to=react(when='increase', animation=STAMP)))
        for n in range(5):
            stages.append(el(f'CurrentSetGame{n + 1}Stage', x, top + n * row + 2, COLUMN, row - 2, fit='cover', vis=on(f'Post Game {n + 1} Summary Player {p} Win'), vis_in=move(420, COLUMN, row, dx=out, delay=500)))
        crests.append(el(f'InGamePlayer{p}CharacterSeriesSymbol', x + 4, line - 2 * row, 56, 2 * row, fit='contain', opacity=0.1, data={'colorOverlay': {'enabled': True, 'color': ink[:7], 'strength': 100}}))
        back.append(box(x, 0, COLUMN, 288, plate))
    return [layer('Score', *scores), layer('Winner of the game', *won), layer('Names', *names), *([layer('Words', *words)] if words else []), layer('Stages won', *stages), layer('Score, plates', *plates),
            layer('Characters, or your cameras on top', *people), layer('Emblems', *crests), layer('Columns', *back)]

SCENES = ('waitingForDolphin', 'menu', 'inGame', 'postGame', 'postSet', 'rankChange', 'strikePhase')

def scene(*layers, into=None, out=None, stagger=0, active=True, fallback='menu', background=None):
    for i, one in enumerate(layers):
        one['index'] = i
    fade = anim('fade', 250, 'sineOut')
    return {
        'active': active, 'fallback': fallback, 'layers': list(layers), 'font': {'family': TEXT},
        'animation': {'duration': 250, 'in': into or fade, 'out': out or fade, 'layerRenderDelay': stagger},
        'background': background or {'color': '#000000', 'customImage': {}, 'image': {}, 'opacity': 100, 'type': 'None', 'animation': {'in': ANIM_NONE, 'out': ANIM_NONE}},
    }

def off(fallback):
    """A scene without a look of its own: it shows another one, or nothing (fallback = its own name)."""
    return scene(active=False, fallback=fallback)

def save(file, overlay_id, title, description, ratio=(16, 9), version='2.0.0-beta.102', **scenes):
    first = next(iter(scenes))
    overlay = {'isDemo': True, 'id': overlay_id, 'title': title, 'description': description, 'froggiVersion': version,
               'aspectRatio': {'width': ratio[0], 'height': ratio[1]}, **{name: scenes.get(name) or off(first) for name in SCENES}}
    (ROOT / 'demo-overlays' / file).write_text(json.dumps(no_overlaps(overlay), indent=2, ensure_ascii=False) + '\n')
    print(file, sum(len(l['items']) for s in SCENES for l in overlay[s]['layers']), 'elements')
