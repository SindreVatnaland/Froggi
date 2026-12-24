"""Generates Score.json: a one on one with the game in the middle of a 16:9 stream. Everything stands in the two columns beside
the game, so nothing covers it: character (or a camera), name, score and the stages each player has won on."""
import pathlib, random, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from demo_overlay_lib import *  # noqa: F401,F403

random.seed(31)
quiet = lambda behind: dict(color=QUIET[behind], bold=0.6)
save('Score.json', 'scoreboard', 'Score', 'Names, score and characters in the columns beside a 4:3 or 73:60 game in the middle of the stream, and the stages each player has won on. '
     'Your cameras (240 x 300 at 1080p) can stand on the characters.',
     inGame=scene(
         *columns(270, words=[text('Best of', 6, 272, 36, 13, align=RIGHT, **quiet(INK)), said('MatchBestOf', 45, 272, 12, 13, align=LEFT, **quiet(INK)), said('StrikeRound', 451, 272, 58, 13, **quiet(CREAM))]),
         into=BESIDE, out=anim('fade', 200, 'sineIn'), stagger=30))
