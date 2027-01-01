/* What this site needs to know about the news outlets whose photos it shows. */

/** Sites whose photos are never shown. The ones below live from selling photos.
    When an outlet asks for its photos to go, add its address here and publish. */
export const leftOut = [
  'apnews.com', 'reuters.com', 'afp.com', 'epa.eu', 'dpa.com', 'aninews.in', 'ptinews.com', 'ians.in', 'kyodonews.net', 'yna.co.kr',
  'gettyimages.com', 'alamy.com', 'shutterstock.com',
];

/** Outlets that turn programs away from their pages, and offer them a news feed
    with the same photos in it. One feed covers many stories of that outlet. */
export const feeds: Record<string, string[]> = {
  'scmp.com': ['https://www.scmp.com/rss/91/feed', 'https://www.scmp.com/rss/92/feed'],
  'timesofindia.indiatimes.com': ['https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms', 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms'],
  'thehill.com': ['https://thehill.com/feed/'],
  'axios.com': ['https://api.axios.com/feed/'],
  'thediplomat.com': ['https://thediplomat.com/feed/'],
  'news.sky.com': ['home', 'world', 'uk', 'us', 'politics', 'business', 'technology', 'entertainment'].map(
    (subject) => `https://feeds.skynews.com/feeds/rss/${subject}.xml`,
  ),
};
