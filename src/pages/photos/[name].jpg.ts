/* Serves the news photos from this site's own address, so nobody who reads the
   news is sent to another server. Only photos on the site's own list, in the
   sizes the pages use. Each one is fetched once and then kept for a year. */
import type { APIRoute } from 'astro';
import { originalOf } from '../../lib/photos';

export const prerender = false;

const A_YEAR = 31_536_000;

export const GET: APIRoute = async ({ params }) => {
  const [, id, width] = /^([a-z0-9-]+)-(\d{3,4})$/.exec(params.name ?? '') ?? [];
  const original = id ? originalOf(id, Number(width)) : null;
  if (!original) return new Response('There is no photo here.', { status: 404 });

  try {
    const response = await fetch(original, {
      // Wikimedia asks every program that reads from it to say who it is.
      headers: { 'User-Agent': 'DebateToday/1.0 (+https://www.debatetoday.org)' },
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok && response.headers.get('Content-Type')?.startsWith('image/')) {
      return new Response(await response.arrayBuffer(), {
        headers: {
          'Content-Type': response.headers.get('Content-Type')!,
          'Cache-Control': `public, max-age=${A_YEAR}, s-maxage=${A_YEAR}, immutable`,
          'X-Robots-Tag': 'noindex',
        },
      });
    }
    console.warn(`[photos] ${id}: Wikimedia answered ${response.status}.`);
  } catch {
    console.warn(`[photos] ${id}: could not reach Wikimedia.`);
  }
  // The browser can still get it from there itself.
  return new Response(null, { status: 302, headers: { Location: original, 'Cache-Control': 'public, max-age=0, s-maxage=60' } });
};
