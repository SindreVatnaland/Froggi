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
					'Open the Tournament dashboard on your phone: the phone icon in Froggi\'s sidebar shows a QR code. "On this network" works on the venue Wi-Fi, "From anywhere" over Tailscale or ngrok (Settings → Remote access). Every other window with a link for another device ("Add to OBS", "Get link" in an overlay\'s preview, "Open on another screen", the Minigames page) offers the same two.',
					'Controlling Froggi needs the host password (Settings → Host password on the host PC); the phone asks for it the first time.',
					'Players only need the QR code from the dashboard, no password.',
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
					'Your live game, recent games and stats, with names, connect codes and ranks, also of the people you play',
					'All your overlays with their texts, pictures and clips, not only the one you shared',
					'The set, the tournament and the minigame you are in. While your minigame waits for a friend, they can join it',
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
				text: 'Every link to your Froggi has the same address: the one for your live game, an overlay, the players\' QR code and a match link on Discord open the rest too. Up to 5 people can have it open at a time. To close it, turn "Public link" off in Settings → Remote access. An ngrok link is gone for good then. Tailscale\'s address stays the same, so whoever has it can come back when you turn it on again.',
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
					'On the other device, what needs the password is grayed out with a lock: Minigames, the Tournament dashboard, OBS connection, Automation, the scene buttons and most of the Settings. Open one of those pages, or that device\'s Settings → Host password, type the password and press Unlock. It is remembered on that device.',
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
