/* For one check only, then removed: which outlets let this site show their photos. */
import type { APIRoute } from 'astro';
import { picturesInFeed, reportPhoto } from '../../lib/report-photo';

export const prerender = false;

const FEEDS = [
  "https://abcnews.go.com/abcnews/usheadlines",
  "https://aeon.co/feed.rss",
  "https://api.axios.com/feed/",
  "https://cruxnow.com/feed/",
  "https://dailynous.com/feed/",
  "https://deadline.com/feed/",
  "https://en.mercopress.com/rss/",
  "https://en.yna.co.kr/RSS/news.xml",
  "https://english.kyodonews.net/rss/kyodonews-fzone.xml",
  "https://feeds.abcnews.com/abcnews/topstories",
  "https://feeds.arstechnica.com/arstechnica/technology-lab",
  "https://feeds.bbci.co.uk/news/rss.xml",
  "https://feeds.bloomberg.com/economics/news.rss",
  "https://feeds.content.dowjones.io/public/rss/mw_topstories",
  "https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada",
  "https://feeds.feedburner.com/ndtvnews-top-stories",
  "https://feeds.nbcnews.com/nbcnews/public/news",
  "https://feeds.npr.org/1001/rss.xml",
  "https://feeds.skynews.com/feeds/rss/home.xml",
  "https://feeds.washingtonpost.com/rss/world",
  "https://foreignpolicy.com/feed/",
  "https://fortune.com/feed",
  "https://globalnews.ca/feed/",
  "https://grist.org/feed/",
  "https://hechingerreport.org/feed",
  "https://indianexpress.com/feed/",
  "https://insideclimatenews.org/feed/",
  "https://kffhealthnews.org/feed/",
  "https://kyivindependent.com/news-archive/rss/",
  "https://medicalxpress.com/rss-feed/",
  "https://mexiconewsdaily.com/feed/",
  "https://mg.co.za/feed",
  "https://nation.africa/kenya/rss.xml",
  "https://news.mongabay.com/feed/",
  "https://news.un.org/feed/subscribe/en/news/all/rss.xml",
  "https://phys.org/rss-feed/breaking/",
  "https://religionnews.com/feed/",
  "https://riotimesonline.com/feed/",
  "https://rss.csmonitor.com/feeds/all",
  "https://rss.dw.com/rdf/rss-en-all",
  "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
  "https://rss.politico.com/politics-news.xml",
  "https://scroll.in/feeds/latest.rss",
  "https://techcrunch.com/feed/",
  "https://the-decoder.com/feed/",
  "https://theconversation.com/us/ethics/articles.atom",
  "https://thediplomat.com/feed/",
  "https://thehill.com/homenews/feed/",
  "https://time.com/world/feed",
  "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms",
  "https://undark.org/feed/",
  "https://variety.com/feed/",
  "https://venturebeat.com/category/ai/feed/",
  "https://www.abc.net.au/news/feed/2942460/rss.xml",
  "https://www.africanews.com/feed/rss",
  "https://www.aljazeera.com/xml/rss/all.xml",
  "https://www.arabnews.com/rss.xml",
  "https://www.bangkokpost.com/rss/data/topstories.xml",
  "https://www.billboard.com/c/music/music-news/feed/",
  "https://www.carbonbrief.org/feed/",
  "https://www.cbc.ca/webfeed/rss/rss-canada",
  "https://www.cbsnews.com/latest/rss/main",
  "https://www.cbssports.com/rss/headlines/",
  "https://www.chalkbeat.org/arc/outboundfeeds/rss/",
  "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml",
  "https://www.climatechangenews.com/feed/",
  "https://www.cnbc.com/id/20910258/device/rss/rss.html",
  "https://www.cnn.com/sitemap/news.xml",
  "https://www.courthousenews.com/feed/",
  "https://www.dailymaverick.co.za/dmrss/",
  "https://www.dawn.com/feeds/home",
  "https://www.downtoearth.org.in/feed",
  "https://www.economist.com/international/rss.xml",
  "https://www.engadget.com/rss.xml",
  "https://www.espn.com/espn/rss/news",
  "https://www.espncricinfo.com/rss/content/story/feeds/0.xml",
  "https://www.euronews.com/rss?level=vertical&name=news",
  "https://www.france24.com/en/rss",
  "https://www.ft.com/world?format=rss",
  "https://www.heritagedaily.com/category/archaeology-news/feed",
  "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml",
  "https://www.historytoday.com/feed/rss.xml",
  "https://www.hollywoodreporter.com/feed/",
  "https://www.independent.co.uk/rss",
  "https://www.insidehighered.com/rss.xml",
  "https://www.japantimes.co.jp/feed/",
  "https://www.jpost.com/rss/rssfeedsheadlines.aspx",
  "https://www.jta.org/feed",
  "https://www.jurist.org/news/feed",
  "https://www.koreaherald.com/rss/newsAll",
  "https://www.latimes.com/politics/rss2.0.xml",
  "https://www.lemonde.fr/en/rss/une.xml",
  "https://www.livescience.com/feeds.xml",
  "https://www.marketplace.org/economy/feed/",
  "https://www.middleeasteye.net/rss",
  "https://www.nasa.gov/feed/",
  "https://www.nature.com/nature.rss",
  "https://www.nme.com/feed",
  "https://www.pbs.org/newshour/feeds/rss/world",
  "https://www.politico.eu/feed/",
  "https://www.premiumtimesng.com/feed",
  "https://www.propublica.org/feeds/propublica/main",
  "https://www.quantamagazine.org/feed/",
  "https://www.rappler.com/feed/",
  "https://www.rferl.org/api/zbqiml-vomx-tpeqkmy",
  "https://www.rfi.fr/en/international/rss",
  "https://www.rnz.co.nz/rss/national.xml",
  "https://www.rollingstone.com/music/feed/",
  "https://www.rte.ie/feeds/rss/?index=/news/",
  "https://www.sbs.com.au/news/topic/australia/feed",
  "https://www.science.org/rss/news_current.xml",
  "https://www.sciencenews.org/feed",
  "https://www.scientificamerican.com/platform/syndication/rss/",
  "https://www.scmp.com/rss/91/feed",
  "https://www.scotusblog.com/feed",
  "https://www.skysports.com/rss/12040",
  "https://www.smithsonianmag.com/rss/tag/history/",
  "https://www.space.com/feeds/all",
  "https://www.spiegel.de/international/index.rss",
  "https://www.statnews.com/feed/",
  "https://www.straitstimes.com/news/asia/rss.xml",
  "https://www.taipeitimes.com/xml/index.rss",
  "https://www.technologyreview.com/feed/",
  "https://www.thedailystar.net/rss.xml",
  "https://www.theguardian.com/law/rss",
  "https://www.thehindu.com/feeder/default.rss",
  "https://www.themarshallproject.org/rss/recent",
  "https://www.themoscowtimes.com/rss/news",
  "https://www.thenationalnews.com/arc/outboundfeeds/rss/?outputType=xml",
  "https://www.theverge.com/rss/index.xml",
  "https://www.timesofisrael.com/feed/",
  "https://www.vaticannews.va/en.rss.xml",
  "https://www.vox.com/rss/future-perfect/index.xml",
  "https://www.who.int/rss-feeds/news-english.xml",
  "https://www.wired.com/feed/rss"
];
const PART = 34;
const asVisitor = async (src: string) => {
  const started = Date.now();
  try {
    const response = await fetch(src, { headers: { 'User-Agent': 'DebateToday/1.0 (+https://www.debatetoday.org)', Referer: 'https://www.debatetoday.org/', Accept: 'image/avif,image/webp,image/*,*/*;q=0.8' }, signal: AbortSignal.timeout(9000) });
    await response.body?.cancel();
    return [response.status, response.headers.get('content-type'), response.headers.get('content-length'), response.headers.get('cross-origin-resource-policy'), Date.now() - started];
  } catch (error) {
    return [String(error).slice(0, 60), Date.now() - started];
  }
};
const HEADERS = { 'User-Agent': 'DebateToday/1.0 (+https://www.debatetoday.org)', Accept: 'application/rss+xml, application/xml, text/xml, */*' };

