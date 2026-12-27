import fs from 'fs';
import path from 'path';
import { HOME_FILM, SITE_FEATURES, SITE_SECTIONS, siteShotSrc, type ChatExample, type SiteFeature, type SiteSection, type SiteSource } from '../../frontend/src/lib/content/site';
import { TUTORIALS } from '../../frontend/src/lib/content/tutorials';
import { ALL_TOPICS } from '../../frontend/src/lib/content';
import { formatInline } from '../../frontend/src/lib/content/tutorials/format';
import type { TutorialBlock } from '../../frontend/src/lib/content/tutorials/types';

/**
 * Writes the GitHub Pages feature pages (docs/features/<id>.html) and the landing page's feature cards
 * (docs/index.html between the features markers) from frontend/src/lib/content/site.ts, and copies every picture
 * they use from frontend/static into docs/. Runs on every compile (npm run site). Deterministic: same content →
 * same files.
 */

// Compiled to build_electron/scripts/site — the repo root is three levels up.
const ROOT = path.join(__dirname, '../../..');
const DOCS = path.join(ROOT, 'docs');
const STATIC = path.join(ROOT, 'frontend/static');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// App links (/settings#…) don't exist on the site — keep the words, drop the link.
const inline = (s: string) => formatInline(s).replace(/<a class="t-link" href="\/[^"]*">([^<]*)<\/a>/g, '<b>$1</b>');

/** Width / height of a PNG or JPEG in frontend/static (header only), or null for anything else. */
function imageSize(src: string): { w: number; h: number } | null {
	const file = path.join(STATIC, src);
	if (!fs.existsSync(file)) return null;
	const b = fs.readFileSync(file);
	if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
	if (b[0] === 0xff && b[1] === 0xd8) {
		for (let i = 2; i < b.length - 9; ) {
			if (b[i] !== 0xff) { i++; continue; }
			const marker = b[i + 1];
			const len = b.readUInt16BE(i + 2);
			if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
			i += 2 + len;
		}
	}
	return null;
}
/** Phone-shaped and square pictures sit beside the text instead of under it (user: no tall white space). */
export const isPortrait = (src: string) => {
	const size = imageSize(src);
	return !!size && size.h >= size.w * 0.9;
};

const images = new Set<string>();
/** A picture from frontend/static, copied to docs/ under the same path; returns its URL from a feature page, or from `root`. */
const picture = (src: string, root = '../') => {
	images.add(src);
	return encodeURI(root + src.slice(1));
};

function tutorialBlock(b: TutorialBlock): string {
	switch (b.type) {
		case 'heading': return `<h3>${esc(b.text)}</h3>`;
		case 'text': return `<p>${inline(b.text)}</p>`;
		case 'list': {
			const tag = b.ordered ? 'ol' : 'ul';
			return `<${tag} class="frame">${b.items.map((i) => `<li class="row">${inline(i)}</li>`).join('')}</${tag}>`;
		}
		case 'image': return `<figure><img src="${picture(b.src)}" alt="${esc(b.caption)}" loading="lazy" /><figcaption>${inline(b.caption)}</figcaption></figure>`;
		case 'video': return `<figure><video src="${picture(b.src)}" autoplay muted loop playsinline></video><figcaption>${inline(b.caption)}</figcaption></figure>`;
		case 'note': return `<p class="note">${inline(b.text)}</p>`;
		case 'copyInstructions': return '';
	}
}

/**
 * The HTML of one source: a topic's summary, or whole tutorial pages (text + pictures). Throws on an unknown
 * topic / tutorial / page (the test reports it). `without` = a picture that stands somewhere else on the page.
 */
