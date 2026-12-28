import fs from "fs";
import os from "os";
import path from "path";
import { PlayKey } from "../../frontend/src/lib/models/types/slippiData";
import { getDolphinUserFolder } from "./dolphinSettings";

/** Where Slippi's old game has its folder. */
const oldUserFolder = () => {
  switch (process.platform) {
    case "darwin":
      return path.join(os.homedir(), "Library", "Application Support", "com.project-slippi.dolphin");
    case "linux":
      return path.join(os.homedir(), ".config", "SlippiOnline");
    default:
      return getDolphinUserFolder(false);
  }
};

/**
 * Who is logged in to Slippi. Its launcher keeps the login with the game it starts: the new one, its beta or the old one.
 * The one written last counts. `userFolder` = the folder of a game that isn't Slippi's Dolphin and has a login of its own.
 */
export async function findPlayKey(userFolder?: string): Promise<PlayKey> {
  const writtenAt = (folder: string) => fs.statSync(path.join(folder, "user.json"), { throwIfNoEntry: false })?.mtimeMs ?? 0;
  const slippis = [getDolphinUserFolder(false), getDolphinUserFolder(true), oldUserFolder()].map((folder) => path.join(folder, "Slippi"));
  const [newest] = slippis.sort((a, b) => writtenAt(b) - writtenAt(a));
  return JSON.parse(fs.readFileSync(path.join(userFolder && writtenAt(userFolder) ? userFolder : newest, "user.json"), "utf-8")) as PlayKey;
}
