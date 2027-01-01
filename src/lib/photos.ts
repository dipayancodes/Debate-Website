/* This site's own photo library, for stories whose news outlet has no photo to
   show (see report-photo.ts). Finds one among the free-to-use photos listed in
   src/data/photos.json, by the places and things the story names.

   These are file photos: they show the place or the subject, never the event, and
   the caption says what they are. Three rules keep them honest:
   - a photo of a place is used only when the story names that place, or something
     found nowhere else;
   - no photo appears twice on the same day;
   - cheerful and tender photos stay away from stories about harm.

   Pure functions, no network: the same day always gets the same photos. */

import library from '../data/photos.json' with { type: 'json' };
import type { Digest } from './discord/parse.ts';

interface Group {
  id: string;
  /** What the photos show. Used as the caption and for screen readers. */
  shows: string;
  /** A key of `places`. Left out for photos that could be anywhere. */
  place?: string;
  /** Names that settle it on their own, such as "Reserve Bank of India" or "darts". */
  names?: string[];
  /** Words that fit, such as "court". One starting with $ stands for a shared list. */
  words?: string[];
  /** Stands for the whole country, so naming the country is enough. */
  general?: boolean;
  /** Cheerful or intimate. Never shown with a story about harm. */
  tender?: boolean;
  /** Words that rule it out. A green valley has no place in a story about snow. */
  never?: string[];
  /** Path on Wikimedia, photographer, licence, and the thumbnail's name if it has its own. */
  files: string[][];
}

export interface Photo {
  id: string;
  shows: string;
  by: string;
  licence: string;
}

/** What the desk needs to know about a story. */
export interface Subject {
  slug: string;
  title: string;
  body: string;
  /** The slug of the section it is filed under. */
  section: string;
}

const groups = library.groups as Group[];
const sharedWords = library.words as Record<string, string[]>;
const placeNames = library.places as Record<string, string[]>;
const licences = library.licences as Record<string, string>;

/* ---------- reading ---------- */

