import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { feeds, leftOut } from '../src/data/outlets.ts';
import { allows, isPublic, isSameStory, isUsable, pictureIn, picturesInFeed, reportPhoto, withoutCounters } from '../src/lib/report-photo.ts';
import { within } from '../src/lib/shared-memory.ts';

const PAGE = 'https://www.example.com/news/floods-in-example-town';
const head = (...tags: string[]) => `<!doctype html><html><head><title>x</title>${tags.join('')}</head><body>`;
const image = (address: string) => `<meta property="og:image" content="${address}">`;
const PHOTO = 'https://cdn.example.com/2027/01/flooded-street.jpg';

test('the picture a report names for link previews is found, however it is written', () => {
  const same = (...tags: string[]) => assert.equal(pictureIn(head(...tags), PAGE)?.src, PHOTO, tags.join(''));
  same(image(PHOTO));
  same(`<meta content='${PHOTO}' property='og:image' />`);
  same(`<META NAME="og:image" CONTENT=${PHOTO}>`);
  same('<meta property="og:image" content="//cdn.example.com/2027/01/flooded-street.jpg">');
  same(image(PHOTO.replace('https', 'http')));
  same(`<meta name="twitter:image" content="${PHOTO}">`);
  same('<meta name="description" content="5 > 4, she said">', image(PHOTO), image('https://cdn.example.com/second-photo.jpg'));
  same(`<!-- ${image('https://cdn.example.com/old-photo.jpg')} -->`, image(PHOTO));
  same(image('https://cdn.example.com/site-logo.png'), `<meta name="twitter:image" content="${PHOTO}">`);
  assert.equal(pictureIn(head(image('/a/street.jpg?w=1200&amp;q=80&#x26;s=1')), PAGE)?.src, 'https://www.example.com/a/street.jpg?w=1200&q=80&s=1');
  assert.equal(pictureIn(head(), PAGE), null);
});

test('what the picture shows is passed on as plain words', () => {
  const shows = (text: string) => pictureIn(head(image(PHOTO), `<meta property="og:image:alt" content="${text}">`), PAGE)?.shows;
  assert.equal(shows('  A street   under water &amp; mud '), 'A street under water & mud');
  assert.equal(shows('&lt;script&gt;alert(1)&lt;/script&gt;A street'), 'alert(1)A street');
  assert.equal(shows('Example News logo'), undefined);
});

test('an outlet that asks for no previews, or only small ones, is left alone', () => {
  const robots = (content: string) => pictureIn(head(image(PHOTO), `<meta name="robots" content="${content}">`), PAGE);
  for (const no of ['max-image-preview:none', 'index, max-image-preview: standard', 'noimageindex']) assert.equal(robots(no), null, no);
  for (const yes of ['index, follow, max-image-preview:large', 'noarchive', 'max-snippet:-1']) assert.ok(robots(yes), yes);
  assert.equal(pictureIn(head('<meta name="robots" content="index">', image(PHOTO), '<meta name="robots" content="noimageindex">'), PAGE), null);
  assert.equal(pictureIn(head(image(PHOTO)), PAGE, { robotsHeader: 'noimageindex' }), null);
});

test('logos, blanks and tiny pictures do not pass for a photo', () => {
  for (const no of [
    'https://www.example.com/images/logo.png', 'https://www.example.com/og-image.jpg', 'https://www.example.com/a/share-1200x630.png',
    'https://www.example.com/default_social_card.jpg', 'https://www.example.com/ex-logo-share.jpeg', 'https://www.example.com/ExampleLogo-1200X1200px_new.jpg',
    'https://www.example.com/brand.svg', 'https://www.example.com/images/metadata/poster-1024x576.png', 'https://localhost/a.jpg', 'https://10.0.0.1/a.jpg',
    'https://user:pass@example.com/a.jpg', 'ftp://example.com/a.jpg', 'data:image/png;base64,AAAA',
  ]) assert.ok(!isUsable(no, PAGE), no);
  for (const yes of [
    PHOTO, 'https://ichef.example.co.uk/news/1200/b2c4/live/0f3e-11f1.jpg', 'https://i.example.co.uk/img/media/8f2/master/5000.jpg?width=1200',
    'https://img.example.com/thumb/msid-137209517,width-1070/photo.jpg', 'https://static.example.com/image/80323519_6.jpg',
    'https://cdn.example.com/IMG_4821.jpg', 'https://cdn.example.com/file-photo-openai-logo-on-a-phone.jpg', 'https://cdn.example.com/4711',
  ]) assert.ok(isUsable(yes, PAGE), yes);
  assert.equal(pictureIn(head(image(PHOTO), '<meta property="og:image:width" content="150">'), PAGE), null);
  const started = Date.now();
  isUsable(`https://cdn.example.com/${'1234567890'.repeat(400)}-a.jpg`, PAGE);
  assert.ok(Date.now() - started < 200, 'a long name must not take long');
});

