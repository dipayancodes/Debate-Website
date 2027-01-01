/* The photos for one day of news. Every story has one from this site's library.
   Where its news outlet has a photo to show, that one goes first.

   The outlets are asked once for the whole day, and the answers are remembered
   together. So a page reads them in one go and never keeps an outlet, or Discord,
   busy with a request for each photo. */
import { waitUntil } from '@vercel/functions';
import type { Digest } from './discord/parse.ts';
import { allStories } from './news.ts';
import { photosFor, type Photo } from './photos.ts';
import { isWelcome, reportPhoto, type ReportPhoto } from './report-photo.ts';
import { keep, recall, within } from './shared-memory.ts';

export interface StoryPhoto {
  /** The one that came with the news report. It loads from the outlet that owns it. */
  own: ReportPhoto | null;
  /** The one from this site's library, for a story without one or when it does not load. */
  library: Photo;
}

/** By the story's slug. */
type Sheet = Record<string, ReportPhoto | null>;

const A_QUARTER = 15 * 60;
const A_WEEK = 7 * 24 * 60 * 60;

/** Changes when a story is added, taken down or gets another report. */
function keyOf(digest: Digest): string {
  let hash = 2166136261;
  for (const { story } of allStories(digest)) {
    for (const letter of `${story.slug} ${story.reports.map(({ url }) => url).join(' ')}\n`) hash = Math.imul(hash ^ letter.codePointAt(0)!, 16777619);
  }
  // The number goes up when photos are found in a new way, here and in report-photo.ts, so nothing old is used.
  return `news-photos 2 ${digest.date} ${(hash >>> 0).toString(36)}`;
}

const running = new Map<string, { sheet: Sheet; done: Promise<unknown> }>();

/** Asks for every photo of a day, unless somebody is already doing that. */
function find(digest: Digest, key: string) {
  let job = running.get(key);
  if (!job) {
    const sheet: Sheet = {};
    const done = Promise.all(
      allStories(digest).map(async ({ story }) => {
        const { photo, settled } = await reportPhoto(story);
        sheet[story.slug] = photo;
        return settled;
      }),
    )
      .then((settled) => keep(key, sheet, settled.every(Boolean) ? A_WEEK : A_QUARTER))
      .finally(() => running.delete(key));
    running.set(key, (job = { sheet, done }));
    // The reader gets the page meanwhile, and the next one gets all the photos.
    waitUntil(done);
  }
  return job;
}

/** The photos for a day's news, by the story's slug. `complete` is false while some are still being looked up. */
export async function photosOf(digest: Digest, patience = 2500): Promise<{ photos: Map<string, StoryPhoto>; complete: boolean }> {
  const key = keyOf(digest);
  let complete = true;
  let sheet = await recall<Sheet>(key);
  if (!sheet) {
    const job = find(digest, key);
    complete = await within(patience, job.done.then(() => true), false);
    sheet = job.sheet;
  }
  const library = photosFor(digest);
  const photos = allStories(digest).map(({ story: { slug } }): [string, StoryPhoto] => {
    const own = sheet[slug] ?? null;
    return [slug, { own: own && isWelcome(own) ? own : null, library: library.get(slug)! }];
  });
  return { photos: new Map(photos), complete };
}
