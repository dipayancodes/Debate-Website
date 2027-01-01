/* Finds the photos for the latest news ahead of time. The host opens this address
   once a night, an hour after the news is posted (see vercel.json), so the photos
   are there for the first reader, and while the outlets still list the stories. */
import type { APIRoute } from 'astro';
import { getNews } from '../../lib/discord';
import { allStories } from '../../lib/news';
import { reportPhoto } from '../../lib/report-photo';

export const prerender = false;

export const GET: APIRoute = async () => {
  const [latest] = (await getNews()).items;
  if (latest) await Promise.all(allStories(latest).map(({ story }) => reportPhoto(story)));
  return new Response(null, { status: 204, headers: { 'X-Robots-Tag': 'noindex' } });
};