export const GET: APIRoute = async ({ url }) => {
  const part = Number(url.searchParams.get('part')) || 0;
  const notes: string[] = [];
  const warn = console.warn;
  console.warn = (...words) => notes.push(words.join(' '));
  const outlets = await Promise.all(
    FEEDS.slice(part * PART, (part + 1) * PART).map(async (feed) => {
      const started = Date.now();
      try {
        const response = await fetch(feed, { headers: HEADERS, signal: AbortSignal.timeout(9000) });
        if (!response.ok) return { feed, status: response.status };
        const text = (await response.text()).slice(0, 3_000_000);
        const links = [...text.matchAll(/<(?:item|entry|url)[\s>][\s\S]*?<\/(?:item|entry|url)>/g)]
          .map(([item]) => (/<link[^>]*>\s*(?:<!\[CDATA\[)?\s*(https?:[^\s<\]]+)/.exec(item) ?? /<link[^>]*\shref=["']([^"']+)/.exec(item) ?? /<loc>([^<]+)/.exec(item))?.[1].replace(/&amp;/g, '&') ?? '')
          .filter(Boolean);
        const pictures = picturesInFeed(text);
        const found = [];
        for (const link of links.slice(0, 4)) {
          const { photo } = await reportPhoto({ title: 'x', reports: [{ outlet: new URL(link).hostname, url: link }] });
          if (photo) found.push({ src: photo.src, visitor: await asVisitor(photo.src) });
          if (found.length === 2) break;
        }
        const sample = found.length ? undefined : [...pictures.values()][1]?.src;
        if (sample) found.push({ src: sample, visitor: await asVisitor(sample), fromFeed: true });
        return { host: new URL(links[0] ?? feed).hostname, found };
      } catch (error) {
        return { feed, error: String(error).slice(0, 80), ms: Date.now() - started };
      }
    }),
  );
  console.warn = warn;
  return Response.json({ outlets, notes, parts: Math.ceil(FEEDS.length / PART) }, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
};
