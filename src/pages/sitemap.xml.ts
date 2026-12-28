import type { APIRoute } from 'astro';
import { shareFor } from '../lib/cache-control';
import { getTopics } from '../lib/discord';

export const prerender = false;

const pages = [
  '/', '/topic', '/news', '/playground', '/playground/motions', '/playground/fallacies', '/playground/rebuttal',
  '/timer', '/formats', '/how-it-works', '/community', '/standards', '/getting-started',
];

export const GET: APIRoute = async ({ site }) => {
  const { ok, items } = await getTopics();
  const address = (path: string) => new URL(path, site).href;
  const entries = [
    ...pages.map((path) => `<url><loc>${address(path)}</loc></url>`),
    ...items.map((t) => `<url><loc>${address(`/topic/${t.date}`)}</loc><lastmod>${t.date}</lastmod></url>`),
  ];
  const headers = new Headers({ 'Content-Type': 'application/xml; charset=utf-8' });
  shareFor(headers, ok);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`,
    { headers },
  );
};