test('robots.txt is read the way its authors mean it', () => {
  const at = (path: string) => `https://www.example.com${path}`;
  const rules = 'User-agent: *\nDisallow: /private/\nAllow: /private/news\nDisallow: /*.pdf$\nDisallow: /search?q=\n\nUser-agent: OtherBot\nDisallow: /';
  assert.ok(allows(rules, at('/news/a')));
  assert.ok(!allows(rules, at('/private/a')));
  assert.ok(allows(rules, at('/private/news/a')));
  assert.ok(!allows(rules, at('/a/report.pdf')));
  assert.ok(allows(rules, at('/a/report.pdf.html')));
  assert.ok(!allows(rules, at('/search?q=x')));
  assert.ok(allows('', at('/a')));
  assert.ok(allows('<html>not found</html>', at('/a')));
  assert.ok(allows('User-agent: *\nDisallow:', at('/a')));
  assert.ok(!allows('User-agent: OtherBot\nUser-agent: *\nDisallow: / # all of it', at('/a')));
  // An outlet can turn this site away by name, and only this site.
  assert.ok(!allows('User-agent: *\nAllow: /\n\nUser-agent: debatetoday\nDisallow: /', at('/a')));
});

test('what counts visitors is taken off an address, and what finds the page is not', () => {
  const page = 'https://www.example.com/story?id=139273876';
  assert.equal(withoutCounters(`${page}&utm_source=rss&traffic_source=rss`), page);
  assert.equal(withoutCounters('https://www.example.com/a?maca=en-rss-1&syn-25a6b1a6=1'), 'https://www.example.com/a');
  assert.equal(withoutCounters('https://www.example.com/a'), 'https://www.example.com/a');
});

test('only public addresses are ever opened', () => {
  for (const yes of ['https://www.example.com/a', 'http://news.example.co.uk/']) assert.ok(isPublic(yes), yes);
  for (const no of [
    'http://localhost/a', 'http://127.0.0.1/', 'http://169.254.169.254/latest', 'http://[::1]/', 'http://2130706433/', 'http://server/', 'http://a.internal/',
    'https://example.com:8443/', 'https://a:b@example.com/', 'file:///etc/passwd', 'nothing',
  ]) assert.ok(!isPublic(no), no);
});

test('a second report only counts when it tells the same story', () => {
  const canada = 'Trump raises Canada auto tariffs to 35%, escalating trade tensions';
  assert.ok(isSameStory(canada, 'Trump says tariffs on Canadian autos will rise to 35%'));
  assert.ok(isSameStory('Media Stocks Winners & Losers In 2026: Shares Catch Year-End Break', 'Media stocks in 2026: who won and who lost'));
  assert.ok(!isSameStory('8 charts that show just how broken the U.S. health insurance system is', 'Alberta government makes changes to auto insurance in 2027'));
  assert.ok(!isSameStory('All officials at the US Fed backed hike, minutes show', 'Prediction market traders are split on rate outlook for 2027'));
  assert.ok(!isSameStory(canada, ''));
});