export function renderSource(source: SiteSource, without?: string): string {
	if ('topic' in source) {
		const topic = ALL_TOPICS.find((t) => t.id === source.topic);
		if (!topic) throw new Error(`site: unknown topic "${source.topic}"`);
		return `<section class="prose"><p>${inline(topic.summary)}</p></section>`;
	}
	const tutorial = TUTORIALS.find((t) => t.id === source.tutorial);
	if (!tutorial) throw new Error(`site: unknown tutorial "${source.tutorial}"`);
	const pages = source.pages
		? source.pages.map((title) => {
			const page = tutorial.pages.find((p) => p.title === title);
			if (!page) throw new Error(`site: tutorial "${source.tutorial}" has no page "${title}"`);
			return page;
		})
		: tutorial.pages;
	return pages.map((p) => {
		const side = p.blocks.filter((b) => b.type === 'image' && isPortrait(b.src));
		const main = p.blocks.filter((b) => !side.includes(b) && !(b.type === 'image' && b.src === without));
		const body = main.map(tutorialBlock).join('\n');
		return side.length
			? `<section class="prose split"><div class="split-main"><h2>${esc(p.title)}</h2>${body}</div><div class="split-side">${side.map(tutorialBlock).join('')}</div></section>`
			: `<section class="prose"><h2>${esc(p.title)}</h2>${body}</section>`;
	}).join('\n');
}

const head = (title: string, description: string) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <link rel="icon" type="image/png" href="../icon.png" />
  <meta name="description" content="${esc(description)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <link rel="stylesheet" href="../site.css" />
</head>`;

/** The live viewer: the app's ReplayDemo (SlippiLab port) playing a game or a reel of moments (docs/viewer, npm run site:viewer), in a browser when it has an address. */
const viewer = ({ address, plays }: SiteFeature) => {
	const reel = plays && 'reel' in plays ? plays.reel : null;
	const what = reel ? ` data-reel="${reel.map((m) => `${m.from}-${m.to}`).join(' ')}"` : plays && 'start' in plays ? ` data-start="${plays.start}"` : '';
	const live = `<div class="viewer" data-froggi-viewer${what}></div>`;
	if (reel) return `<div class="film reel" data-film>${live}
    <ol class="frame">
${reel.map((m) => `      <li><button type="button" class="row"><span class="grow"><b>${esc(m.title)}</b><span class="note">${m.points} points</span></span></button></li>`).join('\n')}
    </ol>
  </div>`;
	return address ? `<div class="browser"><p class="bar"><span class="address">${esc(address)}</span></p>${live}</div>` : live;
};
/** The message that brings the link. */
const sent = (feature: SiteFeature) => (feature.address ? `<p class="sent">Watch me play! <u>${esc(feature.address)}</u></p>` : '');
const liveViewer = (feature: SiteFeature) => `<figure>${sent(feature)}${viewer(feature)}
  <figcaption>${inline(feature.embedCaption ?? '')} Viewer based on <a href="https://github.com/frankborden/slippilab">SlippiLab</a> (<a href="../licenses/slippilab.txt">MIT license</a>).</figcaption></figure>
  <link rel="stylesheet" href="../viewer/style.css" />
  <script type="module" src="../viewer/viewer.js"></script>`;

const DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>';
/** A chat as the app's panel shows it (ChatPanel.svelte), and what came out of it. */
const example = (e: ChatExample, root: string) => `<div class="chat"><p class="ai">${esc(e.ai)}${DOWN}</p><div class="talk">${e.talk
	.map((words, i) => (i % 2 ? `<p>${esc(words)}</p>` : `<p class="mine">${!i && e.file ? `<img src="${picture(e.file, root)}" alt="A drawing of an overlay" />` : ''}${esc(words)}</p>`))
	.join('')}</div></div><img class="result" src="${picture(e.picture, root)}" alt="${esc(e.result)}" loading="lazy" />`;

/** The film with its steps (docs/film.js marks the one it shows, and a click on one takes it there). Without scripts: the film with the browser's own buttons, and the steps to read. */
const film = (feature: Pick<SiteFeature, 'id' | 'title' | 'film'>, root = '../') => `<div class="film" data-film>
    <div class="screen"><video src="${root}film/${feature.id}.mp4" poster="${root}film/${feature.id}.jpg" width="720" height="900" muted loop playsinline controls preload="metadata" aria-label="${esc(feature.title)}, step by step"></video></div>
    <ol class="frame">
