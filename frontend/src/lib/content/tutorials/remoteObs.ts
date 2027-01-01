import type { Tutorial } from './types';

export const remoteObsTutorial: Tutorial = {
	id: 'remote-obs',
	title: 'Remote control OBS',
	description: 'Scenes that switch by themselves, controller combos, and OBS from your phone.',
	icon: 'Gamepad2',
	path: '/obs/tutorial/remote-obs',
	pages: [
		{
			title: 'What it gives you',
			blocks: [
				{ type: 'text', text: 'Run your stream from your controller or your phone:' },
				{ type: 'list', items: ['**Scene commands**: OBS follows the game, from your game scene to a big camera scene to striking.', '**Controller commands**: hold a combo on your controller to save a replay or toggle your camera.', '**The dashboard on your phone**: scenes, sources, volume and replays from anywhere in the room.'] },
				{ type: 'image', src: '/image/tutorial/obs/automation.jpg', caption: 'Stream → Automation.' },
			],
		},
		{
			title: 'Scene commands',
			blocks: [
				{ type: 'text', text: 'Go to **Stream** → **Automation** → **Scene commands**, turn on **Switch scenes by themselves**, then click **Add** beside a scene and pick what OBS should do, usually **switch scene**.' },
				{ type: 'image', src: '/image/tutorial/obs/scene-commands.jpg', caption: 'One list per scene. Its commands run the moment Froggi shows it.' },
				{ type: 'list', items: ['**In game** → switch to "Game"', '**Post game** → switch to "Camera"', '**Stage striking** → switch to your striking overlay scene', '**Menu** → back to "Camera" or a break scene'] },
				{ type: 'text', text: 'Each command runs in **Both**, **Singles** or **Doubles**. A Singles or Doubles command replaces the Both one for that scene, e.g. a "Game (doubles)" scene with four player cams.' },
			],
		},
		{
			title: 'Controller commands',
			blocks: [
				{ type: 'text', text: 'Go to **Stream** → **Automation** → **Controller commands**, turn on **Listen to my controller** and click **Add a command**: tick the buttons of your combo and pick the OBS action.' },
				{ type: 'image', src: '/image/tutorial/obs/controller-commands.jpg', caption: 'Controller commands.' },
				{ type: 'list', items: ['**L + R + Start**: save the replay buffer (a clip of the last 30 seconds)', '**L + R + Z**: show or hide your webcam', '**L + R + A**: switch to a scene'] },
				{ type: 'list', items: ['A combo fires after you **hold it for half a second**, then waits a second before it can fire again. No accidents mid-game.', 'Dolphin must be open so Froggi can read your controller.'] },
				{ type: 'note', text: '**Windows only**: Froggi can\'t read controllers on macOS or Linux.' },
			],
		},
		{
			title: 'Access from anywhere',
			blocks: [
				{ type: 'text', text: 'On your own Wi-Fi nothing is needed. To control Froggi from anywhere, or give a co-host a link that never changes, use **Tailscale** (free).' },
				{ type: 'list', ordered: true, items: ['Open [Settings → Remote access](/settings#remote-access) in Froggi and follow the steps under Tailscale: install it and sign in.', 'Turn on its **Public link** to get your permanent link. It stays hidden until you click it; Copy always works.'] },
				{ type: 'note', text: 'The link opens your Froggi, so share it only with people you trust. Controlling it needs your host password. Set it in [Settings → Host password](/settings). The other device asks for it the first time it tries to control something.' },
			],
		},
		{
			title: 'OBS from your phone',
			blocks: [
				{ type: 'text', text: 'The **Tournament dashboard** works in any browser. Open it on your phone and you have your scenes, sources, volume and replay buffer in your hand.' },
				{ type: 'image', src: '/image/tutorial/tournament/phone-dashboard.jpg', caption: 'The dashboard on a phone.' },
				{ type: 'list', ordered: true, items: ['Click the **phone icon** in Froggi\'s sidebar.', 'Choose **On this network** for your Wi-Fi, or **From anywhere** (Tailscale or ngrok, Settings → Remote access). With both on, choose **Permanent** or **Temporary** too.', 'Scan the QR code. The first time you control something, the phone asks for the host password (on this PC: Settings → Host password) and checks it.'] },
			],
		},
		{
			title: 'Test it',
			blocks: [
				{ type: 'text', text: 'No match needed: open any overlay and press **Run replay** in the editor. Froggi plays your latest replay and goes through the scenes as if live. Watch OBS switch scenes, and hold your combo.' },
				{ type: 'list', items: ['Nothing happens? Check that **OBS connection** is green and the commands are switched on (also on the dashboard under Automation).', 'Check that the command\'s **Runs in** (Both / Singles / Doubles) matches the game.'] },
				{ type: 'text', text: 'Want more, like conditions or your smart home? See the [Flows tutorial](/obs/tutorial/flows).' },
			],
		},
	],
};
