import { RUNNING_SET, type PageShot } from '../../frontend/src/lib/content/site';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { CommandType, type Command } from '../../frontend/src/lib/models/types/commandTypes';

/**
 * How `npm run site:shots` takes the tutorials' pictures of Froggi (frontend/static/image/tutorial/<name>.jpg), in the same
 * clean profile as the site's. Not here: OBS and phone settings (taken by hand), start.gg (needs a tournament) and the
 * chat (screenshots.mjs, chatShot).
 */

const command = (id: string, requestType: Command['requestType'], payload: Command['payload']): Command => ({ id, type: CommandType.Obs, requestType, payload });
const switchTo = (scene: LiveStatsScene, sceneName: string): Command => command(scene, 'SetCurrentProgramScene', { sceneName });
const LETTERS = ['A', 'B', 'DPadLeft', 'DPadRight', 'DPadUp', 'DPadDown', 'L', 'R', 'Start', 'X', 'Y', 'Z'];

export const TUTORIAL_SHOTS: Record<string, PageShot['page']> = {
	'obs/stream-hub': { route: '/obs', width: 800, height: 520, only: 'main' },
	'obs/obs-connection': { route: '/obs/setup', width: 1000, height: 620 },
	'overlay/overlays-list': { messages: [{ LiveStatsSceneChange: [LiveStatsScene.InGame] }], route: '/obs/overlay', width: 1100, height: 700 },
	'obs/automation': { route: '/obs/automation', width: 800, height: 520, only: 'main' },
	'obs/scene-commands': {
		messages: [
			{ SceneSwitchCommandStateToggle: [] },
			{ SceneSwitchCommandAdd: [LiveStatsScene.Menu, switchTo(LiveStatsScene.Menu, 'Camera')] },
			{ SceneSwitchCommandAdd: [LiveStatsScene.InGame, switchTo(LiveStatsScene.InGame, 'Game')] },
			{ SceneSwitchCommandAdd: [LiveStatsScene.PostGame, switchTo(LiveStatsScene.PostGame, 'Camera')] },
		],
		route: '/obs/settings/scene', width: 800, height: 640, only: 'main',
	},
	'obs/controller-commands': {
		messages: [{ ControllerCommandStateToggle: [] }, {
			ControllerCommandAdd: [{
				id: 'clip',
				inputs: Object.fromEntries(LETTERS.map((b) => [`is${b}Pressed`, ['L', 'R', 'Start'].includes(b)])) as never,
				command: command('clip', 'SaveReplayBuffer', undefined),
			}],
		}],
		route: '/obs/settings/controller', width: 800, height: 420, only: 'main',
	},
	'overlay/add-element': { messages: [{ OverlayCreate: [{ width: 16, height: 9 }, 'My overlay'] }], route: '/obs/overlay', width: 1000, height: 640, clicks: [{ text: 'My overlay' }, { text: 'Edit' }, { text: 'In game' }, { text: 'Add element' }], only: '.dialog' },
	'tournament/phone-striking': { messages: RUNNING_SET, route: '/set/p/2', width: 390, height: 844, mobile: true, clipHeight: 560 },
	'tournament/overlay-striking': { messages: RUNNING_SET, route: '/obs/overlay/stage-striking', inObs: true, width: 1280, height: 720 },
	'tournament/dashboard-striking': { messages: RUNNING_SET, route: '/obs/dashboard', width: 1000, height: 780, only: '.strike' },
	'tournament/phone-dashboard': { messages: RUNNING_SET, route: '/obs/dashboard', width: 390, height: 844, mobile: true, clipHeight: 640 },
};
