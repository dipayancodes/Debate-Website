/* Turns the community's Discord posts into plain data.
   Pure functions with no network and no Astro, so `npm test` can run them.

   Two rules hold throughout. A post that does not match the expected shape is
   ignored rather than guessed at, and nothing here ever returns markup: every
   value is plain text or a checked http(s) address. */

import { names } from '../../data/outlets.ts';
import { parseLongDate, toIsoDay } from '../dates.ts';

/** The parts of a Discord message this site looks at. */
export interface RawMessage {
  id: string;
  content?: string;
  timestamp: string;
  author?: { bot?: boolean };
  webhook_id?: string;
}

export interface Link {
  name: string;
  url: string;
  published?: string;
}

export interface Topic {
  date: string;
  question: string;
  background: string[];
  forCase: string[];
  againstCase: string[];
  terms: string[];
  sources: Link[];
  category?: string;
}

/** A news report that a story is based on. */
export interface Report {
  outlet: string;
  url: string;
}

export interface Story {
  title: string;
  /** Names the story's own page, once per day. */
  slug: string;
  body: string;
  /** Where it was read. Pages use this for one thing: the photo that came with the report, and its credit. */
  reports: Report[];
}

export interface NewsSection {
  name: string;
  slug: string;
  stories: Story[];
}

export interface Digest {
  date: string;
  sections: NewsSection[];
  storyCount: number;
}

/* ---------- shared helpers ---------- */

