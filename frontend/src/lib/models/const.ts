export const COL = 512;
export const ROW = Math.floor((COL * 9) / 16);
export const MIN = 1

export const BACKEND_PORT = 3200;
export const WEBSOCKET_PORT = 3100;
export const VITE_PORT = 5173;
export const MCP_SERVER_PORT = 3300;
// Namespaced path so the loopback MCP endpoint reads clearly and can coexist with other local
// MCP servers on the same port. Legacy "/mcp" is still served as an alias.
export const MCP_SERVER_PATH = '/froggi/mcp';

/** The chat beside the app (px). Froggi's window gets this much wider while it is open (chatWindow.ts). */
export const CHAT_WIDTH = 380;

/** Wait this long after closing a Modal before changing data it displays (its fade is 200ms). */
export const MODAL_CLOSE_MS = 400;

export const SCENE_TRANSITION_DELAY = 1000
export const ELEMENT_TRANSITION_LIMIT = 5000

/** The name of a frame whose page makes no sound: a Web page element with its sound off (electron/utils/muteFrames.ts). */
export const MUTED_PAGE = 'froggi-muted';

/** The most an element or a background picture can be blurred, in pixels of an overlay 1920 wide. */
export const MAX_BLUR = 50;