${feature.film!.map((s) => `      <li><button type="button" class="row" data-at="${s.at}"><span class="grow"><b>${esc(s.title)}</b><span class="note">${inline(s.note)}</span></span></button></li>`).join('\n')}
    </ol>
  </div>
  <script src="${root}film.js" defer></script>`;
/** What else one can build: two joined cards each, as a flow looks in the app (FlowNodeView.svelte). */
const ideas = (feature: SiteFeature) => `<section class="ideas"><h2>More you can build</h2><ul>
${feature.ideas!.map(([when, then]) => `      <li><p class="card"><span>When</span>${esc(when)}</p><p class="card then"><span>Then</span>${esc(then)}</p></li>`).join('\n')}
    </ul></section>`;

/** What to do, in order: numbered, side by side on a computer. */
const steps = (rows: NonNullable<SiteFeature['steps']>, notes: boolean) => `<ol class="steps${notes ? ' frame' : ''}">${rows.map(([name, note], i) => `<li><span class="number">${i + 1}</span><span><b>${esc(name)}</b>${notes ? `<span class="note">${inline(note)}</span>` : ''}</span></li>`).join('')}</ol>`;

/** What there is to choose or to show, one short line each. */
const more = ({ title, rows }: NonNullable<SiteFeature['more']>, heading = 'h2') => `<section class="more"><${heading}>${esc(title)}</${heading}><ul class="frame">
${rows.map(([name, note]) => `      <li class="row"><span class="grow"><b>${esc(name)}</b><span class="note">${inline(note)}</span></span></li>`).join('\n')}
    </ul></section>`;

/**
 * Simulated Discord profile cards with what Froggi's Rich Presence sends (electron/services/discord.ts): in a game
 * (mode, codes + set score, stage + rank badge, time left, a button per player) and a minigame lobby (Join).
 * Neutral example players — never a real profile.
 */
function discordCards(root: string): string[] {
	const card = (body: string) => `<div class="dc-card"><div class="dc-banner"></div><div class="dc-avatar">Y</div><div class="dc-name">You<span>you</span></div><div class="dc-activity"><p class="dc-label">Playing</p>${body}</div></div>`;
	const activity = (large: string, small: string | null, lines: string[], extra: string, buttons: string[]) =>
		`<div class="dc-row"><div class="dc-art"><img src="${large}" alt="" />${small ? `<img class="dc-badge" src="${small}" alt="" />` : ''}</div><div class="dc-text"><b>Melee</b>${lines.map((l) => `<span>${esc(l)}</span>`).join('')}${extra}</div></div>${buttons.map((b) => `<div class="dc-button">${esc(b)}</div>`).join('')}`;
	return [
		card(activity(`${root}matchup/20-9.jpg`, picture('/image/rank-icons/GOLD 2.svg', root), ['Ranked, game 2', 'NOVA#123 1 - 0 KITE#456'], '<span class="dc-time">07:42 left</span>', ['Watch live', 'Falco 3, 42% vs Marth 2, 87%'])),
		card(activity(`${root}matchup/0-12.jpg`, null, ['Winners Semi-Final, game 3', 'Nova 1 - 1 Kite'], '<span class="dc-time">05:18 left</span>', ['Nova - CF - 2 - 61%', 'Kite - Peach - 3 - 24%'])),
		card(activity(`${root}icon.png`, null, ['Bingo, lobby', 'Waiting for a friend (1 of 2)'], '', ['Join'])),
	];
}

function featurePage(feature: SiteFeature): string {
	const all = SITE_FEATURES;
	const i = all.indexOf(feature);
	const prev = all[(i - 1 + all.length) % all.length];
	const next = all[(i + 1) % all.length];
	const shots = (feature.film ? [] : feature.shots).filter((s) => fs.existsSync(path.join(STATIC, siteShotSrc(feature, s))));
	const phoneOnly = shots.length > 0 && shots.every((s) => 'page' in s && s.page.mobile);
	// Pictures first: without its own, the page opens with the cover, taken out of the text.
	const opener = shots.length || feature.embed || !feature.cover || isPortrait(feature.cover) ? undefined : TUTORIALS.flatMap((t) => t.pages.flatMap((p) => p.blocks)).find((b) => b.type === 'image' && b.src === feature.cover);
	const intro = feature.intro.map((s) => renderSource(s, opener && feature.cover)).join('\n');
	// An odd one out gets the whole width: the first.
	const figures = shots.map((s, n) => `<figure${n === 0 && shots.length % 2 ? ' class="first"' : ''}><a href="${picture(siteShotSrc(feature, s))}"><img src="${picture(siteShotSrc(feature, s))}" alt="${esc(s.caption)}" loading="lazy" /></a><figcaption>${inline(s.caption)}</figcaption></figure>`).join('');
	const live = feature.embed === 'liveViewer' ? liveViewer(feature) : feature.embed === 'discordCards' ? `<figure><div class="dc-cards">${discordCards('../').join('')}</div><figcaption>${inline(feature.embedCaption ?? '')}</figcaption></figure>` : '';
	const examples = feature.examples?.map((e) => `<section id="${e.id}"><h2>${esc(e.result)}</h2><div class="frame example">${example(e, '../')}</div></section>`).join('\n    ');
	const body = phoneOnly
		? `<div class="split"><div class="split-main">${intro}</div><div class="split-side">${figures}</div></div>`
		: [feature.steps && !feature.film && steps(feature.steps, true), feature.film && film(feature), feature.ideas && ideas(feature), live, feature.connect && more(feature.connect), feature.more && more(feature.more), opener && tutorialBlock(opener), figures && `<div class="shots">${figures}</div>`, examples && `<div class="examples">\n    ${examples}\n  </div>`, intro].filter(Boolean).join('\n  ');
	return `${head(`${feature.title} in Froggi`, feature.card)}
