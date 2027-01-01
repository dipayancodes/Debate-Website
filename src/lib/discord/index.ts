/* What the pages ask for. Every function here answers, whatever Discord does:
   when a feed cannot be read the page gets an empty result and says so in its
   own words. A failure is never a broken page. */

import { CHANNELS, GUILD_ID } from './config.ts';
import { DiscordError, fetchHistory, fetchMessages, isConnected } from './client.ts';
import { remember } from './cache.ts';
import { toIsoDay } from '../dates.ts';
import { dayOf, idAtStartOf, parseDigests, parseTopics, type Digest, type RawMessage, type Topic } from './parse.ts';

export type { Digest, NewsSection, Report, Story, Topic } from './parse.ts';

const MINUTE = 60;
const TOPICS_WANTED = 14;
const DAYS_OF_NEWS = 5;
/** For posts only. What Discord says about who is online stays with the copy that asked. */
const SHARED = { shared: true };

/** `ok` is false when the channel could not be read, so the page is not cached for long. */
export type Feed<T> = { ok: boolean; items: T[] };
export type Lookup<T> = { ok: boolean; item?: T };

/** Says what went wrong in the server log. Never includes the token or anyone's name. */
function report(what: string, error: unknown) {
  const reason =
    error instanceof DiscordError ? error.message
    : error instanceof Error && error.name === 'TimeoutError' ? 'Discord took too long to answer.'
    : 'could not reach Discord.';
  console.warn(`[discord] ${what}: ${reason}`);
}

async function safely<T>(what: string, work: () => Promise<T>, empty: T): Promise<{ ok: boolean; value: T }> {
  if (!isConnected()) return { ok: false, value: empty }; // Expected until the token is added.
  try {
    return { ok: true, value: await work() };
  } catch (error) {
    report(what, error);
    return { ok: false, value: empty };
  }
}

/** Discord blanks the text of posts for bots without the Message Content switch. */
function checkText(messages: RawMessage[]) {
  const automated = messages.filter((m) => m.author?.bot);
  if (automated.length && automated.every((m) => !m.content)) {
    throw new DiscordError('posts arrive without their text. Turn on Message Content Intent for this bot.');
  }
}

/** The server opened on this day, so nothing can be older. */
const FIRST_DAY = dayOf(GUILD_ID);
const mayHavePosts = (date: string) => date >= FIRST_DAY && date <= toIsoDay(new Date());

/** Recent topics, newest first. The first one is the topic of the day. */
export async function getTopics(): Promise<Feed<Topic>> {
  const { ok, value } = await safely(
    'topic of the day',
    () =>
      remember('topics', MINUTE, async () => {
        const messages = await fetchHistory(
          CHANNELS.topicOfTheDay,
          (all) => parseTopics(all).length >= TOPICS_WANTED,
        );
        const topics = parseTopics(messages);
        if (!topics.length) checkText(messages);
        return topics.slice(0, TOPICS_WANTED);
      }, SHARED),
    [] as Topic[],
  );
  return { ok, items: value };
}

export async function getTopic(date: string): Promise<Lookup<Topic>> {
  if (!mayHavePosts(date)) return { ok: true };
  const recent = await getTopics();
  const found = recent.items.find((t) => t.date === date);
  if (found || !recent.ok) return { ok: recent.ok, item: found };

  const { ok, value } = await safely(
    `topic for ${date}`,
    () =>
      remember(`topic:${date}`, 60 * MINUTE, async () =>
        parseTopics(await fetchMessages(CHANNELS.topicOfTheDay, { after: idAtStartOf(date) })).find(
          (t) => t.date === date,
        ),
      SHARED),
    undefined,
  );
  return { ok, item: value };
}

/** Recent daily digests, newest first. */
export async function getNews(): Promise<Feed<Digest>> {
  const { ok, value } = await safely(
    'news',
    () =>
      remember('news', MINUTE, async () => {
        const messages = await fetchHistory(CHANNELS.news, (all) => parseDigests(all).length >= DAYS_OF_NEWS, 3);
        const digests = parseDigests(messages);
        if (!digests.length) checkText(messages);
        return digests.slice(0, DAYS_OF_NEWS);
      }, SHARED),
    [] as Digest[],
  );
  return { ok, items: value };
}

export async function getDigest(date: string): Promise<Lookup<Digest>> {
  if (!mayHavePosts(date)) return { ok: true };
  const recent = await getNews();
  const found = recent.items.find((d) => d.date === date);
  if (found || !recent.ok) return { ok: recent.ok, item: found };

  const { ok, value } = await safely(
    `news for ${date}`,
    () =>
      remember(`news:${date}`, 60 * MINUTE, async () =>
        parseDigests(await fetchMessages(CHANNELS.news, { after: idAtStartOf(date) })).find((d) => d.date === date),
      SHARED),
    undefined,
  );
  return { ok, item: value };
}

/* ---------- the community itself ---------- */

export interface Community {
  /** How many people Discord says are online. */
  online: number;
  /** Rooms with somebody in them, busiest first. Names of rooms, never of people. */
  busyRooms: { name: string; people: number }[];
}

interface Widget {
  presence_count?: number;
  instant_invite?: string | null;
  channels?: { id: string; name: string }[];
  members?: { channel_id?: string | null }[];
}

/* The server's public JSON endpoint. It needs no token. It also lists members
   by name, which is why it is read here, on the server, and only the counts
   below are ever passed on. */
const readWidget = () =>
  remember('widget', MINUTE, async (): Promise<Widget> => {
    const response = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/widget.json`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new DiscordError(`the widget answered ${response.status}.`);
    return (await response.json()) as Widget;
  });

const AWAY_ROOM = /\bafk\b/i;

export async function getCommunity(): Promise<Community | null> {
  try {
    const widget = await readWidget();
    const names = new Map((widget.channels ?? []).map((c) => [c.id, c.name.replace(/^[^\p{L}\p{N}]+/u, '').trim()]));
    const counts = new Map<string, number>();
    for (const member of widget.members ?? []) {
      const name = member.channel_id && names.get(member.channel_id);
      if (name && !AWAY_ROOM.test(name)) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return {
      online: widget.presence_count ?? 0,
      busyRooms: [...counts].map(([name, people]) => ({ name, people })).sort((a, b) => b.people - a.people),
    };
  } catch (error) {
    report('community', error);
    return null;
  }
}

/** Only a genuine Discord invitation is ever followed. */
const INVITE = /^https:\/\/(?:discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]+$/;

/** A working invitation, or null. The server's own invitations expire daily, so this is asked for each time. */
export async function getInvite(permanent?: string): Promise<string | null> {
  if (permanent && INVITE.test(permanent)) return permanent;
  try {
    const { instant_invite: invite } = await readWidget();
    return invite && INVITE.test(invite) ? invite : null;
  } catch (error) {
    report('invitation', error);
    return null;
  }
}
