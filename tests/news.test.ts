import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paragraphs, sentences } from '../src/lib/news.ts';
import { allGroups, choosePhotos, creditFor, licenceUrl, originalOf, pageOf, WIDTHS, type Subject } from '../src/lib/photos.ts';

/** The caption of the photo one story gets on its own. */
const shown = (title: string, body: string, section: string) =>
  choosePhotos([{ slug: 'a', title, body, section }], '2027-01-05').get('a')!.shows;

test('a long story becomes paragraphs without losing a word', () => {
  const body =
    'The U.S. ambassador met Dr. Khan at 3 p.m. on Monday. They spoke for an hour. “It went well,” she said. Talks go on. No date is set.';
  assert.deepEqual(sentences(body), [
    'The U.S. ambassador met Dr. Khan at 3 p.m. on Monday.',
    'They spoke for an hour.',
    '“It went well,” she said.',
    'Talks go on.',
    'No date is set.',
  ]);
  const result = paragraphs(body);
  assert.equal(result.length, 3);
  assert.equal(result.join(' '), body);
  assert.deepEqual(paragraphs('One short line.'), ['One short line.']);
});

test('every photo has a caption, a maker, a licence and an address', () => {
  const ids = new Set<string>();
  const paths = new Set<string>();
  for (const group of allGroups()) {
    assert.ok(!ids.has(group.id), `two groups are called ${group.id}`);
    ids.add(group.id);
    assert.match(group.id, /^[a-z0-9-]+$/);
    assert.match(group.shows, /^[\p{Lu}\d].*[^.]$/u, group.shows);
    group.files.forEach(([path, by, licence], n) => {
      assert.match(path, /^[0-9a-f]\/[0-9a-f]{2}\/.+\.jpe?g$/i, path);
      assert.ok(!paths.has(path), `${path} is listed twice`);
      paths.add(path);
      assert.ok(by || licence === 'Public domain', `${path} needs a name`);
      assert.ok(licence === 'Public domain' || licenceUrl(licence)?.startsWith('https://creativecommons.org/'), licence);
      const id = `${group.id}-${n + 1}`;
      for (const width of WIDTHS) assert.ok(new URL(originalOf(id, width)!).pathname.includes(`/${width}px-`));
      assert.ok(pageOf(id)!.startsWith('https://commons.wikimedia.org/wiki/File:'));
    });
  }
  assert.ok(paths.size > 1000);
});

test('only listed photos in listed sizes have an address', () => {
  assert.equal(originalOf('kyiv-war-1', 501), null);
  assert.equal(originalOf('nothing-1', 500), null);
  assert.equal(originalOf('kyiv-war-99', 500), null);
  assert.equal(originalOf('../secret', 500), null);
});

test('the photo fits the story', () => {
  assert.equal(shown('Gold hits record high as investors seek safety', 'The price rose again.', 'economics-and-business'), 'Gold bars');
  assert.match(shown('Two dead after storm hits Kerala', 'Rain flooded streets in the Indian state.', 'environment-and-climate'), /India|storm|flood|lighthouse|rain/i);
  assert.match(shown('Lakers beat Celtics as LeBron scores 30', 'He is the oldest to do so.', 'sport'), /basketball/i);
  assert.match(shown('Resident doctors in England to strike', 'The BMA wants a rise. NHS leaders warned of delays.', 'health-and-medicine'), /London|stethoscope|hospital/i);
});

test('words that mean something else do not pick the photo', () => {
  assert.doesNotMatch(shown('Think tank says pension age must rise', 'The report is about the UK.', 'politics-and-government'), /tank/i);
  assert.doesNotMatch(shown('Boxing Day sales bring shoppers back', 'Stores in the UK opened early.', 'society-and-culture'), /boxing/i);
  assert.doesNotMatch(shown('South Sudan on the brink of war', 'Fighting has spread.', 'international-relations'), /Khartoum/);
  assert.doesNotMatch(shown('Actor Virginia Madsen joins new film', 'She starts work in May.', 'entertainment-and-media'), /Richmond/);
  assert.doesNotMatch(shown('Pope takes five wickets', 'Ollie Pope was the best player for England in the cricket.', 'sport'), /Vatican/);
});

test('every stand-in photo exists, and there is always one left', () => {
  const quiet: Subject[] = Array.from({ length: 300 }, (_, i) => ({ slug: `q${i}`, title: 'A quiet day', body: 'Nothing happened.', section: 'sport' }));
  const photos = choosePhotos(quiet, '2027-01-05');
  assert.equal(photos.size, 300);
  for (const photo of photos.values()) assert.ok(originalOf(photo.id, 500), photo.id);
});

test('a place the story does not name is never shown for it', () => {
  assert.doesNotMatch(shown('Minister resigns over expenses', 'Parliament in Nairobi, Kenya, was told on Monday.', 'politics-and-government'), /London|Washington|Delhi/);
});

test('cheerful photos stay away from stories about harm', () => {
  const tender = new Set(allGroups().filter((g) => g.tender).map((g) => g.shows));
  assert.ok(tender.has('A wedding ring') && tender.has("A newborn's feet"));
  for (const title of ['Wedding shooting leaves four dead', 'Newborn baby killed in crash', 'Concert attack victims named']) {
    assert.ok(!tender.has(shown(title, 'Police are investigating.', 'society-and-culture')), title);
  }
});

test('a summer photo stays away from a story about snow', () => {
  const gurez = (title: string) => shown(title, 'It is a village in the north of Kashmir.', 'society-and-culture');
  assert.match(gurez('Avalanche buries homes in Gurez'), /snow/i);
  assert.equal(gurez('Gurez opens a new school for its children'), 'The Gurez Valley in Kashmir');
});

test('the thing a headline names is shown outside its usual section too', () => {
  assert.match(shown("Panel approves Trump's D.C. golf course plans", 'The commission voted on New Year\'s Eve.', 'politics-and-government'), /golf course/);
  assert.match(shown('Virginia is the 5th state to declare a cyber emergency', 'Virginia Gov. Jane Doe signed the order.', 'science-and-technology'), /Virginia/);
});

test('a day never shows the same photo twice, and always the same way', () => {
  const sections = ['sport', 'politics-and-government', 'health-and-medicine', 'society-and-culture', 'unknown-subject'];
  const day: Subject[] = Array.from({ length: 60 }, (_, i) => ({
    slug: `s${i}`,
    title: ['Football club wins again', 'Trump speaks at the White House', 'Hospital opens', 'A quiet day'][i % 4],
    body: 'Nothing more is known.',
    section: sections[i % sections.length],
  }));
  const photos = choosePhotos(day, '2027-01-05');
  assert.equal(photos.size, 60);
  assert.equal(new Set([...photos.values()].map((p) => p.id)).size, 60);
  assert.deepEqual([...choosePhotos(day, '2027-01-05')], [...photos]);
});

test('the credit says who made the photo and on what terms', () => {
  assert.equal(creditFor({ id: 'a-1', shows: 'A', by: 'Jane Doe', licence: 'CC BY 2.0' }), 'File photo by Jane Doe, CC\u00a0BY\u00a02.0');
  assert.equal(creditFor({ id: 'a-1', shows: 'A', by: '', licence: 'Public domain' }), 'File photo, public\u00a0domain');
});
