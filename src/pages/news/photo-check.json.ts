/* For one check only, then removed: which outlets let this site show their photos. */
import type { APIRoute } from 'astro';
import { isIsoDay } from '../../lib/dates';
import { getDigest } from '../../lib/discord';
import { allStories } from '../../lib/news';
import { reportPhoto } from '../../lib/report-photo';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const date = url.searchParams.get('date') ?? undefined;
  const digest = isIsoDay(date) ? (await getDigest(date)).item : undefined;
  const notes: string[] = [];
  const warn = console.warn;
  console.warn = (...words) => notes.push(words.join(' '));
  const stories = await Promise.all(
    (digest ? allStories(digest) : []).map(async ({ story }) => {
      const started = Date.now();
      const { photo, settled } = await reportPhoto(story);
      return { slug: story.slug, asked: story.reports.map((r) => r.outlet), outlet: photo?.outlet, src: photo?.src, shows: photo?.shows, settled, ms: Date.now() - started };
    }),
  );
  console.warn = warn;
  return Response.json({ stories, notes }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
};
