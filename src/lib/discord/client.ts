/* The only file that talks to Discord. Server only: importing the token below
   into browser code is a build error. */

import { DISCORD_BOT_TOKEN } from 'astro:env/server';
import type { RawMessage } from './parse.ts';

const API = 'https://discord.com/api/v10';
const TIMEOUT_MS = 4000;
const PAGE_SIZE = 100;

/** True once the owner has added the token in the hosting dashboard. */
export const isConnected = (): boolean => Boolean(DISCORD_BOT_TOKEN);

/** What went wrong, in words that are safe to write to a log. */
export class DiscordError extends Error {}

const HINTS: Record<number, string> = {
  401: 'the token was not accepted. Check DISCORD_BOT_TOKEN, then redeploy.',
  403: 'the bot cannot see this channel. It needs View Channel and Read Message History.',
  404: 'the channel was not found. Check the ids in src/lib/discord/config.ts.',
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(path: string, retried = false): Promise<unknown> {
  const response = await fetch(`${API}${path}`, {
    headers: {
      Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
      'User-Agent': 'DiscordBot (https://www.debatetoday.org, 1.0)',
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (response.status === 429 && !retried) {
    const seconds = Number(response.headers.get('retry-after') ?? 1);
    if (seconds <= 2) {
      await wait(seconds * 1000 + 50);
      return request(path, true);
    }
  }
  if (!response.ok) {
    throw new DiscordError(HINTS[response.status] ?? `Discord answered ${response.status}.`);
  }
  return response.json();
}

/** Up to 100 messages. With `after`, the ones that follow that id; otherwise the newest. */
export async function fetchMessages(
  channelId: string,
  options: { after?: string; before?: string } = {},
): Promise<RawMessage[]> {
  if (!isConnected()) throw new DiscordError('no token yet.');
  const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (options.after) query.set('after', options.after);
  if (options.before) query.set('before', options.before);

  return (await request(`/channels/${channelId}/messages?${query}`)) as RawMessage[];
}

/** Walks back through a channel until `enough` says stop, or the page limit is reached. */
export async function fetchHistory(
  channelId: string,
  enough: (messages: RawMessage[]) => boolean,
  maxPages = 4,
): Promise<RawMessage[]> {
  const all: RawMessage[] = [];
  for (let page = 0; page < maxPages; page++) {
    const batch = await fetchMessages(channelId, { before: all.at(-1)?.id });
    all.push(...batch);
    if (batch.length < PAGE_SIZE || enough(all)) break;
  }
  return all;
}
