/* The photo a news outlet publishes with its own report.

   Outlets name one picture per report for link previews, the cards that appear
   when somebody shares the link. Some put it in a news feed as well. This finds
   the address of that picture. The picture is never copied to this site: it loads
   from the outlet, with the outlet's name and a link to the report beside it on
   the story's page.

   The outlet has the last word. Its photo is left out when
   - its robots.txt keeps programs away from the report;
   - the report asks for no image previews, or only for small ones;
   - it is listed under `leftOut` in src/data/outlets.ts.
   And because the picture comes from the outlet itself, the outlet can refuse it
   at any moment. The story then gets a photo from this site's own library. */

import { feeds, leftOut } from '../data/outlets.ts';
import type { Report, Story } from './discord/parse.ts';
import { keep, recall } from './shared-memory.ts';

export interface ReportPhoto {
  /** Its address at the outlet. */
  src: string;
  outlet: string;
  /** The report it belongs to. */
  report: string;
  /** What it shows, when the outlet says so. */
  shows?: string;
}

/** `settled` is false when something went wrong that may be over in a few minutes. */
export interface Answer {
  photo: ReportPhoto | null;
  settled: boolean;
}

/** Says who is asking, so an outlet can turn this site away by name. */
const NAME = 'DebateToday';
const HEADERS = { 'User-Agent': `${NAME}/1.0 (+https://www.debatetoday.org)`, 'Accept-Language': 'en' };
const ROBOTS_MS = 4000;
const PAGE_MS = 6000;
const ALL_MS = 10_000;
const MOST_HOPS = 5;
/** The picture is named at the top of a page. */
const MOST_TEXT = 600_000;
const MOST_FEED = 3_000_000;

/* ---------- reading what an outlet says ---------- */

/** An ordinary public address, never one inside a network. */
export function isPublic(address: string): boolean {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return false;
  }
  const { protocol, hostname, port, username, password } = url;
  return (
    (protocol === 'https:' || protocol === 'http:') &&
    !port && !username && !password &&
    /^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]*[a-z0-9]$/i.test(hostname) &&
    !/\.(?:local|internal|localhost|test|home|lan)$/i.test(hostname)
  );
}

const isAt = (site: string, address: string) => `.${new URL(address).hostname}`.endsWith(`.${site}`);
const isLeftOut = (address: string) => leftOut.some((site) => isAt(site, address));

/** Whether a robots.txt lets this site read an address. The longest rule that fits decides. */
export function allows(robots: string, address: string): boolean {
  type Rule = { allow: boolean; path: string };
  const groups = new Map<string, Rule[]>();
  let names: string[] = [];
  let naming = false;
  for (const line of robots.split(/\r\n?|\n/)) {
    const [, field = '', value = ''] = /^\s*([a-z-]+)\s*:\s*([^#]*?)\s*(?:#.*)?$/i.exec(line) ?? [];
    switch (field.toLowerCase()) {
      case 'user-agent':
        if (!naming) names = [];
        naming = true;
        names.push(value.toLowerCase());
        if (!groups.has(value.toLowerCase())) groups.set(value.toLowerCase(), []);
        break;
      case 'allow':
      case 'disallow':
        naming = false;
        if (value) for (const name of names) groups.get(name)!.push({ allow: field.toLowerCase() === 'allow', path: value });
        break;
    }
  }

  const { pathname, search } = new URL(address);
  const path = pathname + search;
  const fits = (pattern: string) =>
    new RegExp(`^${pattern.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*+/g, '.*').replace(/\$(?!$)/g, '\\$')}`).test(path);
  let best: Rule = { allow: true, path: '' };
  for (const rule of groups.get(NAME.toLowerCase()) ?? groups.get('*') ?? []) {
    const longer = rule.path.length - best.path.length;
    if (fits(rule.path) && (longer > 0 || (longer === 0 && rule.allow))) best = rule;
  }
  return best.allow;
}

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
const decoded = (text: string) =>
  text.replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]+));/gi, (whole, hex, decimal, name) => {
    const code = hex ? parseInt(hex, 16) : decimal ? Number(decimal) : 0;
    return code ? (code <= 0x10ffff ? String.fromCodePoint(code) : '') : (ENTITIES[name?.toLowerCase()] ?? whole);
  });

