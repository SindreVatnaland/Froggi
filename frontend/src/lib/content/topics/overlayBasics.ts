import type { ContentTopic } from '../types';

export const overlayBasicsTopics: ContentTopic[] = [
	{
		id: 'overlay-controller-conditions',
		title: 'Show an element while a button is held (controller conditions)',
		category: 'overlays',
		summary: 'Shown when → Controller: show any element only while Player 1, Player 2 or you hold a button, press L/R, or push a stick in a direction.',
		blocks: [
			{
				type: 'list',
				text: 'Per player (Current Player, Player 1, Player 2):',
				items: [
					'Buttons: A, B, X, Y, Z, Start and the D-pad directions: on while held.',
					'L and R: pressed a little (past the dead zone), pressed all the way, and clicked (the digital click at the bottom).',
					'Stick and C-Stick: Up, Down, Left and Right, past the dead zone only, so a resting stick never counts. Diagonals turn on both directions (up-right = Up + Right).',
					'Works in a game, and in menus when Froggi reads the controller from Dolphin.',
					'The controller elements already show presses themselves. These conditions are for other elements (a text, an image, a callout).',
					'To see L or R click: Add element → "L click" or "R click". It lights up at the click only, and its "Shape" is a circle or a shoulder button. "L trigger" and "R trigger" are bars that show how far it is pressed.',
				],
			},
		],
	},
	{
		id: 'overlay-value-conditions',
		title: 'Show an element by one of your own values',
		category: 'overlays',
		summary: 'Shown when → Your values: an element is there only while one of your values (Stream → Automation → Values) says so, like "Season wins is higher than 10".',
		blocks: [
			{
				type: 'list',
				text: 'How it works:',
				items: [
					'Select the element, then Shown when → Add a condition → Your values. Click a value: the condition takes it as it is now. Under it, pick the check and type what to compare with.',
					'Checks: is, is not, contains, starts with, is higher than, is at least, is lower than, is at most, is empty. Upper and lower case are the same. A second click on the value turns the condition around (no), a third takes it away.',
					'What you compare with can be another value: {{shared.Goal}}.',
					'Under "Ready-made" are the ones Froggi keeps: your rating, wins today, win streak and more.',
					'This is how a flow shows and hides something on stream: the flow saves a value ("Set text" or "Calculate" with "Share with all flows"), and the element asks for it. It changes at once, in OBS too.',
				],
			},
		],
	},
	{
		id: 'overlay-animation-triggers',
		title: 'Animation triggers (replay an animation when something changes)',
		category: 'overlays',
		summary: 'An element can replay an animation when it (or another element of the scene) changes what it shows, or on a game event such as taking damage. One element can have several animations, each with its own triggers.',
		blocks: [
			{
				type: 'list',
				text: 'How it works (the element\'s settings → Animations):',
				items: [
					'Element triggers: "This element changes" (or another element of the same scene): changes, increases or decreases. Increases/decreases compare the first number shown, e.g. a percent popping when it goes back to 0% on respawn. Works for every element: win chance, fight and edge stats, characters, video (fires on a new highlight reel, not every clip).',
					'Appearing never counts: when an element shows up (scene switch, visibility condition) the scene animation / visibility animation plays, not the trigger.',
					'Game event triggers stay: e.g. "Player 1 takes damage" makes a character render shake on damage, plus stock loss, countdown, techniques and stage striking events.',
					'Animation 1, 2 and more: each animation has its own in/out and its own triggers, and they can play together (a pop on the element\'s own change + a shake on damage). A trigger can be used by one animation of the element only.',
					'New elements start with "This element changes". Nothing happens until you pick an animation type.',
					'Count (numbers): pick "Count (numbers)" as the In animation and the number counts from the old value to the new one over the duration, with the easing you choose, e.g. a percent going from 42% to 57%. It only counts when both values are plain numbers (decimals, 1,500 and a trailing % are fine); text just switches. "Percent Number" elements show the percent without the %.',
					'Problems are marked in the editor: an element pointing at something that does not exist, like a Media element or a "Text from a flow" whose name no enabled flow uses, an image without a file, or a trigger watching a deleted element (e.g. after importing someone\'s overlay), gets a red outline, and what is wrong stands under its layer in the Layers panel and at the top of its settings. An image whose file is gone or damaged stays empty on stream; in the editor the browser\'s sign of a broken picture stands there. Is it only a flow that is switched off? Then "Turn on" is right beside it.',
					'Older overlays keep working: old "value changed" triggers (tag, score, rating, rank, session…) are hidden in the picker; where the element itself shows that value they were converted to "This element changes", anywhere else they stay, marked "(old)".',
				],
			},
		],
	},
	{
		id: 'win-chance',
		title: 'Win chance (game and set)',
		category: 'overlays',
		summary: 'Win chance elements show how likely Player 1 / Player 2 (doubles: their team) are to win this game and the set, estimated from stocks and percent.',
		blocks: [
			{
				type: 'list',
				text: 'How it is estimated:',
				items: [
					'Remaining life per side = stocks left minus how far into the current stock it is: percent ÷ the percent THAT player loses stocks at, their average death percent over the set\'s games (starts at 120% and moves to their own average as they lose stocks). Doubles add the teammates together.',
					'Game chance = life² ÷ (life² + opponent life²). Squaring makes a lead count for more than a plain ratio. Empty when no game runs.',
					'Timer: as the clock runs down, the game chance leans toward whoever would win on time (more stocks, then lower percent). How fast it leans depends on how long stocks have lasted this set (avg seconds per stock; 40 s until a few stocks are taken). A stock lead that can\'t be erased in time, even if the leader self-destructed every stock after this one (5 s each), is a 100% win.',
					'Set chance = this game\'s chance combined with the set score and the best-of, every later game counted as 50/50. In a match of Bingo or Iron Man it is the chance to win the match: by the rounds, and by how far each is in this one.',
					'It is a quick estimate from what is on screen. It does not know characters, skill or stage. Flows have it too: "Player 1 win chance" ({{state.odds.game.1}}) and "Player 1 set win chance" ({{state.odds.set.1}}) in percent, plus {{state.odds.secondsLeft}} and {{state.odds.stockSeconds.avg}} / .min / .max / .count.',
				],
			},
		],
	},
	{
		id: 'overlay-doubles',
		title: 'Doubles overlays and live fight stats',
		category: 'overlays',
		summary: 'Every element works in doubles: show any of the four players, team names, team stocks and live fight stats.',
		blocks: [
			{
				type: 'list',
				text: 'How doubles works:',
				items: [
					'Team 1 is the team with the lowest port in the set\'s first game (color doesn\'t matter) and keeps its place for the whole set, even when teams swap colors. Within a team the lower port is Player 1. Wrong way round? Tournament dashboard → "Edit set" → "Swap sides", or in doubles "More for this set" → "Swap its players" for one team. Names, score, overlays and the striking phones follow. When loading replays there, pick which team is Team 1 before loading.',
					'Team names: typed on the dashboard (or at Start set), else "Tag & Tag" when both players have a tag, else Team 1 / Team 2. In doubles, Start set also takes each player\'s tag: overlays and the phones use them for the whole set.',
					'Player elements are listed once in "Add element" (Player HUD, Controller, Slippi rank…). "Player" in the element\'s settings → Content picks who it shows: you, Player 1 (team 1\'s first player), Player 2 (team 2\'s first player), or a team\'s second player (Player 3 and Player 4 in the layer list and in flows). Only the players the element exists for are listed.',
					'Add element → "Teams and ports": team names (typed on the dashboard, else the players\' tags), team stocks, your and the other team, port numbers, and fight stats. In singles a team is that one player.',
					'Shown when → Teams: the game is doubles, what a team\'s second player is doing (stocks, alive, combo, off stage), a team has a player left, and a team\'s stocks together. The conditions of Player 1 and Player 2 are the first player of team 1 and team 2.',
					'Teammates on the same character: the higher port is drawn a bit lighter, so viewers can tell them apart.',
					'Demo overlays "Doubles (4:3 game)" and "Doubles (73:60 game)": the game on the right; on the left both teams with a place for a camera (put your camera above the overlay in OBS, else the two characters fill it), the name and the set score; along the bottom of the game percent, stocks and names, teams side by side.',
				],
			},
			{
				type: 'list',
				text: 'Fight stats (live, singles and doubles, per game and for the whole set):',
				items: [
					'Damage dealt: percent dealt to opponents (hits on a teammate don\'t count).',
					'KOs: credited to whoever hit the player last.',
					'Avg KO %: on average, at what percent this player KOs opponents.',
					'Avg death %: on average, at what percent this player dies (self-destructs included).',
					'Team versions add up both players; in singles a team is just that player.',
					'Only what counts is in it: when both jump off to settle a tie on the last stock, the stats start with that stock, live and after the game.',
					'Edgeguards count on the opponent (doubles: the other team\'s first player) and are there when a game has ended.',
				],
			},
		],
	},
	{
		id: 'design-an-overlay',
		title: 'Design a good overlay, step by step',
		category: 'overlays',
		summary: 'The choices behind a good overlay, in their order and with the reasons: what it is for, what goes on it, where, how it looks, what moves, and how to check it. Also how an AI goes through them with somebody.',
		blocks: [
			{
				type: 'paragraph',
				text: 'A good overlay tells somebody who looks for one second who plays, who is ahead and what just happened. The choices come in this order because each one decides the next. Colors and effects come late on purpose: the right things in the right places look good in plain colors too, never the other way around.',
			},
			{
				type: 'list',
				text: '1. What is it for?',
				items: [
					'One scene, one job: the start of a match, the game itself, the result, the break. Froggi changes the scene by itself, so none of them has to hold everything.',
					'Where it is seen decides the sizes. Many people watch a stream on a phone: what matters must be readable there. On a TV or a second screen, one number may fill everything.',
					'What does the game show already? Melee draws its own percents, stocks and timer: leave their places free, and don\'t show them a second time. Only a HUD of your own has them too, with Melee\'s switched off.',
				],
			},
			{
				type: 'list',
				text: '2. What goes on it?',
				items: [
					'List everything, then rank it: one thing is the biggest, two or three are normal, the rest is small or stays out. When everything is big, nothing is.',
					'In a game: percents first, then stocks, then names and score. Rank, won stages and controllers are extras.',
					'What is only true for a moment is only there for that moment: the versus screen until GO, the radar while somebody is off the stage, a lost stock for a second.',
				],
			},
			{
				type: 'list',
				text: '3. Where does it go?',
				items: [
					'Melee\'s picture is 4:3 or 73:60 and stands in the middle of a 16:9 stream. The black sides beside it are free: names, score, won stages, controllers, chat.',
					'A webcam needs more room than one side has. Put the game at the right edge of the stream: that gives one wide column, with the webcam at the top and names and score under it. In doubles four players fit there.',
					'Nothing lies half on the black side and half on the game: that looks like a mistake. On the game stands only what belongs to the fight, at its edges: percents, stocks, timer, radar.',
					'Player 1 is on the left and Player 2 on the right, mirrored and equally large. Then people compare the two without reading.',
					'What is looked at all the time stands close to the middle: percents and stocks. What is looked at now and then stands further out: controllers, stages.',
					'What belongs together stands close together, with the same gap everywhere. A larger gap says that something new begins.',
				],
			},
			{
				type: 'list',
				text: '4. How does it look?',
				items: [
					'One font in two or three sizes. Froggi\'s standard is Roboto Bold Italic, for names as well as numbers: thick enough to be read over a moving game.',
					'A dark ground, light text and one strong color. Red, blue, yellow and green are the ports\' colors in Melee: they say who is who and are no decoration.',
					'Text over the stage needs a ground, a dark box that lets a little through, or a thick outline: a stage is bright in one moment and dark in the next.',
					'Big characters are close-ups that look at each other, their heads equally high. A whole body gets small, and its feet end in the air.',
				],
			},
			{
				type: 'list',
				text: '5. What moves?',
				items: [
					'Something moves because something happened: a hit, a lost stock, a point. What moves all the time isn\'t noticed any more.',
					'Short, a quarter to half a second, and from the side it belongs to: Player 1 from the left, Player 2 from the right.',
				],
			},
			{
				type: 'list',
				text: '6. Is it good?',
				items: [
					'Look at it in a real game and at several moments: before GO, after a hit, above 100 percent, on the last stock.',
					'Try a long name and three digits. Look at it as small as on a phone.',
					'Take one thing away. If nobody misses it, leave it out.',
					'Change one thing at a time and look again. The first version is never the last one.',
				],
			},
			{
				type: 'list',
				text: 'Going through it with somebody, as their AI:',
				items: [
					'Ask one short question at a time, and only what you can\'t see or decide yourself: what it is for, what must be on it, which look. Three questions at most before the first version is there.',
					'A look is easier to pick than to describe: show two or three versions that really differ (preview_overlay_options) and say in a few words what each one is good at.',
					'Build the first version small and complete: the right things in the right places. Say in one sentence why the most important one is where it is.',
					'Look at it once before you show it: capture_overlay_screenshot, at the moments that matter (atSeconds -1 is READY). Put right what you see in one go. Then show_overlay_preview.',
					'Then name the one thing you would change next, and ask what they would change. What they decide and why goes into the overlay\'s aiNote.',
				],
			},
		],
	},
	{
		id: 'overlay-structure',
		title: 'How an overlay is built: scenes, layers, elements',
		category: 'overlays',
		summary: 'An overlay has one scene per game state (menu, in-game, post-game, etc.), each scene has stacked layers, and each layer holds elements placed on a grid.',
		blocks: [
			{
				type: 'paragraph',
				text: 'One overlay = one set of scenes, one per game state Froggi tracks: Waiting, Menu, In game, Post game, Post set, Rank change and Stage striking. Froggi shows the matching scene by itself as the game state changes.',
			},
			{
				type: 'paragraph',
				text: 'Each scene has one or more layers (stacked, like in Photoshop), and each layer holds elements: text, images, stat displays, timers and more. Give a layer a name in the Layers panel so you find it again. Elements snap to a grid, so they stay aligned and scale cleanly with the overlay\'s aspect ratio.',
			},
			{
				type: 'list',
				text: 'Common element types:',
				items: [
					'Static content: custom text, images (or a short MP4/WebM video, which plays muted on a loop, handy for animated backgrounds), boxes/shapes. The overlay in OBS loads its images and videos ahead of time: the scene on screen first (a thin bar at the top shows progress), then the rest, so scene changes don\'t pop in.',
					'Live Slippi data: player name/tag, rank, rating, stocks, percent, character, stage',
					'Rank prediction: what a win and a loss do to the rating ("+18.5", "-9.9"), and the rating and rank after it, for you, Player 1 and Player 2. They come about a second after a ranked match begins, stay for the set and are empty in every other match. Shown when → Rank prediction → "The rating at stake is known" is for the box and the words around them.',
					'Something for one kind of match: Shown when → Game mode has ranked, unranked and direct.',
					'The set so far: the score, its statistics, and every game that is over ("Game 1" to "Game 5" and "Last game") with its stage, score, characters and stocks left. They stay while the next game runs, so a HUD can show them.',
					'The game itself, drawn as it happens: "Live camera" follows the players, "Player radar" shows the whole stage, with a dot for each player in the color of their port (in doubles their team) or, with Content → Players on "Characters", with the characters and their items. "Highlight replay" plays the best moments again: Content → "Camera" follows the players or shows the whole stage. Content → "Blurred stage behind" fills the box behind the game with the stage\'s own picture, soft and dark: on for new elements, off = see-through. A radar has no such switch: put a Stage element with some blur on the layer below it. Content → "Stage" is the color of the stage\'s lines. What a player holds, throws and does (a blaster, a boomerang, thunder, flames) has that player\'s color: the port\'s, in teams the team\'s. So does the explosion when they die. For orange fire and yellow thunder choose "Own colors" under Content → "Items and effects" in the element\'s settings.',
					'Minigames: the Bingo board, Iron Man rosters, how far you and your friend are, and your friend\'s live game (minigames-on-stream)',
					'Your rating as a graph',
					'A text always fills its box: pull the corner for a larger one',
					'Custom styling per element: colors, borders, fonts, letter spacing (below 0 = tighter), capitals, opacity, blur, shadows, animations for how it enters/exits',
				],
			},
		],
	},
	{
		id: 'overlay-editor',
		title: 'The overlay editor: where everything is',
		category: 'overlays',
		summary: 'Layers on the left, the canvas in the middle, settings on the right. Every change is saved as you make it.',
		blocks: [
			{
				type: 'list',
				text: 'What is where (Stream → Overlays → your overlay → Edit):',
				items: [
					'Top: back to Overlays, the overlay\'s name, Undo, Redo, Export (a .froggi file) and Add to OBS.',
					'Left, Layers: "New layer", and per layer an eye that shows or hides it while you edit, its name, a menu (Move up, Move down, Select all, Paste, Duplicate, Delete, and "What is this layer for?" when the AI wrote it down) and its elements as a list. "Add element" at the bottom puts the element you choose on the canvas at once; its search finds an element by name, the closest first.',
					'"Only this layer" above the layers: the canvas shows the selected layer alone, and only its elements can be clicked. It follows what you select, here or in the list.',
					'"Live preview": a small window with the whole overlay as viewers see it, while a sample game is played behind it (Singles or Doubles, with made-up players). Every change is in it at once. Its buttons go to a moment: Start, Stock lost, Last stock, Game end (the last five seconds, then Post game and Post set), Rank up and Rank down. A click on a scene\'s tab goes to that scene. Move it by its title, fold it away with its arrow, and "Live preview" under the canvas brings it back. The sample game is only in there: never in OBS, on other devices, in flows or in your statistics.',
					'Middle: the scenes as tabs (a dot = the scene has elements), and the canvas with all layers. Under it: "Run replay" plays your latest replay through all of Froggi, as if it was live: every overlay, the scenes and OBS follow, "Background" puts a game picture or your own behind it, only while you edit, and "Open on another screen".',
					'Right, with an element selected: its settings in groups that fold (Content, Text, Image, Controller, Box, Turn and flip, Opacity, blur and shadow, Shown when, Animations, Own CSS), and Change (into another kind of element), Duplicate, Delete, Save style and Use saved style.',
					'"Blur" is a slider on every element, under "Opacity, blur and shadow", and on the scene\'s background picture, under Background. A picture, video or web page keeps sharp edges; text and shapes get soft ones. A blurred picture with sharp text on a layer above it reads well.',
					'Right, with nothing selected: the scene\'s settings (Show this scene, Font, Background, Animations) and the overlay\'s name. A click on the tab of the scene you are in brings them back. With "Show this scene" off, "Show instead" says what is on stream at that time: another scene, or nothing. Point at the tab of such a scene to read which.',
					'Right, with a line of a start.gg list selected, under Content: "Rows" and "Columns" make the whole list longer, shorter or wider in the place it has.',
					'Both side panels fold away for a bigger canvas.',
					'It also opens in a browser on another computer, with the host password (overlay-editor-elsewhere).',
				],
			},
			{
				type: 'paragraph',
				text: 'See all overlays in action: on Stream → Overlays, "Sample game" (Off, Singles, Doubles) plays the sample game in every picture and in the window of each overlay. The bar at the bottom then goes to its moments. What is live stays as it is.',
			},
			{
				type: 'list',
				text: 'On the canvas:',
				items: [
					'Click an element to select it, drag it to move it, pull its corner to resize it.',
					'Select several: press on an empty place, on the canvas or beside it, and pull a frame. Everything it touches on the selected layer is selected when you let go, and it shows while you pull. Shift + click adds or takes away one, here or in the list, Shift with the frame adds to what was selected, and Ctrl or Cmd + A takes the whole layer ("Select all" in the layer\'s menu too).',
					'Drag one of several and all move, with the same distances, and they stop together at the edge. Escape while you hold them puts them back. An element that comes onto another one of its layer goes on a layer above when you let go, one or several: it has a dashed line and the words say so before.',
					'With several selected the right side shows how many, Align (left, center, right, top, middle, bottom), Equal gaps (from three on), Move to layer, Cut, Copy, Duplicate and Delete. A button that would put them on top of each other on one layer is off. Duplicate keeps how they stand. Each is one Undo.',
					'Ctrl or Cmd + C copies, X cuts, V pastes: on the selected layer, in another scene, or in another overlay. What you paste stands in the same spot, on a free layer if something is there, with its pictures and fonts. Ctrl or Cmd + D makes a duplicate beside it.',
					'Right click: Cut, Copy, Paste, Move to layer, Duplicate, Delete. "Paste earlier" has the last ten things you cut or copied, with a picture, also after a restart.',
					'Elements of Froggi\'s examples can be copied into your own overlays.',
					'Arrow keys move it by one step, Shift + arrow keys resize it, Delete removes it, Esc lets go of it.',
					'Ctrl or Cmd + Z undoes, with Shift it redoes.',
				],
			},
		],
	},
	{
		id: 'overlay-asset-packs',
		title: 'Character asset packs (custom stock icons, portraits, renders)',
		category: 'overlays',
		summary: 'Overlays → Asset packs holds sets of character images, one per character and skin. The "Character" element shows the player\'s character and skin from the pack you pick.',
		blocks: [
			{
				type: 'list',
				text: 'How it works:',
				items: [
					'Built-in packs: Default stock icons (the default), portraits, and renders (left/right). They never change, so you can always go back to them. "Duplicate" gives you a copy to work on, and "New pack" starts an empty one.',
					'In a copy you change only what you want: a picture, or a character\'s frame. Everything else stays Froggi\'s. Take a picture away with its X, or press "Use Froggi\'s" on a frame, and Froggi\'s own is back. Then pick the copy in your overlay: Character element, "Pictures".',
					'Close-ups: head and shoulders, every character equally big. A tall element shows more of the body, and a small character larger. A new Character element shows them; "Show" in its settings switches to the whole picture. In your own pack or a copy, click a character to move its frame or change its size: all overlays with that pack follow, and the picture itself is never changed. Or ask the AI: "Crop my characters so they fit, like Froggi\'s own." It looks at every picture and costume and suggests frames. The pack\'s page shows each character before and after: use them, dismiss them, or ask for changes.',
					'A custom pack has a slot for every Melee character and each of its skins (costumes), e.g. Fox: 0 Default, 1 Red, 2 Blue, 3 Green. Click a slot to upload (PNG, JPG, GIF or WebP; images over 1024px are downsampled), or "Import folder" with <characterId>/<skinId>.png files.',
					'In a new pack, skin 0 is required. A missing skin shows that character\'s skin 0; a missing character shows the pack\'s built-in fallback (chosen under "Missing characters use").',
					'In the editor, add the Character element (Player 1 / Player 2 / Current Player HUD) and pick the pack in its settings → Content. For stock icons, use it once per stock with "Player 1 has 1 stock or more" (2, 3, 4) under Shown when.',
				],
			},
			{
				type: 'paragraph',
				text: 'Sharing: "Export .froggi" on a pack saves it as a file, and "Import .froggi" on the Asset packs page brings one in. Exporting an overlay (.froggi) includes every custom pack it uses; importing restores them. An identical pack already on this computer is reused, a different one with the same id is added as a copy so your edits are never overwritten. Old .json overlay files still import.',
			},
		],
	},
	{
		id: 'overlay-injection',
		title: 'Overlays inside the game window',
		category: 'overlays',
		summary: 'On Windows and Linux, Froggi draws your overlays right inside the game window.',
		blocks: [
			{
				type: 'list',
				items: [
					'The Bingo board or your Iron Man characters, while you play.',
					'Twitch chat, alerts or what is playing, without a second monitor.',
					'Your own percent, stocks and set score, or a whole new HUD.',
					'It follows the game window, also in full screen, and comes back every time the game starts.',
				],
			},
		],
	},
	{
		id: 'show-inside-the-game',
		title: 'How to show the Bingo board, Twitch chat or anything else inside the game',
		category: 'overlays',
		summary: 'Windows and Linux: make an overlay with it and turn on "Show inside the game". On macOS it goes over the game on stream, in a window beside the game or on your phone.',
		blocks: [
			{
				type: 'list',
				text: 'On Windows and Linux:',
				items: [
					'Ask the AI, for example "Put the Bingo board inside my game", or do it yourself: make an overlay in the shape of your game window and add what you want to see to its "In game" scene. The Bingo board, Iron Man and your friend\'s live game are under Minigames, a web page like Twitch chat is the Web page element.',
					'Click the overlay on the Overlays page and turn on "Show inside the game". It appears at once when the game is running, otherwise as soon as it starts. A game Froggi doesn\'t find is added once under Settings → Game. Froggi asks once whether it should come back every time; without that it goes off when the game closes. Settings → In the game changes it.',
					'Best place: full screen on a wide monitor, Melee leaves black bars to the left and right. A board or chat there covers nothing.',
				],
			},
			{
				type: 'list',
				text: 'Good to know:',
				items: [
					'It is only for looking: nothing in it can be clicked or typed in.',
					'It fills the height of the game window and is centered. A narrower window cuts off the sides, so give the overlay the shape of the window. With several overlays the first one decides the shape.',
					'The Bingo board and Iron Man show the game that runs in Minigames.',
					'OBS may record it together with the game: look at your preview before you add the same overlay in OBS too.',
				],
			},
			{
				type: 'list',
				text: 'On Linux:',
				items: [
					'It is a see-through window that lies on the game\'s picture and follows it, in a window and in full screen. Clicks go to the game.',
					'It goes away while another program is in front of the game, and comes back with the game.',
					'The desktop has to show see-through windows. KDE and GNOME do.',
					'Steam Deck: in Desktop Mode.',
					'OBS that captures only the game\'s window doesn\'t record it: add the overlay in OBS too.',
				],
			},
			{
				type: 'list',
				text: 'On macOS nothing can be drawn inside the game window. Instead:',
				items: [
					'On stream it looks the same: add the overlay in OBS, on top of the game.',
					'For yourself: at the bottom of the Minigames page, "Open window" at "Game preview" is a small window beside the game, and "Another device" gives a QR code and the address for your phone or another screen. Twitch chat has a window of its own: https://www.twitch.tv/popout/<channel>/chat?popout=',
				],
			},
		],
	},
	{
		id: 'overlay-deleted-restore',
		title: 'Deleting and restoring overlays',
		category: 'overlays',
		summary: 'Deleting an overlay moves it to Deleted overlays, where it can be previewed, restored, or permanently deleted.',
		blocks: [
			{
				type: 'paragraph',
				text: 'Deleting an overlay does not remove it right away. It moves to the Deleted overlays page (Overlays → "Deleted (n)", shown once something is deleted) with the time it was deleted. Click it there to preview it, then Restore it or Delete permanently. Permanent delete removes the overlay and its uploaded images/fonts and cannot be undone. The AI assistant can move an overlay to Deleted (after you confirm) and restore it, but can never permanently delete one.',
			},
		],
	},
	{
		id: 'overlay-undo-history',
		title: 'Undo, redo and the edit history',
		category: 'overlays',
		summary: 'The editor has Undo / Redo at the top (or Ctrl + Z and Ctrl + Shift + Z, Cmd on a Mac): one step takes back one change, with all elements it touched, in the scene you are editing.',
		blocks: [
			{
				type: 'list',
				text: 'How it works:',
				items: [
					'Froggi records every element change (added, moved, resized, restyled, deleted, changed into another element) and every layer change (added, deleted, renamed, reordered), yours and the AI assistant\'s.',
					'One undo step = everything that was changed together: a deleted layer comes back with its elements, and a list goes back to the rows it had. Undo works in the scene you are editing.',
					'Undo goes back strictly in order and never erases anything: the change is marked as undone, and the undo itself is recorded (who and when). So is every redo. Redo brings back what you undid, oldest first, until you make a new edit; after that the undone changes stay in the history but can\'t be redone.',
					'Scene settings (background, font, scene animation) and overlay settings (title, aspect ratio) are not in the history.',
					'The history stays on this computer: it is not in exported .froggi files or copies, and it is removed when the overlay is permanently deleted. Demo overlays have none (they are read-only).',
					'The AI assistant can read the history (it sees which changes you made or undid since it last worked on the overlay, and how big they were) and undo in the same order and the same steps as you, or back to a given change. It asks before undoing yours.',
				],
			},
		],
	},
	{
		id: 'overlay-one-click-vs-manual',
		title: 'One-click templates vs. building from scratch',
		category: 'overlays',
		summary: 'Demo overlays give you a ready-made HUD to copy and tweak; building from scratch gives full control over every element and scene.',
		blocks: [
			{
				type: 'paragraph',
				text: 'Froggi ships demo overlays you can copy and customize instead of starting blank, the fastest path to a working stream overlay. Building from scratch means adding scenes/layers/elements one at a time and wiring up which Slippi data each element shows; more setup, but full control over the exact look.',
			},
			{
				type: 'paragraph',
				text: 'Melee is a 4:3 picture (73:60 in Dolphin\'s own shape), and so the demos for a 16:9 stream leave the middle to the game: "Score" and "Tournament (start.gg)" fill the columns beside it, in the doubles ones the game stands on the right, and in "Minigames" on the left. In OBS, put the game at full height in the same place. "HUD" lies on the game itself, in any of these shapes and in widescreen. "Game and set stats", "Highlights", "Stage striking" and "Top 8 (start.gg)" fill the whole picture between games. "Rank" is a small card for any corner, in every scene; "Rank Change - Inject" and "Rank Change Card - Inject" show only after a ranked set.',
			},
		],
	},
	{
		id: 'overlay-other-screens',
		title: 'An overlay on a phone, a tablet or a TV',
		category: 'overlays',
		summary: 'Anything with a browser can show an overlay, not only OBS: a phone beside you, a tablet, a TV or a projector at the venue. It follows the game by itself, as on stream.',
		blocks: [
			{
				type: 'list',
				text: 'How to open one:',
				items: [
					'Stream → Overlays → press the overlay → "Get link". "On this network" is for a screen on the same Wi-Fi, "From anywhere" for one somewhere else (Tailscale or ngrok; with both on you choose "Permanent" or "Temporary").',
					'A phone or tablet scans the QR code there. On a TV or projector, open the address in its browser.',
					'The Minigames page has the same under "Another device": the Bingo board or the Iron Man lists on a phone beside you.',
				],
			},
			{
				type: 'list',
				text: 'What to expect:',
				items: [
					'It keeps its shape, as large as fits, on a dark ground. In OBS it fills the source and stays see-through.',
					'An overlay for each screen works best: one player\'s stats per TV, your character and percent on the phone. For a phone held upright choose "Vertical" (9:16) under "New overlay".',
					'All screens show the same scene at the same moment: during a game, after it, between sets.',
				],
			},
		],
	},
	{
		id: 'overlay-embed-url',
		title: 'Any web page in an overlay (chat, alerts, widgets)',
		category: 'overlays',
		summary: 'The "Web page" element (CustomBoxIframe, 3001) shows any URL inside an overlay, in OBS or injected into the game: Twitch chat, sub/follow alerts, a now-playing widget, a scoreboard from another tool.',
		blocks: [
			{
				type: 'list',
				text: 'How to use it:',
				items: [
					'Add the Web page element and paste the address in its settings → Content → Web page (AI: payload.url). It is display-only: viewers cannot click into it. "Zoom" below it makes the page bigger or smaller (AI: payload.zoom, 100 = as in an OBS source of that size).',
					'Twitch chat: https://giambaj.it/twitch/jchat/v2/?channel=<channel>&size=1 (jChat, a free chat page made for OBS: no background, big outlined text, new messages at the bottom). A box about as wide as a black bar beside the game is enough. Twitch\'s own chat page shows a cookie notice nobody can close in an overlay.',
					'Alerts (subs, follows, donations): paste the alert-box URL from StreamElements / Streamlabs, the same URL you would give OBS. Keep it private: it identifies your account.',
					'Inside the game window, to read chat or see alerts while playing: Windows and Linux, see "show-inside-the-game".',
				],
			},
			{
				type: 'note',
				text: 'Audio: in OBS, an embed plays through the browser source (tick "Control audio via OBS" to mix it). When injected, sound from the embed plays from Froggi itself on the default audio device (not through the game), without a click. OBS picks it up with the desktop audio. Its level is set per app in the OS volume mixer (Froggi), not in OBS; suggest one test alert.',
			},
			{
				type: 'note',
				text: 'Silence one page: the element\'s switch "Sound" under Content (AI: payload.sound false) turns off the sound of this page only, in Froggi, in the editor and inside the game. The page goes on: alerts still show, a video still plays, other pages keep their sound. In OBS and on other devices the page plays in a browser that Froggi can\'t silence: there use OBS → the overlay\'s source → "Control audio via OBS", then its mute button in the Audio Mixer (it silences the whole overlay). For one page alone in OBS, give it an overlay and a source of its own.',
			},
		],
	},
];
