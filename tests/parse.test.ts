import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isIsoDay, longDate, parseLongDate } from '../src/lib/dates.ts';
import {
  dayOf,
  idAtStartOf,
  parseDigestHeader,
  parseDigests,
  parseNewsSection,
  parseTopic,
  parseTopics,
  plain,
  safeUrl,
  type RawMessage,
} from '../src/lib/discord/parse.ts';

const posts = JSON.parse(readFileSync(new URL('./posts.json', import.meta.url), 'utf8')) as {
  topics: RawMessage[];
  news: RawMessage[];
};
const automated = (content: string, extra: Partial<RawMessage> = {}): RawMessage => ({
  id: '1586000000000000000',
  timestamp: '2026-12-28T00:00:41+00:00',
  author: { bot: true },
  content,
  ...extra,
});

test('a topic keeps every part of the post', () => {
  const [today] = parseTopics(posts.topics);
  assert.equal(today.date, '2026-12-28');
  assert.equal(today.question, 'Should shops be closed on Sundays?');
  assert.equal(today.category, 'Society');
  assert.equal(today.background.length, 1);
  assert.match(today.background[0], /^Some countries still limit Sunday trading/);
  assert.deepEqual(today.forCase, [
    'Shop staff get one shared day with their families.',
    'Small shops stop losing out to chains that can open every day.',
    'A quieter day is good for towns.',
  ]);
  assert.equal(today.againstCase.length, 3);
  assert.deepEqual(today.terms, ['Sunday trading', 'overtime', 'high street']);
  assert.deepEqual(today.sources[0], {
    name: 'BBC News',
    url: 'https://www.bbc.co.uk/news/articles/sample1',
    published: '2026-12-27',
  });
});

test('topics come back newest first, one for each day', () => {
  assert.deepEqual(parseTopics(posts.topics).map((t) => t.date), ['2026-12-28', '2026-12-27', '2026-12-26']);
});

test('a member cannot publish to the site by copying the format', () => {
  const real = posts.topics.find((m) => m.author?.bot)!;
  assert.ok(parseTopic(real));
  assert.equal(parseTopic({ ...real, author: {} }), null);
  assert.equal(parseTopic({ ...real, webhook_id: '1' }), null);
});

