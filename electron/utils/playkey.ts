import getAppDataPath from "appdata-path";
import fs from "fs";
import os from "os";
import path from "path";
import { PlayKey } from "../../frontend/src/lib/models/types/slippiData";


/** `userFolder` = the folder of a game that isn't Slippi's Dolphin and has a login of its own. */
export async function findPlayKey(userFolder?: string): Promise<PlayKey> {
  let slippiDir = "";
  switch (process.platform) {
    case "win32": {
      slippiDir = path.join(getAppDataPath('Slippi Launcher'), "netplay", "User", "Slippi");
      break;
    }
    case "darwin": {
      slippiDir = path.join(os.homedir(), "Library", "Application Support", "com.project-slippi.dolphin", "Slippi");
      break;
    }
    case "linux": {
      slippiDir = path.join(os.homedir(), ".config", "SlippiOnline", "Slippi");
      break;
    }
    default: {
      break;
    }
  }

  if (userFolder && fs.existsSync(path.join(userFolder, 'user.json'))) slippiDir = userFolder;
  const rawData = fs.readFileSync(`${slippiDir}/user.json`, 'utf-8');
  return JSON.parse(rawData) as PlayKey;
}