<body>
<!-- Generated by scripts/site/generateSite.ts from frontend/src/lib/content/site.ts. Edit those, not this file. -->
<header class="topbar"><div class="wrap"><a class="brand" href="../index.html"><img src="../icon.png" alt="" />Froggi</a><a class="quiet" href="https://github.com/SindreVatnaland/Froggi">GitHub<span class="stars" hidden></span></a><a class="quiet" href="https://discord.gg/rX7aQmbrEa">Discord</a><a class="btn btn-main" href="../index.html#download">Download</a></div></header>
<main class="wrap feature">
  <div>
    <h1>${esc(feature.title)}</h1>
    <p class="lead">${inline(feature.card)}</p>
  </div>
  ${body}
  <nav class="pager" aria-label="Features"><a href="${prev.id}.html"><span class="note">Previous</span>${esc(prev.title)}</a><a href="../index.html#features">All features</a><a class="next" href="${next.id}.html"><span class="note">Next</span>${esc(next.title)}</a></nav>
</main>
<footer><p class="wrap note">Not affiliated with Nintendo or Project Slippi. <a href="../privacy.html">Privacy</a></p></footer>
<script src="../stars.js" defer></script>
</body>
</html>
`;
}

/** What a feature looks like, beside the landing page's list. */
const preview = (feature: SiteFeature) =>
	feature.embed === 'discordCards' ? discordCards('')[0] : `<img src="${picture(feature.cover ?? siteShotSrc(feature, feature.shots[0]), '')}" alt="" loading="lazy" />`;

type Row = { href: string; title: string; note: string; view: string; name: string };
/** A list like the app's, and beside it what the chosen row looks like, with a bar that says where a click leads. */
const pair = (rows: Row[]) => `    <div class="pair">
      <div class="frame">
${rows.map((r, i) => `        <a class="row${i ? '' : ' on'}" href="${r.href}"><span class="grow"><b>${esc(r.title)}</b><span class="note">${inline(r.note)}</span></span></a>`).join('\n')}
      </div>
      <div class="view" aria-hidden="true">