/** Drops role, member and channel mentions, custom emoji, and invisible characters. */
export const stripMentions = (text: string): string =>
  text
    .replace(/<(?:@[!&]?|#)\d+>/g, '')
    .replace(/<a?:\w+:\d+>/g, '')
    .replace(/@(?:everyone|here)\b/g, '')
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, '');

/** Discord markdown to plain text, on one line. */
export const plain = (text: string): string =>
  stripMentions(text)
    .replace(/\[([^\]]+)\]\(<?https?:\/\/[^)\s>]+>?\)/g, '$1')
    .replace(/(\*\*|__|~~|\|\||`)/g, '')
    .replace(/(^|[\s(])([*_])(?=\S)([^*_\n]*\S)\2(?=$|[\s.,;:!?)])/g, '$1$3')
    .replace(/\\([*_~`|>#\-[\]()])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

/** Only ordinary web addresses are ever linked. */
export function safeUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const ordinary = url.protocol === 'https:' || url.protocol === 'http:';
    return ordinary && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

const slugify = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'\u2018\u2019]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const isBullet = (line: string) => /^[•\-–*]\s+/.test(line);
const unbullet = (line: string) => plain(line.replace(/^[•\-–*]\s+/, ''));

/** Only automated posts count, so nobody can publish to the site by typing in the channel. */
const isAutomatedPost = (message: RawMessage) => message.author?.bot === true && !message.webhook_id;

/* ---------- topic of the day ---------- */

const TOPIC_HEADER = /\*\*TOPIC OF THE DAY\*\*(.*)$/im;
const FALLBACK_NOTICE = /topic service is unavailable/i;

type Part = 'background' | 'for' | 'against' | 'sources' | 'ignore';

export function parseTopic(message: RawMessage): Topic | null {
  if (!isAutomatedPost(message)) return null;
  const text = stripMentions((message.content ?? '').replace(/\r\n?/g, '\n'));
  const header = TOPIC_HEADER.exec(text);
  if (!header) return null;

  const topic: Topic = {
    date: parseLongDate(header[1]) ?? toIsoDay(new Date(message.timestamp)),
    question: '',
    background: [],
    forCase: [],
    againstCase: [],
    terms: [],
    sources: [],
  };

  let part: Part = 'ignore';
  let paragraph: string[] = [];
  const endParagraph = () => {
    const joined = plain(paragraph.join(' '));
    if (joined && !FALLBACK_NOTICE.test(joined)) topic.background.push(joined);
    paragraph = [];
  };

  for (const raw of text.slice(header.index + header[0].length).split('\n')) {
    const line = raw.trim();

    if (/^##?\s+/.test(line) && !topic.question) {
      topic.question = plain(line.replace(/^##?\s+/, ''));
      part = 'background';
      continue;
    }
    if (/^\*\*.*arguments?\s+for\b/i.test(line)) { endParagraph(); part = 'for'; continue; }
    if (/^\*\*.*arguments?\s+against\b/i.test(line)) { endParagraph(); part = 'against'; continue; }
    if (/^\*\*.*worth knowing/i.test(line)) {
      endParagraph();
      part = 'ignore';
      topic.terms = plain(line).replace(/^.*?worth knowing:?/i, '').split(',').map((t) => t.trim()).filter(Boolean);
      continue;
    }
    if (/^\*\*.*sources?\b/i.test(line)) { endParagraph(); part = 'sources'; continue; }
    if (line.startsWith('-#')) {
      endParagraph();
      part = 'ignore';
      const category = /category:\s*([^·|\n]+)/i.exec(line);
      if (category) topic.category = plain(category[1]);
      continue;
    }

    if (part === 'background') {
      if (line) paragraph.push(line);
      else endParagraph();
    } else if (part === 'for' && isBullet(line)) {
      topic.forCase.push(unbullet(line));
    } else if (part === 'against' && isBullet(line)) {
      topic.againstCase.push(unbullet(line));
    } else if (part === 'sources') {
      const link = /\[([^\]]+)\]\(<?(https?:\/\/[^)\s>]+)>?\)(?:\s*[—–-]\s*(\d{4}-\d{2}-\d{2}))?/.exec(line);
      const url = link && safeUrl(link[2]);
      if (link && url) topic.sources.push({ name: plain(link[1]), url, published: link[3] });
    }
  }
  endParagraph();

  // A question with no argument on one side is not a topic anyone can take up.
  return topic.question && topic.forCase.length && topic.againstCase.length ? topic : null;
}

/** Newest first, one per day. If a day was posted twice the later post wins. */
export function parseTopics(messages: RawMessage[]): Topic[] {
  const byDate = new Map<string, Topic>();
  for (const message of oldestFirst(messages)) {
    const topic = parseTopic(message);
    if (topic) byDate.set(topic.date, topic);
  }
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}

/* ---------- news ---------- */

/** The channel's capital headings, as the site writes them. */
const SECTION_NAMES: Record<string, string> = {
  'POLITICS AND GOVERNMENT': 'Politics and government',
  'LAW AND JUSTICE': 'Law and justice',
  'ECONOMICS AND BUSINESS': 'Economics and business',
  'PHILOSOPHY AND ETHICS': 'Philosophy and ethics',
  'RELIGION AND BELIEF': 'Religion and belief',
  'SCIENCE AND TECHNOLOGY': 'Science and technology',
  'ARTIFICIAL INTELLIGENCE': 'Artificial intelligence',
  'ENVIRONMENT AND CLIMATE': 'Environment and climate',
  'HEALTH AND MEDICINE': 'Health and medicine',
  HISTORY: 'History',
  EDUCATION: 'Education',
  'INTERNATIONAL RELATIONS': 'International relations',
  'SOCIETY AND CULTURE': 'Society and culture',
  SPORTS: 'Sport',
  'ENTERTAINMENT AND MEDIA': 'Entertainment and media',
};

const sectionName = (heading: string) => {
  const key = heading.toUpperCase();
  return SECTION_NAMES[key] ?? key.charAt(0) + key.slice(1).toLowerCase();
};

const DIGEST_HEADER = /\d+\s+stor(?:y|ies)\s+across\s+\d+\s+topics?/i;

/* The text of a story never says where it was read: no outlet names and no
   addresses. They sit on the last line of each story in the channel, and are
   kept apart from the text for the photo's credit. */
const SOURCES_LINE = /^[\s*_>#-]*sources?\s*:/i;
const SOURCES_AT_END = /\s*\bsources?\s*:(?=[^.!?]*https?:\/\/).*$/is;
const MARKDOWN_LINK = /\[[^\]]*\]\(<?https?:\/\/[^)\s>]+>?\)/g;
const ADDRESS = /<?\bhttps?:\/\/[^\s<>]+>?/g;

const linkWords = (link: string) => link.slice(1, link.indexOf(']'));

/** True for a line made of links and separators and nothing else. */
const isOnlyLinks = (line: string) =>
  /https?:\/\//.test(line) && !/[\p{L}\p{N}]/u.test(line.replace(MARKDOWN_LINK, '').replace(ADDRESS, ''));

/** A headline without the writer's name that some outlets put behind a bar. */
const headline = (text: string) => plain(text.replace(ADDRESS, '')).replace(/^(.{20,}?)\s+\|\s+[^|]{2,40}$/, '$1');

function storyText(lines: string[]): string {
  const kept: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (SOURCES_LINE.test(line)) break;
    if (line && !isOnlyLinks(line)) kept.push(line);
  }
  const text = plain(kept.join(' ').replace(SOURCES_AT_END, '').replace(MARKDOWN_LINK, linkWords).replace(ADDRESS, ''))
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/[\s\u00b7|,;]+$/, '');
  // Some reports arrive cut off in the middle of a sentence. Say so.
  return /[\p{L}\p{N}]$/u.test(text) ? `${text}\u2026` : text;
}

