/* A small memory for each running copy of the site. It keeps one busy minute
   from turning into many calls to Discord, it answers with the last good copy
   for up to an hour if Discord is down, and it waits a moment before asking
   again after a failure. */

type Entry = { at: number; value: unknown };
const entries = new Map<string, Entry>();
const pending = new Map<string, Promise<unknown>>();
const failures = new Map<string, { at: number; error: unknown }>();
const MAX_ENTRIES = 60;
const OLDEST_FALLBACK_MS = 60 * 60 * 1000;
const PAUSE_AFTER_FAILURE_MS = 15 * 1000;

export async function remember<T>(key: string, seconds: number, load: () => Promise<T>): Promise<T> {
  const known = entries.get(key);
  if (known && Date.now() - known.at < seconds * 1000) return known.value as T;

  const fallback = (error: unknown): T => {
    if (known && Date.now() - known.at < OLDEST_FALLBACK_MS) return known.value as T;
    throw error;
  };
  const failed = failures.get(key);
  if (failed && Date.now() - failed.at < PAUSE_AFTER_FAILURE_MS) return fallback(failed.error);

  // Visitors who arrive together share one call.
  const running = pending.get(key);
  if (running) return running as Promise<T>;

  const task = load()
    .then((value) => {
      failures.delete(key);
      entries.delete(key);
      entries.set(key, { at: Date.now(), value });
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