test('a news feed gives each report its picture, in the best size it has', () => {
  const item = (link: string, ...media: string[]) => `<item><title><![CDATA[Floods reach Example Town]]></title><link>${link}</link>${media.join('')}</item>`;
  const feed = `<?xml version="1.0"?><rss><channel><title>Example</title><link>https://www.example.com/</link>${[
    item('https://www.example.com/a?utm=1',
      '<media:content url="https://cdn.example.com/huge-street.jpg" medium="image" width="2900" height="1930"/>',
      '<media:content url="https://cdn.example.com/good-street.jpg?s=1&amp;w=2" medium="image" width="1280"/>',
      '<media:thumbnail url="https://cdn.example.com/small-street.jpg" width="320"/>'),
    item('https://www.example.com/b/', '<enclosure url="http://cdn.example.com/river.jpg" type="image/jpeg" length="1"/>', '<media:content url="https://cdn.example.com/huge-river.jpg" medium="image" width="5000"/>'),
    item('https://www.example.com/c', '<enclosure url="https://cdn.example.com/interview.mp3" type="audio/mpeg"/>'),
    item('https://www.example.com/d', '<media:thumbnail url="https://cdn.example.com/tiny-bridge.jpg" width="120"/>'),
    item('https://www.example.com/e', '<media:content url="https://cdn.example.com/far-too-heavy.png" medium="image" width="4000"/>'),
  ].join('')}</channel></rss>`;
  const pictures = picturesInFeed(feed);
  assert.deepEqual([...pictures].map(([link, { src }]) => [link, src]), [
    ['example.com/a', 'https://cdn.example.com/good-street.jpg?s=1&w=2'],
    ['example.com/b', 'https://cdn.example.com/river.jpg'],
  ]);
  assert.equal(pictures.get('example.com/a')?.title, 'Floods reach Example Town');
  const atom = '<feed><entry><title>A &amp; B</title><link rel="alternate" href="https://www.example.com/f"/><media:content url="https://cdn.example.com/f-street.jpg" type="image/jpeg"/></entry></feed>';
  assert.deepEqual(picturesInFeed(atom).get('example.com/f'), { src: 'https://cdn.example.com/f-street.jpg', title: 'A & B' });
  assert.equal(picturesInFeed('<html>not a feed</html>').size, 0);
});

test('every feed belongs to an outlet that is not left out', () => {
  for (const [site, addresses] of Object.entries(feeds)) {
    assert.ok(!leftOut.includes(site), site);
    for (const address of addresses) assert.ok(isPublic(address) && address.startsWith('https://'), address);
  }
});

test('nobody waits longer than they should', async () => {
  const started = Date.now();
  assert.equal(await within(40, new Promise(() => {}), 'late'), 'late');
  assert.ok(Date.now() - started < 400);
  assert.equal(await within(400, Promise.resolve('in time'), 'late'), 'in time');
  assert.equal(await within(400, Promise.reject(new Error('no')), 'late'), 'late');
});

/* ---------- with an invented web ---------- */

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

/** Answers from a list of addresses, and remembers what was asked. */
function web(pages: Record<string, string | (() => Response)>) {
  const asked: string[] = [];
  globalThis.fetch = (async (input: string, init: RequestInit) => {
    asked.push(input);
    assert.match(new Headers(init.headers).get('user-agent') ?? '', /^DebateToday\/.+https:\/\/www\.debatetoday\.org/);
    const page = pages[input];
    if (typeof page === 'function') return page();
    return page === undefined
      ? new Response('none', { status: 404 })
      : new Response(page, { headers: { 'content-type': input.endsWith('.txt') ? 'text/plain' : 'text/html; charset=utf-8' } });
  }) as typeof fetch;
  return asked;
}
const story = (...urls: string[]) => ({ title: 'Floods reach Example Town centre', reports: urls.map((url, n) => ({ outlet: `Outlet ${n + 1}`, url })) });

test('the photo comes with its outlet and its report, and is asked for once', async () => {
  const url = 'https://one.example.com/news/a';
  const asked = web({ [url]: head(image(PHOTO)) });
  const answers = await Promise.all([reportPhoto(story(url)), reportPhoto(story(url)), reportPhoto(story(url))]);
  assert.deepEqual(answers[0], { photo: { src: PHOTO, shows: undefined, outlet: 'Outlet 1', report: url }, settled: true });
  assert.deepEqual(asked, ['https://one.example.com/robots.txt', url]);
});

test('the credit uses the name in the post, also for a photo found before the name was known', async () => {
  const url = 'https://thirteen.example.com/news/a';
  web({ [url]: head(image(PHOTO)) });
  const named = (outlet: string) => reportPhoto({ title: 'Floods', reports: [{ outlet, url }] });
  assert.equal((await named('thirteen.example.com')).photo?.outlet, 'thirteen.example.com');
  assert.equal((await named('The Example')).photo?.outlet, 'The Example');
});

test('a report that robots.txt closes off is never opened', async () => {
  const url = 'https://two.example.com/news/a';
  const asked = web({ 'https://two.example.com/robots.txt': 'User-agent: *\nDisallow: /news/', [url]: head(image(PHOTO)) });
  assert.deepEqual(await reportPhoto(story(url)), { photo: null, settled: true });
  assert.ok(!asked.includes(url));
});

