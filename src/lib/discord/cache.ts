/* A small memory for each running copy of the site. It keeps one busy minute
   from turning into many calls to Discord, it answers with the last good copy
   for up to an hour if Discord is down, and it waits a moment before asking
   again after a failure.

   When many visitors arrive at once the host starts several copies, and Discord
   turns some of them away. What is marked as shared is then taken from a copy
   that had better luck. Only posts are shared, never anything about members. */

import { waitUntil } from '@vercel/functions';
import { keep, recall } from '../shared-memory.ts';

type Entry = { at: number; value: unknown };
const entries = new Map<string, Entry>();
const pending = new Map<string, Promise<unknown>>();
const failures = new Map<string, { at: number; error: unknown }>();
const MAX_ENTRIES = 60;
const OLDEST_FALLBACK_MS = 60 * 60 * 1000;
const PAUSE_AFTER_FAILURE_MS = 15 * 1000;

const A_DAY = 24 * 60 * 60;
const sharedKey = (key: string) => `discord 1 ${key}`;
const lastShared = new Map<string, string>();

/** Hands a good answer to the other copies, unless it is the one they have already. */
function share(key: string, entry: Entry) {
  const text = JSON.stringify(entry.value);
  if (!text || lastShared.get(key) === text) return;
  if (lastShared.size > MAX_ENTRIES) lastShared.clear();
  lastShared.set(key, text);
  waitUntil(keep(sharedKey(key), entry, A_DAY));
}

export async function remember<T>(key: string, seconds: number, load: () => Promise<T>, { shared = false } = {}): Promise<T> {
  const known = entries.get(key);
  if (known && Date.now() - known.at < seconds * 1000) return known.value as T;

  const fallback = async (error: unknown): Promise<T> => {
    if (known && Date.now() - known.at < OLDEST_FALLBACK_MS) return known.value as T;
    const theirs = shared ? await recall<Entry>(sharedKey(key)) : null;
    if (!theirs) throw error;
    entries.set(key, theirs);
    return theirs.value as T;
  };
  const failed = failures.get(key);
  if (failed && Date.now() - failed.at < PAUSE_AFTER_FAILURE_MS) return fallback(failed.error);

  // Visitors who arrive together share one call.
  const running = pending.get(key);
  if (running) return running as Promise<T>;

  const task = load()
    .then((value) => {
      failures.delete(key);
      const entry = { at: Date.now(), value };
      entries.delete(key);
      entries.set(key, entry);
      if (shared) share(key, entry);
      if (entries.size > MAX_ENTRIES) entries.delete(entries.keys().next().value as string);
      return value;
    })
    .catch((error: unknown) => {
      if (failures.size > MAX_ENTRIES) failures.clear();
      failures.set(key, { at: Date.now(), error });
      return fallback(error);
    })
    .finally(() => pending.delete(key));

  pending.set(key, task);
  return task;
}