/** Words as the lists spell them: no accents, hyphens as spaces, no possessive 's. */
function tokens(text: string): string[] {
  const plain = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'");
  return (plain.match(/[\p{L}\p{N}][\p{L}\p{N}'.&]*/gu) ?? []).map((word) =>
    /^(?:\p{L}\.)+$/u.test(word) ? word : word.replace(/[.']+$/, '').replace(/'s$/, ''),
  );
}

/** Words that mean something else without their s. */
const KEEPS_ITS_S = new Set(['news', 'rights', 'goods', 'customs', 'talks', 'arms', 'forces', 'means', 'species', 'series', 'sales']);
const singular = (word: string) =>
  word.length > 3 && /[^s]s$/.test(word) && !KEEPS_ITS_S.has(word) ? word.slice(0, -1) : word;
/** Ordinary words match in any case, one or many. Names must be written as names. */
const looseKey = (words: string[]) =>
  words.map((w, i) => (i === words.length - 1 ? singular(w.toLowerCase()) : w.toLowerCase())).join(' ');

type Kind = 'name' | 'word' | 'shared';
/** `proper` marks a name written with a capital, which says more than a common word. */
type Term = { group: number; kind: Kind; proper: boolean };
const exactTerms = new Map<string, Term[]>();
const looseTerms = new Map<string, Term[]>();
const places = new Map<string, string>();
const groupsAt = new Map<string, number[]>();
/** Names of several words, and phrases that do not mean what their words suggest, such as "think tank". */
const phrases = new Set<string>();
const ruledOut = new Map<number, RegExp>();
let longest = 1;

function put(map: Map<string, Term[]>, key: string, term: Term) {
  const terms = map.get(key) ?? [];
  // "drug" and "drugs" share a key and count once.
  if (!terms.some((t) => t.group === term.group && t.kind === term.kind)) map.set(key, [...terms, term]);
}

groups.forEach((group, index) => {
  if (group.place) groupsAt.set(group.place, [...(groupsAt.get(group.place) ?? []), index]);
  const add = (term: string, kind: Kind) => {
    const words = tokens(term);
    longest = Math.max(longest, words.length);
    if (/\p{Lu}/u.test(term)) put(exactTerms, words.join(' '), { group: index, kind, proper: true });
    else put(looseTerms, looseKey(words), { group: index, kind, proper: false });
  };
  group.names?.forEach((name) => {
    add(name, 'name');
    if (name.includes(' ')) phrases.add(looseKey(tokens(name)));
  });
  group.words?.forEach((word) => {
    if (word in sharedWords) sharedWords[word].forEach((shared) => add(shared, 'shared'));
    else add(word, 'word');
  });
  if (group.never) ruledOut.set(index, new RegExp(`\\b(?:${group.never.flatMap((word) => sharedWords[word] ?? word).join('|')})\\b`, 'i'));
});
for (const phrase of library.ignore) phrases.add(looseKey(tokens(phrase)));
for (const [place, names] of Object.entries(placeNames)) for (const name of names) places.set(tokens(name).join(' '), place);

/** Places that are also first names. In a headline they count after "in" or "from", or when the text below agrees. */
const ALSO_FIRST_NAMES = [
  'Virginia', 'Sydney', 'Paris', 'Austin', 'Brooklyn', 'Chelsea', 'India', 'Israel', 'Houston', 'London', 'Santiago', 'Sofia',
  'Kenya', 'Ireland', 'Vienna', 'Marcos', 'Machado', 'Washington', 'Cairo', 'Kingston', 'Dakota', 'Boston', 'Denver',
];
/** "Virginia Gov. Jane Doe" is about the state. */
const OFFICES = '(?:Gov|Governor|Sen|Senator|Senate|Attorney General|Supreme Court|State|Police)\\b';
function withoutPeople({ title, body }: Subject) {
  // Headlines call him Kim. So are a great many other people.
  if (/\bKim Jong/.test(body)) title = title.replace(/\bKim\b(?! Jong)/g, 'North Korea');
  for (const name of ALSO_FIRST_NAMES) {
    const asWord = new RegExp(`\\b${name}\\b`, 'gu');
    if (title.search(asWord) < 0 && body.search(asWord) < 0) continue;
    const isPlace =
      new RegExp(`\\b(?:in|at|from|to|near|across|over|off)\\s+${name}\\b`, 'iu').test(title) ||
      new RegExp(`\\b${name}\\b(?!\\s+\\p{Lu})|\\b${name}\\s+${OFFICES}`, 'u').test(body);
    if (!isPlace) title = title.replace(asWord, '');
    body = body.replace(new RegExp(`\\b${name}(?=\\s+\\p{Lu}\\p{Ll}+)(?!\\s+${OFFICES})`, 'gu'), '');
  }
  return { title: tokens(title), body: tokens(body) };
}

/** The places a text names, in order. The longest name wins, so South Sudan is not also Sudan. */
function placesIn(words: string[]): string[] {
  const found: string[] = [];
  for (let i = 0; i < words.length; i++) {
    for (let length = Math.min(4, words.length - i); length > 0; length--) {
      const place = places.get(words.slice(i, i + length).join(' '));
      if (!place) continue;
      found.push(place);
      i += length - 1;
      break;
    }
  }
  return found;
}

/** `at` is how far into the text the first name comes, from 0 to 1. */
type Hits = Record<Kind, number> & { proper: boolean; at: number };
const NO_HITS: Hits = { name: 0, word: 0, shared: 0, proper: false, at: 1 };
function termsIn(words: string[]): Map<number, Hits> {
  // A phrase hides the words inside it: "bird flu" is not about birds.
  const hidden: [number, number][] = [];
  for (let i = 0; i < words.length; i++) {
    for (let length = Math.min(longest, words.length - i); length > 1; length--) {
      if (!phrases.has(looseKey(words.slice(i, i + length)))) continue;
      hidden.push([i, i + length]);
      break;
    }
  }

  const hits = new Map<number, Hits>();
  const seen = new Set<string>();
  for (let i = 0; i < words.length; i++) {
    for (let length = 1; length <= longest && i + length <= words.length; length++) {
      if (hidden.some(([from, to]) => from <= i && i + length <= to && to - from > length)) continue;
      const run = words.slice(i, i + length);
      for (const [map, key] of [[exactTerms, run.join(' ')], [looseTerms, looseKey(run)]] as const) {
        const terms = map.get(key);
        if (!terms || seen.has(key)) continue;
        seen.add(key);
        for (const { group, kind, proper } of terms) {
          const hit = hits.get(group) ?? { ...NO_HITS };
          hit[kind]++;
          if (kind === 'name') {
            hit.proper ||= proper;
            hit.at = Math.min(hit.at, i / words.length);
          }
          hits.set(group, hit);
        }
      }
    }
  }
  return hits;
}

/* ---------- choosing ---------- */

const HARM =
  /\b(?:kill(?:s|ed|ing|er)?|dead|deadly|deaths?|die[sd]?|dying|murder(?:s|ed)?|rape[sd]?|rapist|abus(?:e|ed|er|ive)|assault(?:s|ed)?|attack(?:s|ed)?|shootings?|shot|massacres?|suicide|bomb(?:s|ed|ing|ings)?|blasts?|explo(?:des?|ded|sions?)|crash(?:es|ed)?|war|victims?|drown(?:ed|ing)?|harm(?:s|ed|ing)?|self-harm|stabb(?:ed|ing)|famine|starv(?:ing|ation)|hostages?|genocide|torture[d]?|traffick(?:ed|ing)|exploitation|cancer|disease|injur(?:ed|ies)|wounded|arson|vandalis(?:ed|m)|arrest(?:s|ed)?|extremis(?:m|ts?)|terror(?:ism|ists?)?|stillb(?:irths?|orn)|miscarriages?|child marriages?|abduct(?:ed|ion)|missing|funeral)\b/i;

/** The groups at home in each section, which go first there. */
const HOME: Record<string, string[]> = {
  'law-and-justice': [
    'gavel2', 'justice-scales', 'courtroom2', 'courthouse', 'prison-cell', 'handcuffs', 'us-supreme-court', 'us-justice-dept', 'old-bailey',
    'uk-royal-courts', 'uk-supreme', 'india-court', 'pakistan-court', 'canada-court', 'brazil-court', 'israel-court', 'germany-court',
    'melbourne-court', 'eu-court', 'eu-justice', 'icc', 'peace-palace',
  ],
  'economics-and-business': ['office', 'coins', 'stock-screen', 'container-port', 'dollars', 'pounds', 'euros', 'wall-street'],
  'religion-and-belief': ['candles', 'church-interior', 'buddha', 'bible', 'st-peters', 'st-peters-square'],
  'science-and-technology': ['lab', 'circuit', 'observatory', 'test-tubes'],
  'artificial-intelligence': [
    'ai-chip', 'data-centre', 'chip', 'code', 'circuit', 'robot', 'openai', 'silicon-valley', 'microsoft', 'nvidia-hq', 'apple-park',
    'amazon-hq', 'tsmc',
  ],
  'environment-and-climate': ['glacier', 'wind-farm', 'drought', 'rainforest', 'factory-smoke'],
  'health-and-medicine': ['stethoscope', 'hospital-corridor', 'pills', 'test-tubes', 'operating-room', 'syringe', 'virus', 'mask'],
  history: ['old-books', 'manuscript', 'ancient-statue', 'castle', 'archaeology', 'viking'],
  education: ['classroom', 'library', 'blackboard', 'students-uni', 'school', 'school2'],
  sport: [
    'stadium-seats', 'athletics', 'olympic', 'swimming', 'sailing', 'football', 'football2', 'football-ball', 'var', 'cricket',
    'cricket-ball', 'tennis-ball', 'basketball', 'baseball', 'ice-hockey', 'golf', 'rugby', 'marathon', 'cycling', 'f1', 'motogp',
    'boxing', 'darts', 'snooker', 'horse-racing', 'badminton', 'volleyball', 'table-tennis', 'surfing', 'field-hockey', 'skiing2', 'skiing3',
    'chess', 'american-football', 'metlife', 'old-trafford', 'etihad', 'anfield', 'emirates', 'spurs-stadium', 'stamford-bridge', 'wembley',
    'lords', 'wimbledon', 'allianz', 'san-siro', 'bernabeu', 'camp-nou', 'maracana', 'mcg', 'eden-gardens', 'newlands',
  ],
  'entertainment-and-media': [
    'cinema', 'tv-studio', 'studio', 'radio', 'clapper', 'movie-theatre', 'theatre', 'concert', 'vinyl', 'microphone2', 'guitar', 'piano',
    'orchestra', 'headphones', 'television', 'printing', 'game-controller', 'esports', 'camera-lens', 'hollywood', 'dolby', 'bollywood',
    'cannes', 'art-gallery',
  ],
};

/** For a story that names nothing in the library: photos of what its section is about. */
const STAND_INS: Record<string, string[]> = {
  'politics-and-government': ['press-mics', 'ballot-box', 'flags'],
  'law-and-justice': ['gavel2', 'justice-scales', 'courtroom2', 'courthouse'],
  'economics-and-business': ['office', 'coins', 'stock-screen', 'dollars'],
  'philosophy-and-ethics': ['athens-academy', 'maze', 'crossroads', 'old-books', 'library'],
  'religion-and-belief': ['candles', 'church-interior', 'buddha'],
  'science-and-technology': ['lab', 'circuit', 'test-tubes', 'observatory'],
  'artificial-intelligence': ['ai-chip', 'data-centre', 'chip', 'circuit', 'code'],
  'environment-and-climate': ['forest2', 'forest3', 'garden-tree', 'rainforest'],
  'health-and-medicine': ['stethoscope', 'hospital-corridor', 'test-tubes'],
  history: ['old-books', 'manuscript', 'library', 'ancient-statue'],
  education: ['classroom', 'library', 'blackboard', 'bookshelf', 'classroom2'],
  'international-relations': ['flags', 'earth', 'un-assembly'],
  'society-and-culture': ['crossroads', 'bench', 'apartments', 'suburb'],
  sport: ['stadium-seats', 'athletics', 'olympic'],
  'entertainment-and-media': ['cinema', 'studio', 'tv-studio', 'radio', 'microphone2'],
};
const ANYTHING = ['crossroads', 'library', 'flags', 'printing', 'bookshelf', 'office', 'press-mics'];

/** Splitting one subject over several groups adds a letter: cricket, cricket-b, cricket-c. */
const family = (id: string) => id.replace(/-[b-f]$/, '');
const homes = new Map(Object.entries(HOME).map(([section, ids]) => [section, new Set(ids)]));
const isSport = (group: Group) => homes.get('sport')!.has(family(group.id));

/** A steady pseudo-random number, so equally good photos take turns from day to day. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

/** Where a tidy photo of a hospital or a field from somewhere else would look wrong. */
const IN_RUINS = new Set(['gaza', 'ukraine', 'sudan', 'westbank']);

/** In these sections what a story is about matters more than where it happens. */
const SUBJECT_FIRST = new Set(['science-and-technology', 'artificial-intelligence', 'health-and-medicine', 'entertainment-and-media']);

/** How well each group fits a story. Groups that do not fit are left out. */
function scores(story: Subject, date: string): { group: number; score: number }[] {
  const { title, body } = withoutPeople(story);
  const titleTerms = termsIn(title);
  const bodyTerms = termsIn(body);
  const text = `${story.title} ${story.body}`;
  const isHarm = HARM.test(text);
  const sport = story.section === 'sport';

  // The place in the headline counts most. The United States steps back when
  // another place is named, because it is usually the one acting, not the scene.
  const near = new Map<string, number>();
  const inHeadline = [...new Set(placesIn(title))];
  for (const place of placesIn(body)) near.set(place, Math.min(3, (near.get(place) ?? 0.5) + 0.5));
  const scene = inHeadline.find((place) => place !== 'us') ?? inHeadline[0];
  for (const place of inHeadline) {
    const weight = place === scene ? (IN_RUINS.has(place) ? 12 : SUBJECT_FIRST.has(story.section) ? 4 : 6) : place === 'us' ? 2 : 3.5;
    near.set(place, (near.get(place) ?? 0) + weight);
  }

  const fits: { group: number; score: number }[] = [];
  const candidates = new Set([...titleTerms.keys(), ...bodyTerms.keys(), ...[...near.keys()].flatMap((place) => groupsAt.get(place) ?? [])]);
  candidates.forEach((index) => {
    const group = groups[index];
    if ((group.tender && isHarm) || ruledOut.get(index)?.test(text)) return;
    const inTitle = titleTerms.get(index) ?? NO_HITS;
    const inBody = bodyTerms.get(index) ?? NO_HITS;
    const nearness = group.place ? (near.get(group.place) ?? 0) : 0;
    const aboutSport = isSport(group);
    if (sport && !aboutSport) return;
    // A player called Pope is not the Pope, and an arsenal is not always Arsenal.
    const nameCounts = sport ? aboutSport : !aboutSport || inTitle.word + inBody.word > 0;
    const namedInTitle = nameCounts ? inTitle.name : 0;
    const namedInBody = nameCounts ? inBody.name : 0;
    const named = namedInTitle + namedInBody > 0;
    const inHeadlineToo = inTitle.word + inTitle.shared > 0;
    const fitsSubject = inHeadlineToo || inBody.word > 0 || inBody.shared > 1;
    // Without a place or a name, one word deep in the text is not enough to go on.
    const fitsEnough = inHeadlineToo || inBody.word + inBody.shared > (sport ? 0 : 1);
    if (!named && !(group.place ? nearness && (group.general || fitsSubject) : fitsEnough)) return;

    let score = nearness;
    if (namedInTitle) score += 16 + Math.min(2, namedInTitle - 1) + 2 * (1 - inTitle.at);
    else if (namedInBody) score += (inBody.proper ? 5 : 3) + Math.min(2, namedInBody - 1);
    if (inTitle.word) score += 5 + Math.min(2, inTitle.word - 1);
    if (inTitle.shared) score += 3 + Math.min(1, (inTitle.shared - 1) * 0.5);
    score += Math.min(3, inBody.word * 0.75 + inBody.shared * 0.4);
    // The right thing in the right place beats either one alone.
    if (nearness >= 6 && (inTitle.word || inTitle.shared)) score += inTitle.word ? 5 : 2;
    if (group.place && !group.general && fitsSubject) score += 1;
    // A named place whose photo shows something else entirely can wait.
    if (group.place && group.words && !group.general && !fitsSubject) score -= 2;
    // The story happens somewhere else.
    if (group.place && scene && !inHeadline.includes(group.place) && !namedInTitle) score -= 3;
    if (nearness >= 6 && story.section === 'international-relations') score += 2;
    if (homes.get(story.section)?.has(family(group.id)) && (!group.place || !scene || inHeadline.includes(group.place))) score += named ? 1 : 3;
    if (scene && IN_RUINS.has(scene) && !group.place && !inTitle.proper) score -= 8;
    if (aboutSport !== sport) score -= 5;
    fits.push({ group: index, score: score + (hash(`${date}/${story.slug}/${group.id}`) % 1000) / 800 });
  });
  return fits;
}

const photoIn = (group: Group, n: number): Photo => ({
  id: `${group.id}-${n + 1}`,
  shows: group.shows,
  by: group.files[n][1],
  licence: group.files[n][2],
});

/** One photo for each story of a day, by the story's slug. */
export function choosePhotos(stories: Subject[], date: string): Map<string, Photo> {
  const chosen = new Map<string, Photo>();
  const used = new Set<string>();

  // Moves on by one photo a day, so a subject that returns tomorrow looks different.
  const day = Math.round(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  const take = (group: Group, story: Subject): boolean => {
    const start = day % group.files.length;
    for (let i = 0; i < group.files.length; i++) {
      const photo = photoIn(group, (start + i) % group.files.length);
      if (used.has(photo.id)) continue;
      used.add(photo.id);
      chosen.set(story.slug, photo);
      return true;
    }
    return false;
  };

  // The clearest matches choose first, so a vague story never takes the photo a clear one needs.
  const wishes = stories
    .flatMap((story) => scores(story, date).map((fit) => ({ story, ...fit })))
    .sort((a, b) => b.score - a.score || a.story.slug.localeCompare(b.story.slug));
  for (const { story, group } of wishes) if (!chosen.has(story.slug)) take(groups[group], story);

  const byId = new Map(groups.map((group) => [group.id, group]));
  const everyStandIn = Object.values(STAND_INS).flat();
  for (const story of stories) {
    if (chosen.has(story.slug)) continue;
    const ids = STAND_INS[story.section] ?? ANYTHING;
    const turn = hash(`${date}/${story.slug}`) % ids.length;
    const inTurn = [...ids.slice(turn), ...ids.slice(0, turn), ...ANYTHING, ...everyStandIn];
    // When even those run out, the same photo twice is better than a story without one.
    if (!inTurn.some((id) => take(byId.get(id)!, story))) chosen.set(story.slug, photoIn(byId.get(ids[turn])!, 0));
  }
  return chosen;
}

const ready = new WeakMap<Digest, Map<string, Photo>>();

/** The photos for a day's news. Worked out once for each copy of the day that is read. */
export function photosFor(digest: Digest): Map<string, Photo> {
  let photos = ready.get(digest);
  if (!photos) {
    const stories = digest.sections.flatMap((section) => section.stories.map((story) => ({ ...story, section: section.slug })));
    ready.set(digest, (photos = choosePhotos(stories, digest.date)));
  }
  return photos;
}

/* ---------- where a photo lives ---------- */

/** The widths Wikimedia keeps ready. It refuses others. */
export const WIDTHS = [330, 500, 960, 1280] as const;

/** Where this site serves a photo. */
export const addressOf = ({ id }: Photo, width: (typeof WIDTHS)[number]) => `/photos/${id}-${width}.jpg`;

function find(id: string): string[] | undefined {
  const match = /^(.+)-(\d+)$/.exec(id);
  return match ? groups.find((g) => g.id === match[1])?.files[Number(match[2]) - 1] : undefined;
}

const encoded = (path: string) => path.split('/').map(encodeURIComponent).join('/');

/** The file on Wikimedia, or null when this site does not use that photo. */
export function originalOf(id: string, width: number): string | null {
  const file = find(id);
  if (!file || !(WIDTHS as readonly number[]).includes(width)) return null;
  const [path, , , thumbnail = path.split('/').at(-1)!] = file;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${encoded(path)}/${width}px-${encodeURIComponent(thumbnail)}`;
}

/** The photo's own page on Wikimedia Commons, for the credits. */
export function pageOf(id: string): string | null {
  const name = find(id)?.[0].split('/').at(-1);
  return name ? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(name)}` : null;
}

export const licenceUrl = (licence: string): string | undefined => licences[licence];

/** "File photo by Jane Doe, CC BY 2.0", the credit its licence asks for. */
export function creditFor({ by, licence }: Photo): string {
  // Kept on one line, or a phone splits "CC BY" from "4.0".
  const terms = (licence === 'Public domain' ? 'public domain' : licence).replaceAll(' ', '\u00a0');
  return by && by !== 'Unknown author' ? `File photo by ${by}, ${terms}` : `File photo, ${terms}`;
}

/** Every group, for the tests. */
export const allGroups = (): readonly Group[] => groups;