const NAMED_LINK = /\[([^\]]*)\]\(<?(https?:\/\/[^)\s>]+)>?\)/g;
const NAME_AND_ADDRESS = /([^\n<>\u00b7|,;]*)<?\b(https?:\/\/[^\s<>]+)>?/g;
const MOST_REPORTS = 3;

/** The reports named under a story, such as "Sources: The Example <address> \u00b7 Sample Herald <address>". */
function reportsIn(text: string): Report[] {
  const reports: Report[] = [];
  for (const [, before, address] of text.replace(NAMED_LINK, '$1 <$2>').matchAll(NAME_AND_ADDRESS)) {
    const url = safeUrl(address);
    if (!url || reports.some((report) => report.url === url)) continue;
    const name = plain(before).replace(/^.*\bsources?\s*:\s*/i, '').replace(/^[\s\-#*]+/, '');
    // A whole sentence in front of an address is the story itself, not a name.
    const isName = name && name.length <= 40 && !/[.!?]\s*$/.test(name) && !/[.!?]\s+\p{Lu}\p{Ll}+\s\p{Ll}/u.test(name);
    const site = new URL(url).hostname.replace(/^www\./, '');
    reports.push({ outlet: isName ? name : (names[site] ?? site), url });
  }
  return reports.slice(0, MOST_REPORTS);
}

/** The opening message of a day's digest. Returns the day it covers. */
export function parseDigestHeader(message: RawMessage): string | null {
  if (!isAutomatedPost(message)) return null;
  const text = message.content ?? '';
  if (!DIGEST_HEADER.test(text) || text.trimStart().startsWith('# ')) return null;
  return parseLongDate(text) ?? toIsoDay(new Date(message.timestamp));
}

/** One subject's message, holding one or more stories. */
export function parseNewsSection(message: RawMessage): NewsSection | null {
  if (!isAutomatedPost(message)) return null;
  const text = stripMentions((message.content ?? '').replace(/\r\n?/g, '\n')).trim();
  const heading = /^#\s+(.+)$/m.exec(text);
  if (!heading || heading.index !== 0) return null;

  const name = sectionName(plain(heading[1]).replace(/\s*\(continued\)\s*$/i, ''));
  const stories: Story[] = [];

  for (const block of text.split(/^##\s+/m).slice(1)) {
    const [title = '', ...rest] = block.split('\n');
    const story = { title: headline(title), slug: '', body: storyText(rest), reports: reportsIn(rest.join('\n')) };
    if (story.title && story.body) stories.push(story);
  }

  return stories.length ? { name, slug: slugify(name), stories } : null;
}

/** Groups a run of channel messages into daily digests, newest first. */
export function parseDigests(messages: RawMessage[]): Digest[] {
  const byDate = new Map<string, Digest>();
  let current: Digest | null = null;

  for (const message of oldestFirst(messages)) {
    const date = parseDigestHeader(message);
    if (date) {
      // Posted twice in a day: the later run replaces the earlier one.
      current = { date, sections: [], storyCount: 0 };
      byDate.set(date, current);
      continue;
    }
    const section = parseNewsSection(message);
    if (!section || !current) continue;
    const existing = current.sections.find((s) => s.slug === section.slug);
    if (existing) existing.stories.push(...section.stories);
    else current.sections.push(section);
    current.storyCount += section.stories.length;
  }

  const digests = [...byDate.values()].filter((d) => d.storyCount > 0);
  digests.forEach(nameStories);
  return digests.sort((a, b) => b.date.localeCompare(a.date));
}

/** Gives every story of a day an address of its own, short enough to share. */
function nameStories(digest: Digest) {
  const taken = new Set<string>();
  for (const story of digest.sections.flatMap((section) => section.stories)) {
    const whole = slugify(story.title) || 'story';
    const base = whole.length <= 70 ? whole : whole.slice(0, 71).replace(/-[^-]*$/, '');
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    taken.add(slug);
    story.slug = slug;
  }
}

/* ---------- ordering ---------- */

/** Discord ids are 64-bit numbers in time order, too large for a JS number. */
const byId = (a: RawMessage, b: RawMessage) => {
  const [x, y] = [BigInt(a.id), BigInt(b.id)];
  return x < y ? -1 : x > y ? 1 : 0;
};
const oldestFirst = (messages: RawMessage[]) => [...messages].sort(byId);

const DISCORD_EPOCH = 1420070400000;

/** The UTC day a message or server was created, read from its id. */
export const dayOf = (id: string): string =>
  toIsoDay(new Date(Number(BigInt(id) >> 22n) + DISCORD_EPOCH));

/** The id a message would have at the first instant of a UTC day, for asking Discord "after this". */
export const idAtStartOf = (isoDay: string): string =>
  ((BigInt(Date.parse(`${isoDay}T00:00:00Z`)) - BigInt(DISCORD_EPOCH)) << 22n).toString();