test('nothing internal reaches the page', () => {
  const everything = JSON.stringify([parseTopics(posts.topics), parseDigests(posts.news)]);
  assert.doesNotMatch(everything, /<@|<#|@everyone|Pick a side and jump|live web sources/i);
});

test('a topic without both sides is ignored', () => {
  assert.equal(parseTopic(automated('📅 **TOPIC OF THE DAY**\n\n## Only a question?')), null);
  assert.equal(parseTopic(automated('Good morning everyone')), null);
  assert.equal(parseTopic(automated('')), null);
});

test('the stand-in notice is left out, the arguments are kept', () => {
  const topic = parseTopic(
    automated(
      '📅 **TOPIC OF THE DAY**  ·  Friday, 1 January 2027\n\n## Is tea better than coffee?\n\n' +
        'A fallback topic, used because the topic service is unavailable right now.\n\n' +
        '**🟢 Strongest arguments FOR**\n• Yes.\n\n**🔴 Strongest arguments AGAINST**\n• No.',
    ),
  );
  assert.deepEqual(topic?.background, []);
  assert.deepEqual(topic?.forCase, ['Yes.']);
  assert.equal(topic?.date, '2027-01-01');
});

test('a post without a readable date uses the day it was sent', () => {
  const topic = parseTopic(
    automated('**TOPIC OF THE DAY**\n## Q?\n**Strongest arguments FOR**\n- a\n**Strongest arguments AGAINST**\n- b'),
  );
  assert.equal(topic?.date, '2026-12-28');
});

test('only ordinary web links survive', () => {
  assert.equal(safeUrl('javascript:alert(1)'), null);
  assert.equal(safeUrl('https://user:pass@example.com/'), null);
  assert.equal(safeUrl('https://example.com/a'), 'https://example.com/a');
  const topic = parseTopic(
    automated(
      '**TOPIC OF THE DAY**\n## <img src=x onerror=alert(1)>?\n**Strongest arguments FOR**\n• a\n' +
        '**Strongest arguments AGAINST**\n• b\n**🔗 Sources**\n• [Bad](javascript:alert(1)) — 2026-12-27\n' +
        '• [Good](https://example.com/x)',
    ),
  );
  assert.deepEqual(topic?.sources.map((s) => s.name), ['Good']);
});

test('markdown becomes plain words', () => {
  assert.equal(plain('**Bold** and *soft* and `code` and [a link](https://example.com)'), 'Bold and soft and code and a link');
  assert.equal(plain('snake_case_name costs 5 * 3 * 2'), 'snake_case_name costs 5 * 3 * 2');
  assert.equal(plain('A \\*literal\\* star'), 'A *literal* star');
});

test('news is grouped by day and by subject', () => {
  const [today, yesterday] = parseDigests(posts.news);
  assert.equal(today.date, '2026-12-28');
  assert.equal(yesterday.date, '2026-12-27');
  assert.deepEqual(today.sections.map((s) => s.name), ['Artificial intelligence', 'International relations', 'Sport']);
  assert.equal(today.storyCount, today.sections.reduce((n, s) => n + s.stories.length, 0));
});

test('a subject split over two posts becomes one section', () => {
  const [today] = parseDigests(posts.news);
  const parts = posts.news.filter((m) => m.content?.startsWith('# INTERNATIONAL RELATIONS'));
  assert.ok(parts.length > today.sections.filter((s) => s.slug === 'international-relations').length);
  assert.equal(today.sections.filter((s) => s.slug === 'international-relations').length, 1);
});

test('a story has its headline and its text', () => {
  const [today] = parseDigests(posts.news);
  const story = today.sections.at(-1)!.stories[0];
  assert.equal(story.title, 'Sample: council publishes plan for cheaper youth tickets');
  assert.match(story.body, /^This is sample text.*in the spring\.$/);
  assert.equal(story.slug, 'sample-council-publishes-plan-for-cheaper-youth-tickets');
});

test('the text never says where it was read, in any shape the channel has used', () => {
  const text = 'The council said the source: a cracked pipe, was found. Work starts on Monday.';
  const [herald, example, third] = ['https://www.example.com/a', 'https://example.org/b', 'https://example.net/c?d=1&e=2'];
  // How a story ends, and the reports that are kept apart from its text for the photo's credit.
  const endings: [string, [string, string][]][] = [
    ['', []],
    [`\nSource: Sample Herald <${herald}>`, [['Sample Herald', herald]]],
    [`\nSources: Sample Herald <${herald}> \u00b7 The Example <${example}> \u00b7 Third <${third}>`, [['Sample Herald', herald], ['The Example', example], ['Third', third]]],
    [`\n**Sources:** [Sample Herald](${herald}), [The Example](<${example}>)`, [['Sample Herald', herald], ['The Example', example]]],
    [`\n-# Source: Sample Herald ${herald}`, [['Sample Herald', herald]]],
    [`\n${herald} \u00b7 ${example}`, [['example.com', herald], ['example.org', example]]],
    [`\n<${herald}>`, [['example.com', herald]]],
    ['\n<https://www.bbc.co.uk/news/articles/sample1>', [['BBC News', 'https://www.bbc.co.uk/news/articles/sample1']]],
    [`\n[Sample Herald](${herald}) | [The Example](${example})`, [['Sample Herald', herald], ['The Example', example]]],
    [` Source: Sample Herald <${herald}>`, [['Sample Herald', herald]]],
    [` <${herald}>`, [['example.com', herald]]],
    [`\nSources: Sample Herald <${herald}> \u00b7 Sample Herald <${herald}>`, [['Sample Herald', herald]]],
  ];
  for (const [ending, reports] of endings) {
    const [story] = parseNewsSection(automated(`# POLITICS AND GOVERNMENT\n\n## Council mends a pipe\n${text}${ending}`))!.stories;
    assert.equal(story.title, 'Council mends a pipe');
    assert.equal(story.body, text, JSON.stringify(ending));
    assert.deepEqual(story.reports.map(({ outlet, url }) => [outlet, url]), reports, JSON.stringify(ending));
  }
});

test('the next story is kept when the one before it ends with a source', () => {
  const section = parseNewsSection(
    automated('# SPORTS\n\n## First\nOne.\nSource: A <https://a.example/1>\n\n## Second\nTwo.\nSources: B <https://b.example/2> \u00b7 C <https://c.example/3>'),
  );
  assert.deepEqual(section?.stories.map((s) => [s.title, s.body]), [['First', 'One.'], ['Second', 'Two.']]);
});

test('a writer\u2019s name behind a bar is not part of the headline', () => {
  const titleOf = (title: string) => parseNewsSection(automated(`# SPORTS\n\n## ${title}\nText.`))?.stories[0].title;
  assert.equal(titleOf('A tournament that already feels like a moment in time | Sam Sample'), 'A tournament that already feels like a moment in time');
  assert.equal(titleOf('1,000 goals would top any trophy - Sample'), '1,000 goals would top any trophy - Sample');
  assert.equal(titleOf('Live | Sample'), 'Live | Sample');
});

test('every story of a day has an address of its own', () => {
  const posts = ['Same headline', 'Same headline', '\u00c9lys\u00e9e\u2019s \u201cnew\u201d plan: 35% off', '\u6771\u4eac', `${'Very long headline that keeps going '.repeat(4)}`];
  const [digest] = parseDigests([
    automated('Good morning, Monday, 28 December 2026.\n5 stories across 1 topics, in plain English, with sources.', { id: '1' }),
    automated(`# SPORTS\n\n${posts.map((t) => `## ${t}\nText.`).join('\n\n')}`, { id: '2' }),
  ]);
  const slugs = digest.sections[0].stories.map((s) => s.slug);
  assert.deepEqual(slugs.slice(0, 4), ['same-headline', 'same-headline-2', 'elysees-new-plan-35-off', 'story']);
  assert.ok(slugs[4].length <= 70 && !slugs[4].endsWith('-'), slugs[4]);
  assert.equal(new Set(slugs).size, slugs.length);
});

test('the opening post is not mistaken for a subject, or the other way round', () => {
  const opening = posts.news.find((m) => /stories across/.test(m.content ?? ''))!;
  const subject = posts.news.find((m) => m.content?.startsWith('# SPORTS'))!;
  assert.equal(parseNewsSection(opening), null);
  assert.equal(parseDigestHeader(subject), null);
  assert.ok(parseDigestHeader(opening));
});

test('dates', () => {
  assert.equal(parseLongDate('Monday, 28 December 2026'), '2026-12-28');
  assert.equal(parseLongDate('31 February 2026'), null);
  assert.equal(longDate('2026-12-28'), 'Monday 28 December 2026');
  assert.equal(isIsoDay('2026-02-30'), false);
  assert.equal(isIsoDay('2026-12-28'), true);
  assert.equal(isIsoDay('../secrets'), false);
  assert.equal(dayOf(idAtStartOf('2026-12-28')), '2026-12-28');
});
