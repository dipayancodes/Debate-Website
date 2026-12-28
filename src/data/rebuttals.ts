/* Claims for the rebuttal drill, taken from both sides of ordinary motions.
   The answers are two possible ways in, not the right ones. */

export type Claim = { motion: string; claim: string; nudge: string; answers: [string, string] };

export const claims: Claim[] = [
  {
    motion: 'This house would ban homework in primary schools.',
    claim: 'Homework builds discipline. A child who does an hour every evening learns to manage their own time, and that habit stays for life.',
    nudge: 'What else could teach the same habit?',
    answers: [
      'Question the link. An hour set and checked by adults is obedience, not time management. A club or a chore they chose themselves teaches it better.',
      'Weigh it. Even if there is some benefit, an hour a night comes out of sleep, play and family time, which matter more at that age.',
    ],
  },
  {
    motion: 'This house would ban homework in primary schools.',
    claim: 'Homework is unfair. Some children have a quiet room and a parent to help, and some have neither, so it only widens the gap.',
    nudge: 'Does removing it help the child who has less?',
    answers: [
      'Turn it round. Take homework away and better-off families still pay for tutors. The free practice disappears only for children who had nothing else.',
      'Fix, don\u2019t ban. A homework club at school deals with the quiet room and the help, and keeps the practice.',
    ],
  },
  {
    motion: 'This house would make voting compulsory.',
    claim: 'If everyone has to vote, politicians have to speak to everyone, not only to the groups who always turn up.',
    nudge: 'What does a forced vote tell a politician?',
    answers: [
      'Question the result. People made to vote may choose at random or spoil the paper, which gives politicians noise to answer rather than a message.',
      'Offer a better route. Easier registration and voting at weekends bring people in without punishing anybody for staying home.',
    ],
  },
  {
    motion: 'This house would make voting compulsory.',
    claim: 'The right to vote includes the right not to. Forcing people to the polls takes away a freedom to protect a freedom.',
    nudge: 'What other small duties do we accept?',
    answers: [
      'Compare it. We accept jury service and taxes because everyone gains from them. Ten minutes every few years is a small duty beside those.',
      'Narrow it. Nobody has to choose a candidate. A blank paper keeps the freedom and still records that you took part.',
    ],
  },
  {
    motion: 'This house would move to a four-day working week.',
    claim: 'People already waste hours every week. Give them four days and they will finish the same work in less time.',
    nudge: 'Which jobs does that describe, and which doesn\u2019t it?',
    answers: [
      'Limit it. That may be true at a desk. A nurse or a bus driver can\u2019t do five days of care or routes in four, so somebody has to be hired.',
      'Ask what gets cut. The time that goes first is training and talking to colleagues, and that cost only shows up later.',
    ],
  },
  {
    motion: 'This house would move to a four-day working week.',
    claim: 'Businesses can\u2019t afford it. Paying five days\u2019 wages for four days\u2019 work puts small companies out of business.',
    nudge: 'What does the old arrangement already cost?',
    answers: [
      'Count the other side. Staff who burn out and leave are expensive to replace. A shorter week that keeps them can pay for part of itself.',
      'Test the assumption. It only costs a day\u2019s wages if a day\u2019s output is lost, and that is exactly what a trial would show.',
    ],
  },
  {
    motion: 'This house would keep under-16s off social media.',
    claim: 'Teenagers will get round any ban. They\u2019ll lie about their age or find somewhere worse, so the law achieves nothing.',
    nudge: 'Do we judge other age limits that way?',
    answers: [
      'Apply it elsewhere. Some teenagers get hold of alcohol too, and we don\u2019t conclude the age limit does nothing. Fewer is still worth having.',
      'Look at who acts. The ban puts the duty on the company, not the child, and companies respond to fines.',
    ],
  },
  {
    motion: 'This house would keep under-16s off social media.',
    claim: 'Social media harms young people. They sleep less, compare themselves to strangers and carry the pressure everywhere.',
    nudge: 'Is it the platform, or how it is built?',
    answers: [
      'Aim at the cause. If endless feeds and late-night alerts do the damage, ban those features for everyone and keep the friends.',
      'Add what is lost. For a teenager who is isolated where they live, an online community may be the only one they have.',
    ],
  },
  {
    motion: 'This house would ban private cars from city centres.',
    claim: 'Shops depend on customers who drive. Take the cars away and the high street dies.',
    nudge: 'How do most shoppers really arrive?',
    answers: [
      'Ask for the evidence. Shopkeepers often guess that more customers drive than do. If most walk or take the bus, a pleasanter street brings more of them.',
      'Design it. Delivery hours, permits for disabled drivers and parking at the edge answer the worry without keeping every car.',
    ],
  },
  {
    motion: 'This house would ban private cars from city centres.',
    claim: 'City air is dirty and children breathe it. Cars are a choice, and clean air should not be.',
    nudge: 'Is it a choice for everyone?',
    answers: [
      'Challenge \u201cchoice\u201d. For a night worker with no bus, or somebody who can\u2019t walk far, the car is the only way in.',
      'Offer less for more. Cleaner cars and a charge for the dirtiest ones cut the pollution without shutting anybody out.',
    ],
  },
  {
    motion: 'This house would pay every adult a basic income.',
    claim: 'If everyone gets money for nothing, people will stop working.',
    nudge: 'How far would the money really go?',
    answers: [
      'Check the size. A payment that covers the basics leaves most people wanting more than the basics, so they still have every reason to work.',
      'Point at the present. Benefits that vanish when you find a job already punish work. A payment you keep does not.',
    ],
  },
  {
    motion: 'This house would pay every adult a basic income.',
    claim: 'It would end poverty in one step, without forms, queues or anybody being missed.',
    nudge: 'Who does the same amount fail?',
    answers: [
      'Same is not fair. A flat payment gives a healthy person and somebody with costly care needs the same sum. Help that fits has to ask questions.',
      'Follow the money. Paying people who don\u2019t need it uses up what could have gone further for the people who do.',
    ],
  },
  {
    motion: 'This house would end anonymous accounts online.',
    claim: 'People behave better under their own name. End anonymity and most of the abuse goes with it.',
    nudge: 'Who needs a false name for a good reason?',
    answers: [
      'Name who pays. Somebody reporting a boss or leaving a violent home needs that cover far more than a bully does.',
      'Doubt the cure. Plenty of abuse is posted under real names already, so the name isn\u2019t what holds people back.',
    ],
  },
  {
    motion: 'This house would replace exams with coursework.',
    claim: 'One bad morning shouldn\u2019t decide a pupil\u2019s future. Coursework shows what they can do over a whole year.',
    nudge: 'Whose work is it?',
    answers: [
      'Raise fairness. Work done at home can be done by a parent, a tutor or a machine. The exam hall is the one place where everybody is alone.',
      'Fix the bad morning. Resits and several shorter papers solve that problem and keep the test fair.',
    ],
  },
  {
    motion: 'This house would return museum treasures to the countries they came from.',
    claim: 'Big museums let people from everywhere see the whole world\u2019s history in one building.',
    nudge: 'Who can get to that building?',
    answers: [
      'Ask who \u201ceveryone\u201d is. Most of the people whose ancestors made the object will never afford the flight to see it.',
      'Separate showing from owning. Give it back and borrow it. Loans and copies keep the world\u2019s history on display.',
    ],
  },
  {
    motion: 'This house believes privacy matters more than security.',
    claim: 'If you have nothing to hide, you have nothing to fear.',
    nudge: 'Hide from whom?',
    answers: [
      'Reject the frame. Privacy isn\u2019t about guilt. You close the bathroom door, and you don\u2019t post your bank statement.',
      'Think ahead. The rules about what counts as suspicious can change after your data has been collected.',
    ],
  },
  {
    motion: 'This house would pay teachers by results.',
    claim: 'Every other job rewards people who do it well. Good teachers deserve the same.',
    nudge: 'What exactly is the result?',
    answers: [
      'Question the measure. Test scores depend on the pupils as much as the teacher, so the bonus goes to whoever has the easiest class.',
      'Watch the side effect. If the score is the pay, the lesson becomes the test, and everything the test misses gets dropped.',
    ],
  },
  {
    motion: 'This house would bring back extinct species.',
    claim: 'We wiped them out, so we owe it to them to bring them back.',
    nudge: 'Who gets the benefit of paying that debt?',
    answers: [
      'Redirect the duty. An animal that no longer exists can\u2019t be repaid. The ones we are losing now can still be saved with the same money.',
      'Ask where it would live. The habitat that species knew has gone, so it would come back to a cage.',
    ],
  },
];

/** The four moves of a clean rebuttal. */
export const moves = [
  { key: 'they', label: 'They say', hint: 'Their point, put fairly, in one line' },
  { key: 'but', label: 'But', hint: 'Your answer, in one line' },
  { key: 'because', label: 'Because', hint: 'The reason or the evidence' },
  { key: 'so', label: 'So', hint: 'What it means for the motion' },
] as const;
