/* Words and lists shared between pages. */

export const site = {
  name: 'Debate',
  tagline: 'a Discord community for people who like a good argument',
  description:
    'Debate is an English-language Discord community with a new question every day, live rounds in voice, news to argue about, and free practice tools for debaters of every level.',
};

/** Every invitation on the site goes here, and this page finds a working Discord link. */
export const joinPath = '/join';

/* Optional. The server's own invitations expire after a day, so /join asks Discord
   for a fresh one each time. If the server ever gets a permanent invitation, paste it
   here (https://discord.gg/...) and /join will use it instead. */
export const permanentInvite = '';

export type SiteLink = { href: string; label: string };

export const mainLinks: SiteLink[] = [
  { href: '/topic', label: 'Topic of the day' },
  { href: '/news', label: 'News' },
  { href: '/playground', label: 'Playground' },
  { href: '/formats', label: 'Formats' },
  { href: '/community', label: 'Community' },
  { href: '/standards', label: 'Standards' },
];

/** In the phone menu and the footer, but not in the header bar. */
export const moreLinks: SiteLink[] = [
  { href: '/timer', label: 'Debate timer' },
  { href: '/how-it-works', label: 'How a round runs' },
  { href: '/getting-started', label: 'Getting started' },
];

export const footerColumns: { heading: string; links: SiteLink[] }[] = [
  {
    heading: 'Every day',
    links: [
      { href: '/topic', label: 'Topic of the day' },
      { href: '/news', label: 'News' },
    ],
  },
  {
    heading: 'Playground',
    links: [
      { href: '/playground/motions', label: 'Debate topics' },
      { href: '/playground/fallacies', label: 'Spot the fallacy' },
      { href: '/playground/rebuttal', label: 'Rebuttal drill' },
      { href: '/timer', label: 'Debate timer' },
    ],
  },
  {
    heading: 'The community',
    links: [
      { href: joinPath, label: 'Join the community' },
      { href: '/community', label: 'Inside the server' },
      { href: '/getting-started', label: 'Getting started' },
      { href: '/how-it-works', label: 'How a round runs' },
      { href: '/formats', label: 'Formats' },
      { href: '/standards', label: 'Standards' },
    ],
  },
];

export type Phase = { name: string; seconds: number; side: 'for' | 'against' | 'both' };

export type Format = {
  name: string;
  slug: string;
  summary: string;
  detail: string;
  speakers: string;
  phases: Phase[];
};

/* These are the server's own speech times. They are shorter than full competition
   times on purpose, and every page that shows them says so. */
