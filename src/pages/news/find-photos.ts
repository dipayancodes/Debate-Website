/* Finds the photos for the latest news ahead of time. The host opens this address
   once a night, an hour after the news is posted (see vercel.json), so the photos
   are there for the first reader, and while the outlets still list the stories. */
import type { APIRoute } from 'astro';
import { getNews } from '../../lib/discord';
import { photosOf } from '../../lib/news-photos';

export const prerender = false;

const LONGEST = 50_000;

export const GET: APIRoute = async () => {
  const [latest] = (await getNews()).items;
  if (latest) await photosOf(latest, LONGEST);
  return new Response(null, { status: 204, headers: { 'X-Robots-Tag': 'noindex' } });
};
