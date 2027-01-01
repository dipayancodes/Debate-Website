/* A memory shared by every running copy of the site. The host keeps it, also from
   one version of the site to the next. Anywhere else it lasts as long as the
   program. Losing it costs a moment, never a page, so nothing here ever fails. */
import { getCache } from '@vercel/functions';

const PATIENCE = 800;

/** What `work` gives, or `instead` when it takes longer than `ms` or fails. */
export async function within<T, U>(ms: number, work: Promise<T>, instead: U): Promise<T | U> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<U>((done) => { timer = setTimeout(done, ms, instead); });
  try {
    return await Promise.race([work, late]);
  } catch {
    return instead;
  } finally {
    clearTimeout(timer);
  }
}

export const recall = async <T>(key: string): Promise<T | null> => (await within(PATIENCE, getCache().get(key), null)) as T | null;

export const keep = async (key: string, value: unknown, seconds: number): Promise<void> =>
  within(PATIENCE, getCache().set(key, value, { ttl: seconds }), undefined);