const attributesOf = (tag: string) =>
  new Map(
    [...tag.matchAll(/([a-z:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)].map(
      ([, key, double, single, bare]) => [key.toLowerCase(), decoded(double ?? single ?? bare ?? '').trim()] as const,
    ),
  );

/** What a page says about itself, by name. The first of each name counts, except for robots, where all do. */
function metaOf(page: string): Map<string, string> {
  const meta = new Map<string, string>();
  for (const [tag] of page.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<meta\s(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    const found = attributesOf(tag);
    const name = (found.get('property') ?? found.get('name') ?? '').toLowerCase();
    const content = found.get('content');
    if (!name || !content) continue;
    if (name === 'robots') meta.set(name, `${meta.get(name) ?? ''},${content}`);
    else if (!meta.has(name)) meta.set(name, content);
  }
  return meta;
}

const SAYS_NO = /\bnoimageindex\b|\bmax-image-preview\s*:\s*(?:none|standard)\b/i;

/* What outlets show for a report without a picture of its own: their logo, or a
   file whose name only says "share image, 1200 by 630". */
const SAYS_NOTHING = new Set(
  ('og opengraph graph share shared sharing social socials twitter facebook fb meta metadata default fallback placeholder blank generic ' +
    'logo logos icon favicon brand branding site website image img card cover banner header thumb thumbnail poster news large big new x px ' +
    '1200 630 675 628 627 600 1024 576 512 1920 1080 1280 720 800 500 400 315').split(' '),
);
/** The part of an address that is the outlet's name: "taipeitimes" in www.taipeitimes.com. */
const nameIn = (address: string) =>
  new URL(address).hostname.replace(/^www\./, '').split('.').sort((a, b) => b.length - a.length)[0];

/** Whether a picture shows something, as far as its address and the page it is on can tell. */
export function isUsable(address: string, page: string): boolean {
  if (!isPublic(address)) return false;
  const file = (new URL(address).pathname.split('/').at(-1) ?? '').toLowerCase();
  if (file.endsWith('.svg')) return false;
  const words = file.replace(/\.[a-z0-9]{2,5}$/, '').match(/[a-z]+|\d+/g) ?? [];
  const isLogo = file.includes('logo');
  // "ds-logo-share" is the logo of an outlet that shortens its name.
  const saysNothing = (word: string) => SAYS_NOTHING.has(word) || (isLogo && word.length < 4);
  if (words.some((word) => /[a-z]/.test(word)) && words.every(saysNothing)) return false;
  return !(isLogo && file.replace(/[^a-z0-9]/g, '').includes(nameIn(page)));
}

/* A post can name a second and a third report. Those are sometimes about
   something near it rather than the same thing, and then their photo is wrong. */
const SMALL_WORDS = new Set(
  ('the and for are was were with that this from has have had not but its his her their they you your our who what when where why how ' +
    'will can could would should may after before over under into out off than then more most new says say said amid among about against ' +
    'just all any one two also now year years day days week today first last news live update updates report reports').split(' '),
);
const keywords = (text: string) =>
  new Set(
    (text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [])
      .filter((word) => !SMALL_WORDS.has(word))
      .map((word) => word.replace(/(?:ings?|ers?|ed|es|e|s)$/, '')),
  );
export function isSameStory(one: string, other: string): boolean {
  const [a, b] = [keywords(one), keywords(other)];
  const shared = [...a].filter((word) => b.has(word)).length;
  return shared >= 2 && shared / Math.min(a.size, b.size) >= 0.25;
}

const NAMES = ['og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src'];

/** The picture a page names for link previews, or null when it has none or asks not to show it.
    With a headline, the page must also tell that story. */
export function pictureIn(page: string, address: string, { headline = '', robotsHeader = '' } = {}): Pick<ReportPhoto, 'src' | 'shows'> | null {
  const meta = metaOf(page);
  if (headline && !isSameStory(headline, meta.get('og:title') ?? meta.get('twitter:title') ?? '')) return null;
  if (SAYS_NO.test(`${robotsHeader},${meta.get('robots') ?? ''}`)) return null;
  // Too small to fill a page.
  const [width, height] = [Number(meta.get('og:image:width')), Number(meta.get('og:image:height'))];
  if ((width && width < 400) || (height && height < 200)) return null;

  for (const name of NAMES) {
    const content = meta.get(name);
    if (!content) continue;
    let src: string;
    try {
      src = new URL(content, address).href.replace(/^http:/, 'https:');
    } catch {
      continue;
    }
    if (!isUsable(src, address)) continue;
    const shows = meta.get('og:image:alt')?.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 250);
    return { src, shows: shows && !/\blogo\b/i.test(shows) ? shows : undefined };
  }
  return null;
}

/** Outlets add these to an address to see where a reader came from. Some ask programs to leave such addresses alone. */
const COUNTERS = /^(?:utm_\w+|at_\w+|traffic_source|ex_cid|cmpid?|maca|fbclid|gclid|ref|ref_src|ftag|ito|xtor|taid|smid|syn-[\w-]+)$/i;
export function withoutCounters(address: string): string {
  const url = new URL(address);
  for (const name of [...url.searchParams.keys()]) if (COUNTERS.test(name)) url.searchParams.delete(name);
  return url.href;
}

/** The same report, however its address is written. */
const plainAddress = (address: string) => {
  const { hostname, pathname } = new URL(address);
  return hostname.replace(/^www\./, '') + pathname.replace(/\/$/, '');
};

/** Wide enough for the top of a page, and no heavier than a phone should have to load. */
const fitness = (width: number) => (!width ? 2 : width < 600 ? 0 : width > 2000 ? 1 : 3);
const isBadSize = (width: number) => width > 0 && (width < 400 || width > 3000);

/** The pictures in a news feed, by the report each one belongs to. */
export function picturesInFeed(feed: string): Map<string, { src: string; title: string }> {
  const pictures = new Map<string, { src: string; title: string }>();
  for (const [item] of feed.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)) {
    const link = decoded(/<link[^>]*>\s*(?:<!\[CDATA\[)?\s*(https?:[^\s<\]]+)/.exec(item)?.[1] ?? /<link[^>]*\shref=["']([^"']+)/.exec(item)?.[1] ?? '');
    if (!isPublic(link)) continue;
    const [best] = [...item.matchAll(/<(media:content|media:thumbnail|enclosure)\b[^>]*>/g)]
      .map(([tag, name]) => ({ name, attributes: attributesOf(tag) }))
      .filter(({ name, attributes }) => name === 'media:thumbnail' || attributes.get('medium') === 'image' || attributes.get('type')?.startsWith('image/'))
      .map(({ attributes }) => ({ src: (attributes.get('url') ?? '').replace(/^http:/, 'https:'), width: Number(attributes.get('width')) || 0 }))
      .filter(({ src, width }) => isUsable(src, link) && !isBadSize(width))
      .sort((a, b) => fitness(b.width) - fitness(a.width) || b.width - a.width);
    const title = decoded(/<title[^>]*>\s*(?:<!\[CDATA\[)?([^<\]]*)/.exec(item)?.[1] ?? '').trim();
    if (best) pictures.set(plainAddress(link), { src: best.src, title });
  }
  return pictures;
}

/* ---------- asking ---------- */

/** The outlet has no photo for this site, and will not have one tomorrow either. */
class No extends Error {}
/** Something went wrong that may be over soon. */
class NotNow extends Error {}

/** Follows redirects one at a time, so none of them leads to a place it should not. */
async function open(address: string, accept: string, signal: AbortSignal, check: (address: string) => Promise<void> | void) {
  for (let hop = 0; hop < MOST_HOPS; hop++) {
    if (!isPublic(address)) throw new No('led to an address that is not public.');
    await check(address);
    const response = await fetch(address, { headers: { ...HEADERS, Accept: accept }, redirect: 'manual', signal });
    const next = response.status >= 300 && response.status < 400 ? response.headers.get('location') : null;
    if (!next) return { response, address };
    await response.body?.cancel();
    address = new URL(next, address).href;
  }
  throw new No('sent us round in circles.');
}

const isBusy = (status: number) => status >= 500 || status === 429;

const A_MOMENT = 5 * 60 * 1000;
const AN_HOUR = 60 * 60 * 1000;
const A_DAY = 24 * AN_HOUR;

/** Remembers answers, and lets everyone who asks at the same time wait for the same one. */
class Memory<T> {
  #kept = new Map<string, { until: number; value: Promise<T> }>();
  #most: number;
  constructor(most: number) {
    this.#most = most;
  }
  get(key: string, ask: () => Promise<T>, keepFor: (value: T) => number): Promise<T> {
    const known = this.#kept.get(key);
    if (known && known.until > Date.now()) return known.value;
    const value = ask();
    const entry = { until: Infinity, value };
    this.#kept.delete(key);
    this.#kept.set(key, entry);
    if (this.#kept.size > this.#most) this.#kept.delete(this.#kept.keys().next().value!);
    value.then(
      (answer) => { entry.until = Date.now() + keepFor(answer); },
      () => { entry.until = Date.now() + A_MOMENT; },
    );
    return value;
  }
}

const robotsSeen = new Memory<string>(200);

/** An outlet's robots.txt. Without one, everything is allowed. */
const robotsOf = (origin: string) =>
  robotsSeen.get(
    origin,
    async () => {
      const { response } = await open(`${origin}/robots.txt`, 'text/plain', AbortSignal.timeout(ROBOTS_MS), () => {});
      if (response.ok) return (await response.text()).slice(0, MOST_TEXT);
      await response.body?.cancel();
      if (isBusy(response.status)) throw new NotNow(`robots.txt answered ${response.status}.`);
      return '';
    },
    () => A_DAY,
  );

async function mayRead(address: string) {
  if (isLeftOut(address)) throw new No('is on the list of sites to leave out.');
  if (!allows(await robotsOf(new URL(address).origin), address)) throw new No('robots.txt says no.');
}

/** The top of a page, where it says what it is. */
async function topOf(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const from = Math.max(0, text.length - 10);
    text += decoder.decode(value, { stream: true });
    if (text.length > MOST_TEXT || /<\/head>|<body[\s>]/i.test(text.slice(from))) {
      await reader.cancel();
      break;
    }
  }
  return text;
}

const feedsSeen = new Memory<ReturnType<typeof picturesInFeed>>(60);

const readFeed = (address: string) =>
  feedsSeen.get(
    address,
    async () => {
      const { response } = await open(address, 'application/rss+xml, application/xml, text/xml', AbortSignal.timeout(PAGE_MS), mayRead);
      if (response.ok) return picturesInFeed((await response.text()).slice(0, MOST_FEED));
      await response.body?.cancel();
      throw new NotNow(`feed answered ${response.status}.`);
    },
    () => 3 * A_MOMENT,
  );

async function photoInFeed({ outlet, url }: Report, headline?: string): Promise<ReportPhoto | null> {
  const addresses = Object.entries(feeds).find(([site]) => isAt(site, url))?.[1] ?? [];
  for (const address of addresses) {
    const picture = (await readFeed(address).catch(() => null))?.get(plainAddress(url));
    if (picture) return headline && !isSameStory(headline, picture.title) ? null : { src: picture.src, outlet, report: url };
  }
  return null;
}

async function photoOnPage({ outlet, url }: Report, headline?: string): Promise<ReportPhoto> {
  const { response, address } = await open(withoutCounters(url), 'text/html', AbortSignal.timeout(PAGE_MS), mayRead);
  if (!response.ok) {
    await response.body?.cancel();
    const answer = `answered ${response.status}.`;
    throw isBusy(response.status) ? new NotNow(answer) : new No(answer);
  }
  const picture = pictureIn(await topOf(response), address, { headline, robotsHeader: response.headers.get('x-robots-tag') ?? '' });
  if (!picture) throw new No('names no photo for this story, or asks not to show it.');
  return { ...picture, outlet, report: url };
}

async function ask({ title, reports }: Pick<Story, 'title' | 'reports'>): Promise<Answer> {
  const end = Date.now() + ALL_MS;
  let settled = true;
  for (const report of reports) {
    if (Date.now() > end) return { photo: null, settled: false };
    const headline = report === reports[0] ? undefined : title;
    try {
      return { photo: (await photoInFeed(report, headline)) ?? (await photoOnPage(report, headline)), settled: true };
    } catch (error) {
      const isFinal = error instanceof No;
      settled &&= isFinal;
      const reason = isFinal || error instanceof NotNow ? error.message : 'could not be reached in time.';
      console.warn(`[photos] ${new URL(report.url).hostname} ${reason}`);
    }
  }
  return { photo: null, settled };
}

/** A photo that was found is looked up again after a week, a missing one after six hours, and a problem after a quarter of an hour. */
const keepFor = ({ photo, settled }: Answer) => (photo ? 7 * A_DAY : settled ? 6 * AN_HOUR : 3 * A_MOMENT);
const answers = new Memory<Answer>(600);

/** False once an outlet is on the list of sites to leave out, also for a photo found before that. */
export const isWelcome = ({ src, report }: ReportPhoto): boolean => !isLeftOut(src) && !isLeftOut(report);

/** The photo of the first report that has one to show. Never throws. */
export async function reportPhoto(story: Pick<Story, 'title' | 'reports'>): Promise<Answer> {
  if (!story.reports.length) return { photo: null, settled: true };
  const key = `report-photo 1 ${story.reports.map(({ url }) => url).join(' ')}`;
  const answer = await answers.get(
    key,
    async () => {
      const known = await recall<Answer>(key);
      if (known) return known;
      const found = await ask(story);
      await keep(key, found, keepFor(found) / 1000);
      return found;
    },
    keepFor,
  );
  const { photo } = answer;
  if (!photo) return answer;
  if (!isWelcome(photo)) return { photo: null, settled: true };
  // The name is the one in the post, not the one that was remembered.
  const outlet = story.reports.find(({ url }) => url === photo.report)?.outlet ?? photo.outlet;
  return { ...answer, photo: { ...photo, outlet } };
}
