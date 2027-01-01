/* For one check only, then removed: why three outlets do not answer. */
import type { APIRoute } from 'astro';

export const prerender = false;

const ADDRESSES = [
  'https://www.npr.org/robots.txt', 'https://www.npr.org/2026/12/31/nx-s1-6097400/trump-dc-golf-course-planning-commission-approval', 'https://feeds.npr.org/1001/rss.xml',
  'https://feeds.npr.org/robots.txt', 'https://api.axios.com/robots.txt', 'https://api.axios.com/feed/', 'https://www.washingtonpost.com/robots.txt', 'https://feeds.washingtonpost.com/rss/world',
  'https://static.politico.com/robots.txt', 'https://rss.politico.com/robots.txt', 'https://rss.nytimes.com/robots.txt', 'https://undark.org/robots.txt', 'https://www.espncricinfo.com/robots.txt',
  'https://www.cnbc.com/robots.txt', 'https://religionnews.com/feed/', 'https://www.courthousenews.com/feed/', 'https://insideclimatenews.org/feed/', 'https://mexiconewsdaily.com/feed/',
];
const HEADERS = { 'User-Agent': 'DebateToday/1.0 (+https://www.debatetoday.org)', 'Accept-Language': 'en' };

export const GET: APIRoute = async () => {
  const answers = await Promise.all(
    ADDRESSES.map(async (address) => {
      const started = Date.now();
      try {
        const response = await fetch(address, { headers: HEADERS, signal: AbortSignal.timeout(20_000) });
        const first = Date.now() - started;
        const text = await response.text();
        const item = /<item[\s>][\s\S]*?<\/item>/.exec(text)?.[0];
        return { address, status: response.status, first, ms: Date.now() - started, size: text.length, text: item ? [item.slice(0, 1500), ...(item.match(/<img[^>]*>/g) ?? []).slice(0, 3)] : /robots/.test(address) ? text.slice(0, 1600) : text.slice(0, 200) };
      } catch (error) {
        return { address, error: String(error).slice(0, 90), ms: Date.now() - started };
      }
    }),
  );
  return Response.json({ answers }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
};