test('agencies that sell their photos are never asked', async () => {
  const asked = web({});
  assert.deepEqual(await reportPhoto(story('https://apnews.com/article/a', 'https://www.reuters.com/world/b')), { photo: null, settled: true });
  assert.deepEqual(asked, []);
});

test('the next report is tried when the first has no photo, if it tells the same story', async () => {
  const [a, b, c] = ['https://three.example.com/a', 'https://four.example.com/b', 'https://five.example.com/c'];
  web({
    [a]: head(),
    [b]: head('<meta property="og:title" content="Auto insurance changes in 2027">', image('https://four.example.com/car.jpg')),
    [c]: head('<meta property="og:title" content="Example Town under water after floods">', image(PHOTO)),
  });
  const { photo } = await reportPhoto(story(a, b, c));
  assert.equal(photo?.outlet, 'Outlet 3');
  assert.equal(photo?.src, PHOTO);
});

test('redirects are followed, but never into a private network', async () => {
  const to = (address: string) => () => new Response(null, { status: 302, headers: { location: address } });
  web({ 'https://six.example.com/a': to('https://www.six.example.com/a/'), 'https://www.six.example.com/a/': head(image('photo-of-street.jpg')) });
  assert.equal((await reportPhoto(story('https://six.example.com/a'))).photo?.src, 'https://www.six.example.com/a/photo-of-street.jpg');

  const asked = web({ 'https://seven.example.com/a': to('http://169.254.169.254/latest/meta-data') });
  assert.equal((await reportPhoto(story('https://seven.example.com/a'))).photo, null);
  assert.ok(!asked.some((address) => address.includes('169.254')));

  web({ 'https://eight.example.com/a': to('https://eight.example.com/a') });
  assert.equal((await reportPhoto(story('https://eight.example.com/a'))).photo, null);
});

test('an outlet with a feed is asked there first, once for all its stories', async () => {
  const feed = 'https://thediplomat.com/feed/';
  const item = (n: number) => `<item><title>Story ${n}</title><link>https://thediplomat.com/2027/01/${n}/</link><media:content medium="image" width="600" url="https://images.thediplomat.com/street-${n}.jpg"/></item>`;
  const asked = web({ [feed]: `<rss>${item(1)}${item(2)}</rss>`, 'https://thediplomat.com/2027/01/3/': head(image('https://images.thediplomat.com/street-3.jpg')) });
  const answers = await Promise.all([1, 2, 3].map((n) => reportPhoto(story(`https://thediplomat.com/2027/01/${n}/`))));
  assert.deepEqual(answers.map(({ photo }) => photo?.src), [1, 2, 3].map((n) => `https://images.thediplomat.com/street-${n}.jpg`));
  assert.deepEqual(asked.filter((address) => address === feed).length, 1);
  assert.ok(!asked.includes('https://thediplomat.com/2027/01/1/'), 'the page itself is left alone');
  assert.ok(asked.includes('https://thediplomat.com/2027/01/3/'), 'a story the feed no longer lists is read from its page');
});

test('an outlet that asks for its photos to go loses them at once', async () => {
  const url = 'https://twelve.example.com/a';
  web({ [url]: head(image(PHOTO)) });
  assert.ok((await reportPhoto(story(url))).photo);
  leftOut.push('twelve.example.com');
  try {
    assert.deepEqual(await reportPhoto(story(url)), { photo: null, settled: true });
  } finally {
    leftOut.pop();
  }
});

test('an outlet that is down is asked again later, one that says no is not', async () => {
  const fail = (status: number) => () => new Response('no', { status });
  web({ 'https://nine.example.com/a': fail(503), 'https://ten.example.com/a': fail(403), 'https://eleven.example.com/a': () => { throw new TypeError('fetch failed'); } });
  assert.deepEqual(await reportPhoto(story('https://nine.example.com/a')), { photo: null, settled: false });
  assert.deepEqual(await reportPhoto(story('https://ten.example.com/a')), { photo: null, settled: true });
  assert.deepEqual(await reportPhoto(story('https://eleven.example.com/a')), { photo: null, settled: false });
  assert.deepEqual(await reportPhoto(story()), { photo: null, settled: true });
});
