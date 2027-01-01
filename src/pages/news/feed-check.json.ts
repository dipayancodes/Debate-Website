/* For one check only, then removed: which public news feeds answer, and whether they carry pictures. */
import type { APIRoute } from 'astro';

export const prerender = false;

const FEEDS = [
  'https://www.scmp.com/rss/91/feed', 'https://www.scmp.com/rss/92/feed', 'https://www.scmp.com/rss/5/feed', 'https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms',
  'https://timesofindia.indiatimes.com/rssfeedstopstories.cms', 'https://www.dawn.com/feeds/home', 'https://api.axios.com/feed/', 'https://api.axios.com/feed/politics',
  'https://thehill.com/homenews/feed/', 'https://thehill.com/feed/', 'https://www.courthousenews.com/feed/', 'https://religionnews.com/feed/', 'https://thediplomat.com/feed/',
  'https://feeds.skynews.com/feeds/rss/home.xml', 'https://feeds.skynews.com/feeds/rss/us.xml', 'https://feeds.npr.org/1001/rss.xml', 'https://feeds.npr.org/1014/rss.xml',
];
const HEADERS = { 'User-Agent': 'DebateToday/1.0 (+https://www.debatetoday.org)', Accept: 'application/rss+xml, application/xml, text/xml' };

export const GET: APIRoute = async () => {
  const feeds = await Promise.all(
    FEEDS.map(async (feed) => {
      const started = Date.now();
      try {
        const robots = await fetch(new URL('/robots.txt', feed), { headers: HEADERS, signal: AbortSignal.timeout(5000) }).then((r) => r.status, () => 0);
        const response = await fetch(feed, { headers: HEADERS, signal: AbortSignal.timeout(8000) });
        const text = response.ok ? await response.text() : '';
        const items = text.match(/<(?:item|entry)[\s>][\s\S]*?<\/(?:item|entry)>/g) ?? [];
        const links = items.map((item) => /<link[^>]*>(?:<!\[CDATA\[)?\s*([^<\]]+)/.exec(item)?.[1]?.trim() ?? /<link[^>]*href="([^"]+)/.exec(item)?.[1] ?? '');
        const pictures = items.map((item) => [...item.matchAll(/<(media:content|media:thumbnail|enclosure)\b[^>]*>/g)].map((m) => m[0]).join(' ') || (/<img[^>]+src=(?:"|&quot;)([^"&]+)/.exec(item)?.[0] ?? /&lt;img[^&]+/.exec(item)?.[0] ?? ''));
        const dates = items.map((item) => Date.parse(/<(?:pubDate|published|dc:date|updated)[^>]*>([^<]+)/.exec(item)?.[1] ?? '')).filter(Boolean);
        return { feed, robots, status: response.status, items: items.length, withPicture: pictures.filter(Boolean).length, hours: dates.length ? Math.round((Date.now() - Math.min(...dates)) / 36e5) : null, sample: pictures.find(Boolean)?.slice(0, 260), link: links[0]?.slice(0, 120), links: links.map((l) => l.split('?')[0].slice(-60)), ms: Date.now() - started };
      } catch (error) {
        return { feed, error: String(error).slice(0, 80), ms: Date.now() - started };
      }
    }),
  );
  return Response.json({ feeds }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
};
