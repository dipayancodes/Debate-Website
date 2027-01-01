import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { leftOut } from '../src/data/outlets.ts';
import type { Digest } from '../src/lib/discord/parse.ts';
import { photosOf } from '../src/lib/news-photos.ts';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const day = (site: string, count: number): Digest => ({
  date: '2027-01-05',
  storyCount: count,
  sections: [{
    name: 'Sport',
    slug: 'sport',
    stories: Array.from({ length: count }, (_, n) => ({ title: `Story ${n}`, slug: `story-${n}`, body: 'The match ended.', reports: [{ outlet: site, url: `https://${site}/${n}` }] })),
  }],
});
/** Every page of an invented outlet names a photo, except the ones that end in 1. */
function outlet(wait = 0) {
  const asked: string[] = [];
  globalThis.fetch = (async (input: string) => {
    asked.push(input);
    if (wait) await new Promise((done) => setTimeout(done, wait));
    const { hostname, pathname } = new URL(input);
    if (pathname === '/robots.txt') return new Response('', { status: 404 });
    const photo = pathname.endsWith('1') ? '' : `<meta property="og:image" content="https://img.${hostname}/street${pathname.replace('/', '-')}.jpg">`;
    return new Response(`<html><head>${photo}</head>`, { headers: { 'content-type': 'text/html' } });
  }) as typeof fetch;
  return asked;
}

test('a story shows the photo of its outlet, and one from the library stands by', async () => {
  outlet();
  const { photos, complete } = await photosOf(day('a.example.com', 3));
  assert.ok(complete);
  assert.deepEqual([...photos].map(([slug, { own }]) => [slug, own?.src ?? null]), [
    ['story-0', 'https://img.a.example.com/street-0.jpg'],
    ['story-1', null],
    ['story-2', 'https://img.a.example.com/street-2.jpg'],
  ]);
  for (const { library } of photos.values()) assert.ok(library.shows && library.id);
});

test('many readers at once mean one question for each report, and later readers none', async () => {
  const asked = outlet(20);
  const digest = day('b.example.com', 5);
  const all = await Promise.all(Array.from({ length: 30 }, () => photosOf(digest)));
  assert.ok(all.every(({ complete, photos }) => complete && photos.get('story-4')?.own));
  assert.equal(asked.length, 6, 'five reports and one robots.txt');
  await photosOf(digest);
  assert.equal(asked.length, 6);
});

test('a slow outlet does not hold up the page, and its photo is there for the next reader', async () => {
  outlet(60);
  const digest = day('c.example.com', 2);
  const first = await photosOf(digest, 20);
  assert.equal(first.complete, false);
  assert.equal(first.photos.get('story-0')?.own, null);
  assert.ok(first.photos.get('story-0')?.library);
  await new Promise((done) => setTimeout(done, 250));
  const second = await photosOf(digest, 20);
  assert.equal(second.complete, true);
  assert.ok(second.photos.get('story-0')?.own);
});

test('a photo that was found yesterday goes when its outlet asks for that today', async () => {
  outlet();
  const digest = day('d.example.com', 1);
  assert.ok((await photosOf(digest)).photos.get('story-0')?.own);
  leftOut.push('d.example.com');
  try {
    assert.equal((await photosOf(digest)).photos.get('story-0')?.own, null);
  } finally {
    leftOut.pop();
  }
});
