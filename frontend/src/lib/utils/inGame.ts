/** Overlays inside the game: drawn into it on Windows, a see-through window on its picture on Linux (services/injectOverlay.ts). `platform` = the computer Froggi runs on. */
export const canDrawInGame = (platform?: string) => platform === 'win32' || platform === 'linux';