${rows.map((r, i) => `        <a href="${r.href}" tabindex="-1"${i ? ' hidden' : ''}><div class="pic">${r.view}</div><div class="row"><b class="grow">${esc(r.name)}</b><span class="btn">Read more</span></div></a>`).join('\n')}
      </div>
    </div>`;
const page = (f: SiteFeature) => `features/${f.id}.html`;

/** The landing page's feature sections (between the markers in docs/index.html). */
function section({ title, features }: SiteSection): string {
	const shared = features.find((f) => f.address);
	const talks = features.find((f) => f.examples);
	if (shared)
		return `  <section class="features share">
    <div>
      <h2>${esc(title)}</h2>
      <p class="lead">${inline(shared.card)}</p>
      ${shared.steps ? steps(shared.steps, false) : ''}
      ${sent(shared)}
      <a class="btn" href="${page(shared)}">See more</a>
    </div>
    <figure>${viewer(shared)}<figcaption>${inline(shared.embedCaption ?? '')}</figcaption></figure>
  </section>`;
	const body = talks
		? `${pair(talks.examples!.map((e) => ({ href: `${page(talks)}#${e.id}`, title: e.talk[0], note: e.result, name: e.result, view: `<div class="example">${example(e, '')}</div>` })))}
    <a class="btn" href="${page(talks)}">See more</a>${talks.connect ? `\n    ${more(talks.connect, 'h3')}` : ''}`
		: pair(features.map((f) => ({ href: page(f), title: f.title, note: f.card, name: f.title, view: preview(f) })));
	return `  <section class="features">
    <h2>${esc(title)}</h2>
${talks ? '    <p class="lead">Ask Claude or ChatGPT right beside the app, or connect the AI app you already use.</p>\n' : ''}${body}
  </section>`;
}

const START = '<!-- features:start (generated by scripts/site/generateSite.ts from content/site.ts) -->';
const END = '<!-- features:end -->';

export function generateSite() {
	images.clear();
	images.add('/image/site/hero.jpg'); // docs/index.html, by hand
	fs.mkdirSync(path.join(DOCS, 'features'), { recursive: true });
	const pages = new Set<string>();
	for (const feature of SITE_FEATURES) {
		const file = `${feature.id}.html`;
		pages.add(file);
		fs.writeFileSync(path.join(DOCS, 'features', file), featurePage(feature));
	}
	// A feature removed from site.ts loses its page.
	for (const file of fs.readdirSync(path.join(DOCS, 'features'))) if (!pages.has(file)) fs.rmSync(path.join(DOCS, 'features', file));

	const indexPath = path.join(DOCS, 'index.html');
	const index = fs.readFileSync(indexPath, 'utf8');
	const a = index.indexOf(START), b = index.indexOf(END);
	if (a === -1 || b === -1) throw new Error('site: docs/index.html is missing the features markers');
	fs.writeFileSync(indexPath, index.slice(0, a + START.length) + `\n  <section class="features">\n    <h2>${esc(HOME_FILM.title)}</h2>\n    ${film(HOME_FILM, '')}\n  </section>\n\n` + SITE_SECTIONS.map(section).join('\n\n') + '\n  ' + index.slice(b));

	// The live viewer is a SlippiLab port: its MIT notice goes with it.
	fs.mkdirSync(path.join(DOCS, 'licenses'), { recursive: true });
	fs.copyFileSync(path.join(STATIC, 'licenses/slippilab.txt'), path.join(DOCS, 'licenses/slippilab.txt'));

	// Pictures: exactly the ones the pages use (docs/image mirrors frontend/static/image).
	fs.rmSync(path.join(DOCS, 'image'), { recursive: true, force: true });
	for (const src of [...images].sort()) {
		const from = path.join(STATIC, src);
		if (!fs.existsSync(from)) throw new Error(`site: missing picture ${src}`);
		const to = path.join(DOCS, src);
		fs.mkdirSync(path.dirname(to), { recursive: true });
		fs.copyFileSync(from, to);
	}
	return { pages: pages.size, images: images.size };
}

if (require.main === module) {
	const { pages, images: n } = generateSite();
	console.log(`site: ${pages} feature pages, ${n} pictures → docs/`);
}