export const formats: Format[] = [
  {
    name: 'Oxford',
    slug: 'oxford',
    summary: 'A formal motion, two benches, and an audience that can be moved.',
    detail:
      'The classic public format. Each side opens, each side answers, and the floor votes. The winner is the side that shifted the room, not the side that was ahead at the start.',
    speakers: 'Two sides, any number of speakers',
    phases: [
      { name: 'Opening for', seconds: 300, side: 'for' },
      { name: 'Opening against', seconds: 300, side: 'against' },
      { name: 'Rebuttal for', seconds: 180, side: 'for' },
      { name: 'Rebuttal against', seconds: 180, side: 'against' },
      { name: 'Closing', seconds: 120, side: 'both' },
    ],
  },
  {
    name: 'Lincoln-Douglas',
    slug: 'lincoln-douglas',
    summary: 'One against one, on values rather than policy detail.',
    detail:
      'Built for questions of ethics and principle. There is no team to hide behind, and cross-examination rewards people who listened.',
    speakers: 'One against one',
    phases: [
      { name: 'Affirmative constructive', seconds: 360, side: 'for' },
      { name: 'Cross-examination', seconds: 180, side: 'both' },
      { name: 'Negative constructive', seconds: 420, side: 'against' },
      { name: 'Rebuttal', seconds: 240, side: 'both' },
    ],
  },
  {
    name: 'Parliamentary',
    slug: 'parliamentary',
    summary: 'Government against opposition, with interruptions allowed.',
    detail:
      'Points of information may be offered in the middle of a speech, so speakers have to hold a line while being tested. Quick thinking counts as much as preparation.',
    speakers: 'Two teams',
    phases: [
      { name: 'Prime minister', seconds: 300, side: 'for' },
      { name: 'Leader of opposition', seconds: 300, side: 'against' },
      { name: 'Member, government', seconds: 240, side: 'for' },
      { name: 'Member, opposition', seconds: 240, side: 'against' },
    ],
  },
  {
    name: 'Public Forum',
    slug: 'public-forum',
    summary: 'Current events, argued so that anyone can follow.',
    detail:
      'Short speeches, open crossfire and no jargon. The best introduction to competitive debating if you have never done it before.',
    speakers: 'Two against two',
    phases: [
      { name: 'Constructive', seconds: 240, side: 'both' },
      { name: 'Crossfire', seconds: 180, side: 'both' },
      { name: 'Summary', seconds: 180, side: 'both' },
      { name: 'Final focus', seconds: 120, side: 'both' },
    ],
  },
  {
    name: 'Policy',
    slug: 'policy',
    summary: 'A plan, the harm it fixes, and whether it would really work.',
    detail:
      'The most evidence-heavy format. Claims are expected to carry sources, and a plan that cannot show it solves the problem does not survive the round.',
    speakers: 'Two teams',
    phases: [
      { name: 'First affirmative', seconds: 360, side: 'for' },
      { name: 'First negative', seconds: 360, side: 'against' },
      { name: 'Affirmative rebuttal', seconds: 240, side: 'for' },
      { name: 'Negative rebuttal', seconds: 240, side: 'against' },
    ],
  },
  {
    name: 'Karl Popper',
    slug: 'karl-popper',
    summary: 'Three against three, built for teaching.',
    detail:
      'Heavy on cross-examination and research, and forgiving of newer speakers. Teammates carry each other, which makes it an easy place to learn in public.',
    speakers: 'Three against three',
    phases: [
      { name: 'First affirmative', seconds: 300, side: 'for' },
      { name: 'First negative', seconds: 300, side: 'against' },
      { name: 'Cross-examination', seconds: 180, side: 'both' },
      { name: 'Summary', seconds: 240, side: 'both' },
    ],
  },
  {
    name: 'Switch-Side',
    slug: 'switch-side',
    summary: 'Argue one side. Then argue the other.',
    detail:
      'The fastest way to find out whether you understood the opposing case or only a caricature of it. Nobody gets to keep their favourite position.',
    speakers: 'One against one',
    phases: [
      { name: 'Round one', seconds: 240, side: 'both' },
      { name: 'Change sides and prepare', seconds: 120, side: 'both' },
      { name: 'Round two', seconds: 240, side: 'both' },
    ],
  },
  {
    name: 'Speed',
    slug: 'speed',
    summary: 'Short rounds that punish padding.',
    detail:
      'Two minutes to make a case, two to answer it, ninety seconds to close. Everything that is not an argument gets cut.',
    speakers: 'One against one',
    phases: [
      { name: 'Opening for', seconds: 120, side: 'for' },
      { name: 'Opening against', seconds: 120, side: 'against' },
      { name: 'Rapid rebuttal', seconds: 90, side: 'both' },
    ],
  },
  {
    name: 'Casual',
    slug: 'casual',
    summary: 'An open floor, for when nobody wants a strict clock.',
    detail: 'Light structure, flexible turns and no result. A good place to test an argument before anyone proposes a formal round.',
    speakers: 'Open floor',
    phases: [{ name: 'Open floor', seconds: 300, side: 'both' }],
  },
];

/** 300 to "5:00" */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** 1080 to "18 minutes", and 330 to "5\u00bd minutes" */
export const minutes = (seconds: number) => `${Math.floor(seconds / 60)}${seconds % 60 >= 30 ? '\u00bd' : ''} minutes`;

