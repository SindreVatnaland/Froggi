import fs from 'fs';
import type { AppUpdater } from 'electron-updater';
import type { ElectronLog } from 'electron-log';
import type { StartNotes } from './startFiles';

const OWNER = 'SindreVatnaland';
const REPO = 'Froggi';

/** Download page for a version (tag = "v" + version). */
export const releaseDownloadUrl = (version: string, file: string) => `https://github.com/${OWNER}/${REPO}/releases/download/v${version}/${file}`;

/** Where a person gets this version by hand, or any of them. */
export const releasePage = (version?: string) => `https://github.com/${OWNER}/${REPO}/releases${version ? `/tag/v${version}` : ''}`;

/** The feed with only this version in it. */
export const releaseFeed = (version: string) => ({ provider: 'generic' as const, url: `https://github.com/${OWNER}/${REPO}/releases/download/v${version}` });

/** The feed with the newest version in it. */
export const newestFeed = { provider: 'github' as const, owner: OWNER, repo: REPO };

/** The update file electron-updater reads for this OS. */
export const channelFile = () => (process.platform === 'darwin' ? 'latest-mac.yml' : process.platform === 'linux' ? 'latest-linux.yml' : 'latest.yml');

export interface Release {
	tag_name: string;
	draft: boolean;
	prerelease: boolean;
	assets: { name: string }[];
}

/** Tag of the release to offer instead of the newest, or null when the newest already has this OS's
 *  build (or nothing has it). Releases come newest first, as the GitHub API returns them. */
export function releaseToOffer(releases: Release[], file: string, allowPrerelease: boolean): string | null {
	const usable = releases.filter((r) => !r.draft && (allowPrerelease || !r.prerelease));
	const hasBuild = (r: Release) => r.assets.some((a) => a.name === file);
	if (!usable.length || hasBuild(usable[0])) return null;
	return usable.find(hasBuild)?.tag_name ?? null;
}

/** 2.0.0-beta.107 is newer than 2.0.0-beta.99, and 2.0.0 newer than both. */
const isNewer = (a: string, b: string) => {
	const [x, y] = [a, b].map((version) => (version.includes('-') ? version : `${version}-z`));
	return x.localeCompare(y, 'en', { numeric: true }) > 0;
};

export interface Offer {
	/** A newer version. */
	newer?: string;
	/** An older one for somebody whose version doesn't open: the last one that opened here, or the newest before this one. */
	back?: string;
}

/** What there is for somebody who has `have`: only versions with a build for this OS (`file`), and none that didn't open here. */
export function offerOf(releases: Release[], file: string, have: string, { opened, broken }: StartNotes, betas: boolean): Offer {
	const built = releases
		.filter((r) => !r.draft && r.assets.some((a) => a.name === file))
		.map((r) => ({ version: r.tag_name.replace(/^v/, ''), wanted: betas || !r.prerelease }))
		.sort((a, b) => (isNewer(a.version, b.version) ? -1 : 1));
	const newest = built.find((r) => r.wanted)?.version;
	const older = built.filter((r) => isNewer(have, r.version) && !broken.includes(r.version));
	return {
		newer: newest && isNewer(newest, have) && !broken.includes(newest) ? newest : undefined,
		back: (older.find((r) => r.version === opened) ?? older.find((r) => r.wanted))?.version,
	};
}

/** All releases, newest first. null: GitHub answers only 60 questions an hour from one address. */
export async function readReleases(limit = 5000): Promise<Release[] | null> {
	const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/releases?per_page=100`, {
		headers: { Accept: 'application/vnd.github+json' },
		signal: AbortSignal.timeout(limit),
	});
	return res.ok ? ((await res.json()) as Release[]) : null;
}

/**
 * Point the updater at the newest release that already has this OS's build. CI publishes a release
 * as soon as the first OS finishes (usually Linux); until the others upload, the newest release has
 * no update file for them and electron-updater fails with a 404. Then we pin the feed to the newest
 * release that does have it, so users still get the previous build. Any problem (offline, rate limit)
 * leaves the normal GitHub feed in place.
 */
export async function configureUpdateFeed(autoUpdater: AppUpdater, allowPrerelease: boolean, log: ElectronLog): Promise<void> {
	const github = () => autoUpdater.setFeedURL(newestFeed);
	try {
		const releases = await readReleases();
		if (!releases) return github();
		const file = channelFile();
		const built = releaseToOffer(releases, file, allowPrerelease);
		if (!built) return github();
		log.info(`The newest release has no ${file} yet — offering ${built} meanwhile`);
		autoUpdater.setFeedURL(releaseFeed(built.replace(/^v/, '')));
	} catch (err) {
		log.warn('Could not read the release list, using the default update feed:', err);
		github();
	}
}

/**
 * electron-updater deletes the AppImage before it moves the new one there. When that fails (no room, a folder on another disk) there would be
 * no Froggi any more: a second name for the file brings it back. Also for the install when Froggi is quit.
 */
export function keepAppImage(autoUpdater: AppUpdater): void {
	const updater = autoUpdater as AppUpdater & { install?: (...how: boolean[]) => boolean; keeps?: true };
	const install = updater.install?.bind(updater);
	if (!process.env.APPIMAGE || !install || updater.keeps) return;
	updater.keeps = true;
	updater.install = (...how) => {
		const file = process.env.APPIMAGE!, kept = `${file}.old`; // read now: it may have moved since the start (linuxApp.ts)
		try {
			fs.rmSync(kept, { force: true });
			fs.linkSync(file, kept);
		} catch {
			return install(...how); // a disk that knows no second names
		}
		const installed = install(...how);
		try {
			if (!installed) fs.renameSync(kept, file);
			fs.rmSync(kept, { force: true });
		} catch { /* the second name stays: that one opens too */ }
		return installed;
	};
}
