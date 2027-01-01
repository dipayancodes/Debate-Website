/* The photo of one story. Sends the browser on to the picture that came with the
   news report, at the outlet that owns it, or to a photo from this site's own
   library when the outlet has none to show. Nothing of the outlet's is kept here. */
import type { APIRoute } from 'astro';
import { isIsoDay } from '../../../../lib/dates';
import { getDigest } from '../../../../lib/discord';
import { allStories } from '../../../../lib/news';
import { addressOf, photosFor, WIDTHS } from '../../../../lib/photos';
import { reportPhoto } from '../../../../lib/report-photo';

export const prerender = false;

const nothing = (status: number, seconds: number) =>
  new Response('There is no photo here.', { status, headers: { 'Cache-Control': `public, max-age=0, s-maxage=${seconds}` } });

export const GET: APIRoute = async ({ params }) => {
  const { date, slug } = params;
  const width = WIDTHS.find((w) => String(w) === params.width);
  if (!isIsoDay(date) || !width) return nothing(404, 300);

  const { ok, item: digest } = await getDigest(date);
  const story = digest && allStories(digest).find((entry) => entry.story.slug === slug)?.story;
  if (!story) return nothing(ok ? 404 : 503, ok ? 300 : 10);

  const { photo, settled } = await reportPhoto(story);
  return new Response(null, {
    status: 302,
    headers: {
      Location: photo?.src ?? addressOf(photosFor(digest).get(story.slug)!, width),
      // A day for a photo that was found. Without one it is worth another look sooner.
      'Cache-Control': photo
        ? 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800'
        : `public, max-age=0, s-maxage=${settled ? 3600 : 300}`,
      'X-Robots-Tag': 'noindex',
    },
  });
};
