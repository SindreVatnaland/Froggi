import type { Tutorial } from './types';

export const minigamesOnlineTutorial: Tutorial = {
	id: 'minigames-online',
	title: 'Play minigames online',
	description: 'Play Bingo or Iron Man with a friend anywhere. All you need is a short code.',
	icon: 'Swords',
	path: '/obs/tutorial/minigames-online',
	pages: [
		{
			title: 'Host a game',
			blocks: [
				{ type: 'text', text: 'Froggi connects the two computers directly, as Slippi does.' },
				{ type: 'list', ordered: true, items: ['Open [Minigames](/minigames) and choose **Host a game**.', 'Send your friend the **code** or the link. Friends on Discord can also press **Join** on your profile.', 'Choose **Bingo** or **Iron Man**, and press **Start** when your friend is there.'] },
				{ type: 'note', text: 'You both need the same version of Froggi. Play your Melee games as usual, against each other or anybody else.' },
			],
		},
		{
			title: 'Join a friend',
			blocks: [
				{ type: 'list', ordered: true, items: ['Open [Minigames](/minigames).', 'Type the code at **Join a game**, or open the link from your friend.', 'Your friend chooses the game, and it opens for you too.'] },
				{ type: 'note', text: 'To show the game on stream, press **Connect OBS** beside **Game preview** on the Minigames page.' },
			],
		},
		{
			title: 'If you find no connection',
			blocks: [
				{ type: 'text', text: 'Some networks block direct connections. Then the host can use **ngrok** or **Tailscale**, both free. Your friend only needs Froggi.' },
				{ type: 'list', ordered: true, items: ["Under your code, press **Get a long code** at **Your friend can't connect?**", 'Follow the next step for ngrok or Tailscale. Paste an ngrok authtoken only in Froggi, never in a chat.', 'Press **Copy long code** and send it. Your friend types it in the same place.'] },
				{ type: 'note', text: 'An ngrok code is new every session. A Tailscale code stays the same. Both open your Froggi, so give them only to people you trust.' },
			],
		},
	],
};
