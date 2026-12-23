/* The community's Discord invite. Replace the URL here and every invitation
   across the site updates — it is referenced in exactly one place. */
export const discord = {
  inviteUrl: 'https://discord.gg/REPLACE-WITH-INVITE',
};

export const site = {
  name: 'Debate',
  tagline: 'A community for people who argue well.',
  description:
    'Debate is an English-language community for formal and informal debating: timed matches, daily motions, subject forums, voice rooms and coaching.',
};

export type Phase = { name: string; seconds: number; side: 'for' | 'against' | 'neutral' };

export type Format = {
  name: string;
  summary: string;
  detail: string;
  speakers: string;
  phases: Phase[];
};

export const formats: Format[] = [
  {
    name: 'Oxford',
    summary: 'A formal motion, two benches, and an audience that can be moved.',
    detail:
      'The classic public format. Each side opens, each side answers, and the floor votes. The winner is the side that shifted the room, not the side that was ahead at the start.',
    speakers: 'Two sides, any number of speakers',
    phases: [
      { name: 'Opening for', seconds: 300, side: 'for' },
      { name: 'Opening against', seconds: 300, side: 'against' },
      { name: 'Rebuttal for', seconds: 180, side: 'for' },
      { name: 'Rebuttal against', seconds: 180, side: 'against' },
      { name: 'Closing', seconds: 120, side: 'neutral' },
    ],
  },
  {
    name: 'Lincoln-Douglas',
    summary: 'One against one, on values rather than policy detail.',
    detail:
      'Built for questions of ethics and principle. There is nowhere to hide behind a team, and cross-examination rewards people who listened.',
    speakers: 'One against one',
    phases: [
      { name: 'Affirmative constructive', seconds: 360, side: 'for' },
      { name: 'Cross-examination', seconds: 180, side: 'neutral' },
      { name: 'Negative constructive', seconds: 420, side: 'against' },
      { name: 'Rebuttal', seconds: 240, side: 'for' },
    ],
  },
  {
    name: 'Parliamentary',
    summary: 'Government against opposition, with interruptions allowed.',
    detail:
      'Points of information may be offered mid-speech, so speakers have to hold a line while being tested. Quick thinking counts as much as preparation.',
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
    summary: 'Current events, argued so that anyone can follow.',
    detail:
      'Short speeches, open crossfire, and no jargon. The best introduction to competitive debating if you have never done it before.',
    speakers: 'Two against two',
    phases: [
      { name: 'Constructive', seconds: 240, side: 'for' },
      { name: 'Crossfire', seconds: 180, side: 'neutral' },
      { name: 'Summary', seconds: 180, side: 'against' },
      { name: 'Final focus', seconds: 120, side: 'neutral' },
    ],
  },
  {
    name: 'Policy',
    summary: 'A plan, its harms, and whether it actually solves anything.',
    detail:
      'The most evidence-heavy format we run. Claims are expected to carry sources, and a plan that cannot show solvency does not survive the round.',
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
    summary: 'Three against three, built for teaching.',
    detail:
      'Heavy on cross-examination and research, and forgiving of newer speakers. Teams carry each other, which makes it the easiest place to learn in public.',
    speakers: 'Three against three',
    phases: [
      { name: 'First affirmative', seconds: 300, side: 'for' },
      { name: 'First negative', seconds: 300, side: 'against' },
      { name: 'Cross-examination', seconds: 180, side: 'neutral' },
      { name: 'Summary', seconds: 240, side: 'neutral' },
    ],
  },
  {
    name: 'Switch-Side',
    summary: 'Argue one side. Then argue the other.',
    detail:
      'The fastest way to find out whether you understood the opposing case or only its caricature. Nobody gets to keep their favourite position.',
    speakers: 'One against one',
    phases: [
      { name: 'Round one', seconds: 240, side: 'for' },
      { name: 'Side switch, preparation', seconds: 120, side: 'neutral' },
      { name: 'Round two', seconds: 240, side: 'against' },
    ],
  },
  {
    name: 'Speed',
    summary: 'Short rounds that punish padding.',
    detail:
      'Two minutes to make a case, two to answer it, ninety seconds to close. Everything that is not an argument gets cut.',
    speakers: 'One against one',
    phases: [
      { name: 'Opening for', seconds: 120, side: 'for' },
      { name: 'Opening against', seconds: 120, side: 'against' },
      { name: 'Rapid rebuttal', seconds: 90, side: 'neutral' },
    ],
  },
  {
    name: 'Casual',
    summary: 'An open floor, for when nobody wants a clock.',
    detail:
      'Light structure, flexible turns, and no result. Most good arguments in the community start here before anyone proposes a formal round.',
    speakers: 'Open floor',
    phases: [{ name: 'Open floor', seconds: 300, side: 'neutral' }],
  },
];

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
  { title: 'A motion', body: 'Someone proposes a question worth arguing, or picks up the one posted that morning.' },
  { title: 'Two sides', body: 'Speakers take a bench, or a coin decides it. Switch-side rounds assign both.' },
  { title: 'The round', body: 'Speeches run on a shared clock, in order, with points of information where the format allows them.' },
  { title: 'The floor', body: 'The audience divides and votes. Speakers cannot vote for themselves.' },
  { title: 'Adjudication', body: 'Judges score the round against a published rubric rather than on who sounded most confident.' },
  { title: 'Feedback', body: 'Every debater gets written notes, and the round is archived so it can be read back.' },
];

export const allowed = [
  'Arguing that a government, profession, class, regime or ideology deserves punishment, abolition, even violence. That is political argument.',
  'Discussing murder, war, genocide, terrorism, crime, slavery, torture or abuse as subjects — historically, legally, morally, journalistically.',
  'Quoting a threat or a slur in order to analyse or condemn it.',
  'Hypotheticals, thought experiments, the trolley problem, devil\u2019s advocate, fiction and lyrics.',
  'Blunt disagreement, sarcasm, mockery of an idea, dark humour and strong language.',
  'Criticising public figures, companies and governments.',
];

export const actedOn = [
  'A credible threat of violence or sexual violence against a specific real person.',
  'Sustained targeted harassment of a member.',
  'Posting someone\u2019s address, workplace, school, phone number or documents.',
  'Encouraging someone to harm or kill themselves.',
  'Sexual content about anyone who is, or is presented as, a minor.',
  'Dehumanising slurs aimed at a person for who they are.',
];

export const steps = [
  { title: 'Read the standards', body: 'They are short, and they explain what is argued here and what is not.' },
  { title: 'Verify', body: 'A single check that keeps the community free of throwaway accounts.' },
  { title: 'Choose your subjects', body: 'Pick the topics you care about, the formats you know, and only the notifications you want.' },
  { title: 'Introduce yourself', body: 'Say what you like arguing about. Someone will disagree with you within the hour.' },
  { title: 'Begin', body: 'Answer the daily motion, reply in a forum thread, or sit in on a live round and say nothing at all.' },
];