export const totalSeconds = (format: Format) => format.phases.reduce((sum, phase) => sum + phase.seconds, 0);

/* Each of these is a forum in the server, beside one for everything else. */
export const subjects = [
  'Politics',
  'Law and justice',
  'Economics',
  'Philosophy and ethics',
  'Religion and belief',
  'Science',
  'Artificial intelligence',
  'Environment',
  'Health and medicine',
  'History',
  'Education',
  'World affairs',
  'Society and culture',
  'Sport',
  'Media and entertainment',
];

export const stages = [
  { title: 'A motion', body: 'Someone proposes a question worth arguing, or picks up the one posted that day.' },
  { title: 'Two sides', body: 'Everyone takes a side, whether they believe it or not. In switch-side rounds you argue both.' },
  { title: 'The round', body: 'Speeches run on a shared clock, in order, with points of information where the format allows them.' },
  { title: 'The vote', body: 'The audience decides, with one vote each. Debaters can\u2019t vote in their own round. In tournaments, judges can score it instead and write feedback.' },
  { title: 'The result', body: 'It goes on the record, and rounds worth keeping are saved so they can be read back later.' },
];

/** Advice for anyone casting a vote. */
export const votingQuestions = [
  { title: 'Was the claim clear?', body: 'You should be able to repeat it in one sentence, and the reasons should support that sentence.' },
  { title: 'Was it backed up?', body: 'Look for a source where one is needed, and check that it says what the speaker says it says.' },
  { title: 'Did they answer the other side?', body: 'The case in front of them, not an easier one they wished for.' },
  { title: 'Did it matter to the motion?', body: 'A good point about something else doesn\u2019t win the round. Neither does confidence.' },
];

export const allowed = [
  'Arguing that a government, a profession or an ideology should be punished, replaced or abolished. That is political argument.',
  'Discussing murder, war, genocide, terrorism, crime, slavery, torture or abuse as subjects: historically, legally, morally or in the news.',
  'Quoting a threat or a slur in order to analyse or condemn it.',
  'Hypotheticals, thought experiments, playing devil\u2019s advocate, and fiction.',
  'Blunt disagreement, sarcasm, mocking an idea, dark humour and strong language.',
  'Criticising public figures, companies and governments.',
];

export const actedOn = [
  'A credible threat of violence or sexual violence against a specific real person.',
  'Sustained, targeted harassment of a member.',
  'Posting someone\u2019s address, workplace, school, phone number or documents.',
  'Encouraging someone to harm themselves.',
  'Sexual content about anyone who is, or is presented as, a minor.',
  'Slurs, and attacks on people for who they are.',
];

export const principles = [
  { title: 'Argue the idea', body: 'Attack an argument as hard as you like. Attacking the person making it is never part of the round.' },
  { title: 'Bring evidence', body: 'Back your claims. If someone asks for a source, give it.' },
  { title: 'Argue in good faith', body: 'Answer what was said, not a version of it that is easier to beat. \u201cGood point\u201d is allowed.' },
  { title: 'Write in English', body: 'So that everyone can follow every argument. Voice rooms are open to any language, and so are the channels set aside for it.' },
  { title: 'No advertising', body: 'Don\u2019t promote other communities, in public or in private messages.' },
  { title: 'Keep private things private', body: 'No adult or illegal content, and never anyone\u2019s personal information.' },
];

export const steps = [
  { title: 'Join the server', body: 'Every join button on this site opens an invitation on Discord. It\u2019s free.' },
  { title: 'Read the rules and get verified', body: 'The rules are short. Verification is one quick check that keeps throwaway accounts out.' },
  { title: 'Choose your subjects', body: 'Pick the topics you care about and only the notifications you want.' },
  { title: 'Introduce yourself', body: 'Say what you like arguing about. It gives people something to disagree with.' },
  { title: 'Take a side', body: 'Answer the topic of the day, reply in a forum, or sit in on a live round and just listen.' },
];
