import fs from 'fs';
import { canDrawInGame as drawsInGame } from '../../../frontend/src/lib/utils/inGame';

/** The computer Froggi runs on, for everything an AI is told about what works here. */
const NAMES: Partial<Record<NodeJS.Platform, string>> = { win32: 'Windows', darwin: 'macOS', linux: 'Linux' };
/** What this Linux calls itself: "SteamOS", "Ubuntu 24.04.1 LTS". */
const linuxName = (file = '/etc/os-release') => {
	try {
		return /^PRETTY_NAME="?([^"\n]{1,30})/m.exec(fs.readFileSync(file, 'utf8'))?.[1];
	} catch {
		return undefined;
	}
};
/** Their system folders are read-only, and an update takes away what somebody put there: an AI has to know before it says how to install something (user, 2026-12-28). */
const READ_ONLY = /steamos|bazzite/i;
export const computerName = (platform = process.platform, linux = platform === 'linux' ? linuxName() : undefined) => {
	const locked = linux && READ_ONLY.exec(linux)?.[0];
	return `${NAMES[platform] ?? platform}${locked ? ` (${locked}, read-only: install as Flatpak, AppImage or in ~)` : linux ? ` (${linux})` : ''}`;
};

export const canDrawInGame = (platform: NodeJS.Platform = process.platform) => drawsInGame(platform);

const LIMITS = 'Only for looking, no clicks or typing. All injected overlays share the shape of the first one; a narrower window cuts off the sides. The minigame elements show what runs in Minigames.';
const LINUX_LIMITS = `${LIMITS} On Linux it is a see-through window that lies on the game's picture and follows it, in a window and in full screen. It goes away while another program is in front of the game. The desktop has to show see-through windows: KDE and GNOME do, others need a compositor (picom). On a Steam Deck in Desktop Mode, not in Gaming Mode. OBS that captures only the game's window doesn't get it: for the stream add the overlay in OBS too (obs_add_overlay_browser_source).`;

/** How to answer "can I have … inside the game?" here: what to do, or why not and what works instead. */
export const inGameHelp = (platform = process.platform) =>
	canDrawInGame(platform)
		? {
				supported: true,
				steps: [
					'Ask one thing first (instead of the shape): do they play full screen with black bars beside the picture, or does the game fill the window? Twitch chat and get_app_status has no Twitch name: ask for the channel in the same message.',
					'create_overlay. Black bars: the shape of the monitor, mostly 16:9. The game fills the window: 73:60, or 16:9 when they play widescreen Melee.',
					'add_overlay_element in scene "inGame": BingoBoard (9000), the Iron Man rosters (9011, 9012), the friend\'s live game (9019), or a Web page element (3001) for chat and alerts. Twitch chat: the jChat address in explain_topic {topicId: "overlay-embed-url"}.',
					'Place: with black bars, on the left one unless they say otherwise. On a 16:9 overlay these are x 0 to 81 and 431 to 512 beside Melee\'s own 73:60 picture, x 0 to 64 and 448 to 512 beside 4:3. Without bars: a top corner. Never over the percents at the bottom. A Bingo board fits its text to any box: on a bar make it as wide as the bar and higher than wide, and say that 25 tiles are small there (9 or 16 are easier to read, or a bigger board in a corner).',
					'To keep it up in the menus and between games too: configure_overlay_scene for menu, postGame, postSet, rankChange and strikePhase with active: false, fallback: "inGame".',
					'Look at it with capture_overlay_screenshot, show it with show_overlay_preview, then set_overlay_injection enabled: true. Its answer says whether it is in the game now or appears when the game starts. It stays until that game window closes: offer set_auto_inject, which brings it back every time.',
				],
				limits: platform === 'linux' ? LINUX_LIMITS : LIMITS,
			}
		: {
				supported: false,
				why: `Froggi can draw inside the game window on Windows and Linux. This computer runs ${computerName(platform)}, so nothing can be placed inside the game here, whatever the settings say.`,
				offerInstead: [
					'For the player: in a small window beside the game. Bingo and Iron Man: at the bottom of the Minigames page, "Open window" at "Game preview". Twitch chat: link https://www.twitch.tv/popout/<channel>/chat?popout= (only the chat, in their browser).',
					'On their phone or a second screen, best when they play full screen: the "QR code" beside "Open window" (Bingo and Iron Man), or the Twitch app for the chat.',
					'For the stream, over the game: the board alone is obs_add_overlay_browser_source with minigame (no overlay needed), anything else an overlay with it (create_overlay, then obs_add_overlay_browser_source). OBS has to be open.',
				],
			};
