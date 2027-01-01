/* What this site needs to know about the news outlets whose photos it shows. */

/** Sites whose photos are never shown. When an outlet asks for its photos to go,
    add its address here and publish. */
export const leftOut = [
  // They live from selling photos.
  'apnews.com', 'reuters.com', 'afp.com', 'epa.eu', 'dpa.com', 'aninews.in', 'ptinews.com', 'ians.in', 'kyodonews.net', 'yna.co.kr',
  'gettyimages.com', 'alamy.com', 'shutterstock.com',
  // They keep a program waiting without an answer, or do not let their photos load on other sites.
  'npr.org', 'washingtonpost.com', 'nation.africa',
];

/** What to call an outlet when a post gives only its address. */
export const names: Record<string, string> = { 'bbc.co.uk': 'BBC News', 'bbc.com': 'BBC News' };

const subjects = (base: string, names: string, end = '.xml') => names.split(' ').map((name) => `${base}${name}${end}`);

/** Outlets that turn programs away from their pages, and offer them a news feed
    with the same photos in it. One feed covers many stories of that outlet. */
export const feeds: Record<string, string[]> = {
  'cricinfo.com': ['https://www.espncricinfo.com/rss/content/story/feeds/0.xml'],
  'espncricinfo.com': ['https://www.espncricinfo.com/rss/content/story/feeds/0.xml'],
  'news.sky.com': subjects('https://feeds.skynews.com/feeds/rss/', 'home world uk us politics business technology entertainment'),
  'nytimes.com': subjects('https://rss.nytimes.com/services/xml/rss/nyt/', 'World HomePage Politics Climate'),
  'sciencenews.org': ['https://www.sciencenews.org/feed'],
  'scmp.com': ['https://www.scmp.com/rss/91/feed', 'https://www.scmp.com/rss/92/feed'],
  'thediplomat.com': ['https://thediplomat.com/feed/'],
  'thehill.com': ['https://thehill.com/feed/'],
  'themarshallproject.org': ['https://www.themarshallproject.org/rss/recent'],
  'timesofindia.indiatimes.com': ['https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms', 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms'],
  'undark.org': ['https://undark.org/feed/'],
};
