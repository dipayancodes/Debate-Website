/* Small helpers for the news pages: addresses, short names and paragraphs. */

import type { Digest, NewsSection, Story } from './discord';

export const dayPath = (date: string, latest: string) => (date === latest ? '/news' : `/news/${date}`);
export const storyPath = (date: string, story: Story) => `/news/${date}/${story.slug}`;

/** "International relations" is "International" where room is short. */
export const shortName = (section: NewsSection) =>
  section.slug === 'artificial-intelligence' ? 'AI' : section.name.split(' ')[0];

/** Every story of a day in reading order, with the section it is in. */
export const allStories = (digest: Digest) =>
  digest.sections.flatMap((section) => section.stories.map((story) => ({ section, story })));

const ABBREVIATION =
  /(?:^|[\s(])(?:Mr|Mrs|Ms|Dr|Prof|Sen|Rep|Gov|Gen|Col|Capt|Lt|Sgt|St|Jr|Sr|vs|v|No|Inc|Ltd|Co|Corp|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|Mt|Ft|Rs|Rev|Fr|Hon|(?:\p{L}\.)*\p{L})\.$/u;

/** Splits a text where a sentence ends, and not after "U.S." or "Dr." */
export function sentences(text: string): string[] {
  const parts = text.split(/(?<=[.!?\u2026]["'\u201d\u2019)]*)\s+(?=["'\u201c\u2018(]*[\p{Lu}\d])/u);
  const whole: string[] = [];
  for (const part of parts) {
    if (whole.length && ABBREVIATION.test(whole[whole.length - 1])) whole[whole.length - 1] += ` ${part}`;
    else whole.push(part);
  }
  return whole;
}

/** The posts put a whole story in one block. On its own page it gets an opening
    line and paragraphs of two or three sentences. No word is changed. */
export function paragraphs(body: string): string[] {
  const all = sentences(body);
  if (all.length < 3) return [body];
  const [opening, ...rest] = all;
  const result = [opening];
  for (let i = 0; i < rest.length; i += 2) {
    const pair = rest.slice(i, i + 2);
    if (pair.length === 1 && result.length > 1) result[result.length - 1] += ` ${pair[0]}`;
    else result.push(pair.join(' '));
  }
  return result;
}
