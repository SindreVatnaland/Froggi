import { AT_THE_COMPUTER, PHONE_PAGES } from '../../utils/pages';
import type { ContentTopic } from '../types';

export const remoteAccessTopics: ContentTopic[] = [
	{
		id: 'remote-access-why',
		title: 'Why you need Tailscale or ngrok',
		category: 'remote-access',
		summary: 'Froggi normally only listens on your local network. Tailscale or ngrok expose it so your phone (from elsewhere) or somebody else can reach it. Minigames need neither.',
		blocks: [
			{
				type: 'paragraph',
				text: 'By default Froggi is only reachable on your local network. Anything that needs to reach it from outside (remote OBS control, watching your live overlay from your phone on cell data, stage striking for a tournament set) needs one of these two tunnels turned on first. Minigames do not: a friend joins by a short code, and the two computers connect directly.',
			},
		],
	},
	{
		id: 'remote-tournament-control',
		title: 'Remote tournament control',
		category: 'remote-access',
		summary: 'Start sets, act for a player, fix the score and switch OBS scenes from your phone. Players strike on their own phones.',
		blocks: [
			{
				type: 'list',
				items: [
					'Open the Tournament dashboard on your phone: the phone icon in Froggi\'s sidebar shows a QR code. "On this network" works on the venue Wi-Fi, "From anywhere" over Tailscale or ngrok (Settings → Remote access). Every other window with a link for another device ("Add to OBS", "Get link" in an overlay\'s preview, "Open on another screen", the Minigames page) offers the same two. With Tailscale and ngrok both on, "Permanent" (Tailscale) and "Temporary" (ngrok) stand under "From anywhere": the last choice counts for every link on that device.',
					'"Add to Home Screen" in the phone\'s browser keeps Froggi as an app. It opens on the page you were on in the last three hours. Pull a page down to refresh it.',
					'Controlling Froggi needs the host password (Settings → Host password on the host PC); the phone asks for it the first time.',
					'Players only need the QR code from the dashboard, no password.',
					'"Dashboard" is in the bar at the bottom of the phone. The AI can help there too (froggi-on-a-phone).',
				],
			},
		],
	},
	{
		id: 'froggi-on-a-phone',
		title: 'Froggi on your phone, and its chat',
		category: 'remote-access',
		summary: 'Run a set, watch the game, and let your AI build overlays and flows from your phone. It has fewer pages than Froggi on the computer.',
		blocks: [
			{
				type: 'list',
				text: 'What a phone has:',
				items: [
					`A bar at the bottom: ${PHONE_PAGES.flatMap((p) => p.phone || []).join(', ')}. The other pages are on Home, Flows on the Dashboard: ${PHONE_PAGES.filter((p) => !p.phone).map((p) => p.title).join(', ')}.`,
					'Overlays are only shown there, as they look right now. The chat can change them.',
					`Done at the computer: ${AT_THE_COMPUTER}. Tell somebody on a phone so, instead of naming a page they don't have.`,
					'A lock = it needs the host password (host-password). Players who scan the set\'s QR code get their own page without a bar.',
					'Tablets and other computers have the menus of the app, without the chat. With the host password they have the overlay editor too (overlay-editor-elsewhere).',
					'"No connection to Froggi, trying again" above the bar: Froggi is closed, or the phone is off the Wi-Fi. It goes on by itself when Froggi is there again.',
					'You run the set and play in it? "Pick on this phone" under the QR code on the Dashboard opens the players\' page.',
				],
			},
			{
				type: 'list',
				text: 'The chat on a phone:',
				items: [
					'Tap Chat, enter the host password if the phone doesn\'t have it yet, give the phone a name and tap "Ask". Home on the computer then shows "… wants to use the chat" with "No" and "Allow" (Settings shows it too). Nobody saw it? "Ask again" on the phone.',
					'Only that phone may use it. "Take away" beside its name in Settings → AI assistant ends it at once. After a new host password the phone needs that one first.',
					'What a phone may do has switches: click its name in Settings → AI assistant on the computer. Overlays and flows, Sets and results, OBS, Web search, Added servers. All are on for a new phone. One that is off counts for the AI in its chat and for the buttons on that phone, at once, and stays off after "Take away"; looking still works. A phone is in that list once its chat was allowed.',
					'Each phone has its own chat, beside the one in Froggi\'s window: nobody sees or stops the other\'s. The answer goes on while the phone is locked. The chat is gone when Froggi closes, or with the pen at the top.',
					'It answers with the AIs that are set up at the computer, with the model picked there. When more than one is ready, tap the name at the top to change it, for this phone only.',
					'It can do what the chat at the computer can: build and change overlays and flows, correct the set, help with OBS, search the web, remember what you tell it, use the MCP servers you added, and find what was said in the chats at the computer. "Read & explain" and "Allow edits" in Settings → AI assistant count here too (with both off it says that AI access is off). It only helps with Froggi and what those servers are for.',
					'A question it has for you (a search, a step of an added server) shows on the phone, and only there. Versions of an overlay play there too, one at a time ("Show"): pick one with "Use this". For web questions "In this chat" lasts until a new chat, on that phone only.',
					'Still done at the computer: installing an AI, signing in to one, adding MCP servers, and typing in a password or token.',
					'The + takes a photo with the camera, or adds a picture, a replay (.slp), an exported overlay (.froggi) or a text file: up to four at once, 10 MB together. The AI looks at photos and texts, puts a picture into an overlay, and sends any of them along with a bug report or a wish when you say yes. They are gone with the chat. Other files of the computer stay out of reach.',
				],
			},
		],
	},
	{
		id: 'overlay-editor-elsewhere',
		title: 'Edit overlays in a browser on another computer',
		category: 'remote-access',
		summary: 'With the host password, Froggi\'s overlay editor also opens in a browser on another computer.',
		blocks: [
			{
				type: 'list',
				items: [
					'Open Froggi\'s address there (the phone icon in the sidebar has it), then Overlays → the overlay → Edit. It asks for the host password the first time (Settings → Host password on Froggi\'s computer). "New overlay", Duplicate and Delete are there too.',
					'Every change is saved as you make it, and OBS shows it at once, as from Froggi\'s own window. Both can have the same overlay open; what each has selected stays its own.',
					'"Choose file" takes a file from the computer you sit at, up to 11 MB. Export, Import and bigger files: in Froggi\'s window.',
					'An overlay\'s addresses: /obs/overlay/<id> is the one for OBS and always shows the overlay there. The same with /edit at the end is its editor, with /view the overlay itself.',
					'A phone shows overlays, but has no editor: its AI chat changes them (froggi-on-a-phone).',
				],
			},
		],
	},
	{
		id: 'public-link',
		title: 'What a public link opens',
		category: 'remote-access',
		summary: 'A Tailscale or ngrok link opens your whole Froggi, not only one page. Share it only with people you trust.',
		blocks: [
			{
				type: 'list',
				text: 'Anyone with the link sees, without the password:',
				items: [
					'Your live game from its first second, recent games and stats, with names, connect codes and ranks, also of the people you play',
					'All your overlays with their texts, pictures and clips, not only the one you shared',
					'The set, the tournament and the minigame you are in. While your minigame waits for a friend, they can join it',
					'Your values (shared-values), like a goal, with your peak rating and your wins today',
					'The names of your OBS scenes and sources, your scene and controller commands, your Twitch name, and your computer\'s address on your own network',
				],
			},
			{
				type: 'list',
				text: 'They never get, without the password:',
				items: [
					'Control: they can\'t change overlays, scores or settings, or switch scenes in OBS',
					'Your passwords, tokens, secrets, flows and webhooks, the chat with the AI, the picture from OBS or the other files on your computer',
				],
			},
			{
				type: 'note',
				text: 'Every link to your Froggi has the same address: the one for your live game, an overlay, the players\' QR code and "Watch live" on Discord open the rest too. Up to 5 people can have it open at a time. To close it, turn "Public link" off in Settings → Remote access. An ngrok link is gone for good then. Tailscale\'s address stays the same, so whoever has it can come back when you turn it on again.',
			},
		],
	},
	{
		id: 'host-password',
		title: 'Host password: controlling Froggi from another device',
		category: 'remote-access',
		summary: 'Other devices (phone, a co-host\'s browser) can look around in Froggi without it (public-link); to control it they need the host password, set on the host PC in Settings → Host password.',
		blocks: [
			{
				type: 'list',
				text: 'How it works:',
				items: [
					'On the host PC: Froggi → Settings → Host password. Type one and press Save, or press Generate, which saves it too. Without one, no other device can control Froggi.',
					'On the other device, what needs the password is grayed out with a lock: Minigames, the Tournament dashboard, Highlights, OBS connection, Automation, the scene buttons and most of the Settings, and on a phone the chat, which also needs your yes at the computer (froggi-on-a-phone). Open one of those pages, or that device\'s Settings → Host password, type the password and press Unlock. It is remembered on that device.',
					'Guessing is slow: Froggi looks at one password every two seconds per person, and one a second for everybody together. "Checking…" means it waits its turn. Nobody is locked out, and a device that had access doesn\'t wait. Generate makes a good password; a short one, like four digits, can still be guessed in a few hours.',
					'Without the password a device can still see a lot: overlays, the live game, OBS browser sources, and more (public-link). Players\' stage-striking phone links work without it (they carry their own token).',
					'Your flows and webhooks only go to devices with the host password, and their secrets by name only. The OBS password never leaves the host PC.',
					'You can change it on the host PC or on a device that already has access. The device you change it on keeps its access, every other device has to enter the new one.',
				],
			},
			{
				type: 'note',
				text: 'The AI assistant never sees or hands out the password. It can only tell whether one is set (get_app_status → hostPasswordSet). Point the user to Settings → Host password on the host PC.',
			},
		],
	},
	{
		id: 'remote-access-tailscale-vs-ngrok',
		title: 'Tailscale or ngrok: which one to use',
		category: 'remote-access',
		summary: 'Tailscale: stable, permanent URL, best for your own remote control and viewing. ngrok: a quick link for one session.',
		blocks: [
			{
				type: 'list',
				text: 'Tailscale (recommended for personal/ongoing use):',
				items: [
					'Gives an address that never changes: set it up once',
					'Best for: controlling OBS remotely, watching your own overlay from your phone, stage-striking for tournaments',
					'Needs the Tailscale app installed and signed in. Settings → Remote access shows the steps, and its "Public link" switch turns on Tailscale Funnel, which makes the address public',
					'"Tailscale is off" = signed in, but switched off: "Turn on" does it. Signed out: "Sign in" opens Tailscale\'s page in the browser, "Finish in your browser" stands there until it is done, and "Open the page again" brings it back. Froggi never changes which account is used. The link works only while Tailscale is on.',
					'The "Public link" switch only touches Froggi\'s own link, other apps you share with Tailscale stay as they are',
				],
			},
			{
				type: 'list',
				text: 'ngrok (best for one-off sharing):',
				items: [
					'Generates a temporary public URL, good for a single session',
					'Best for: sharing something once, without a permanent link',
					'Settings → Remote access installs it, takes your authtoken and has its own "Public link" switch. Froggi also finds an ngrok you started yourself (ngrok http 3200)',
					'When Froggi started ngrok, the link closes together with Froggi',
				],
			},
			{
				type: 'note',
				text: 'Minigames need neither: the short code connects the two computers directly. If a network blocks that, the host can give a long code instead (Minigames → Host a game → "Your friend can\'t connect?"): it uses ngrok when it runs, otherwise Tailscale with its public link on.',
			},
		],
	},
];
