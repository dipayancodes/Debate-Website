/* The fallacy guide and the quiz that goes with it. */

export type Fallacy = { slug: string; name: string; meaning: string; example: string; answer: string };

export const fallacies: Fallacy[] = [
  {
    slug: 'straw-man',
    name: 'Straw man',
    meaning: 'Answering a weaker or sillier version of what somebody said.',
    example: '\u201cYou want slower speed limits? So you want everyone to walk to work.\u201d',
    answer: 'Restate your real point in one sentence and ask them to answer that.',
  },
  {
    slug: 'ad-hominem',
    name: 'Ad hominem',
    meaning: 'Attacking the person instead of the argument.',
    example: '\u201cDon\u2019t listen to him about taxes. He failed maths.\u201d',
    answer: 'Point out that the argument would be just as good or bad if somebody else had made it.',
  },
  {
    slug: 'false-dilemma',
    name: 'False dilemma',
    meaning: 'Offering two choices when there are more.',
    example: '\u201cEither we build the motorway or the town dies.\u201d',
    answer: 'Name a third option. One is enough to break it.',
  },
  {
    slug: 'slippery-slope',
    name: 'Slippery slope',
    meaning: 'Claiming one step leads to a disaster without showing how each step causes the next.',
    example: '\u201cIf we allow one food truck, the whole park will be a car park by summer.\u201d',
    answer: 'Ask what makes the second step follow from the first, and where a sensible limit would stop it.',
  },
  {
    slug: 'appeal-to-authority',
    name: 'Appeal to authority',
    meaning: 'Treating somebody\u2019s status as proof, usually outside what they know about.',
    example: '\u201cA famous footballer uses this bank, so it must be safe.\u201d',
    answer: 'Ask what the evidence is, and whether this is their field. A real expert giving reasons is fine.',
  },
  {
    slug: 'appeal-to-popularity',
    name: 'Appeal to popularity',
    meaning: 'Treating the number of people who believe something as proof of it.',
    example: '\u201cMillions of people read their horoscope. There must be something in it.\u201d',
    answer: 'Popular shows that people like it. Ask what shows that it is true.',
  },
  {
    slug: 'hasty-generalisation',
    name: 'Hasty generalisation',
    meaning: 'Drawing a rule from too few cases.',
    example: '\u201cMy two cousins hated that school, so it\u2019s a bad school.\u201d',
    answer: 'Ask how many cases there were, and whether they are typical.',
  },
  {
    slug: 'false-cause',
    name: 'False cause',
    meaning: 'Assuming that because one thing came after another, it was caused by it.',
    example: '\u201cI wore my lucky socks and we won.\u201d',
    answer: 'Offer another explanation, or ask what happened in places where the first thing never took place.',
  },
  {
    slug: 'circular-reasoning',
    name: 'Circular reasoning',
    meaning: 'Using the conclusion as its own evidence.',
    example: '\u201cShe\u2019s the best candidate because nobody is better than her.\u201d',
    answer: 'Ask for a reason that would persuade somebody who doesn\u2019t already agree.',
  },
  {
    slug: 'whataboutism',
    name: 'Whataboutism',
    meaning: 'Meeting a criticism by pointing at somebody else\u2019s fault.',
    example: '\u201cYou say I\u2019m late? You were late last month.\u201d',
    answer: 'Agree that both could be wrong, then bring it back to the question.',
  },
  {
    slug: 'appeal-to-nature',
    name: 'Appeal to nature',
    meaning: 'Treating natural as good and artificial as bad.',
    example: '\u201cIt\u2019s herbal, so it can\u2019t be bad for you.\u201d',
    answer: 'Name something natural that is harmful, or something artificial that saves lives.',
  },
  {
    slug: 'appeal-to-tradition',
    name: 'Appeal to tradition',
    meaning: 'Treating the way it has always been done as the right way.',
    example: '\u201cWe\u2019ve always sat boys and girls apart, so we should keep doing it.\u201d',
    answer: 'Ask why it was done in the first place, and whether that reason still holds.',
  },
  {
    slug: 'moving-the-goalposts',
    name: 'Moving the goalposts',
    meaning: 'Changing what counts as proof after it has been given.',
    example: '\u201cOne study isn\u2019t enough. Two? I need ten.\u201d',
    answer: 'Before you answer, agree what evidence would change their mind.',
  },
  {
    slug: 'no-true-scotsman',
    name: 'No true Scotsman',
    meaning: 'Redefining a group to keep out the examples that don\u2019t fit.',
    example: '\u201cNo real gamer plays on a phone.\u201d',
    answer: 'Ask for the definition first, before anybody gives an example.',
  },
  {
    slug: 'appeal-to-ignorance',
    name: 'Appeal to ignorance',
    meaning: 'Treating a lack of proof against something as proof for it.',
    example: '\u201cNobody has shown it\u2019s unsafe, so it\u2019s safe.\u201d',
    answer: 'Ask who made the claim. The person who makes it has to support it.',
  },
  {
    slug: 'sunk-cost',
    name: 'Sunk cost',
    meaning: 'Carrying on because of what has already been spent.',
    example: '\u201cI\u2019ve read 300 pages I hated. I have to finish it now.\u201d',
    answer: 'Ask what they would choose if they were starting today.',
  },
];

export const NO_FALLACY = 'No fallacy';

/** `answer` and `others` are fallacy names from the list above, or NO_FALLACY. */
export type Question = { argument: string; answer: string; others: [string, string, string]; why: string };

export const questions: Question[] = [
  {
    argument: 'You want fewer cars in the town centre? So you\u2019d be happy to see every shop close down.',
    answer: 'Straw man',
    others: ['False dilemma', 'Circular reasoning', 'Appeal to tradition'],
    why: 'Nobody proposed closing shops. The reply swaps the real idea for one that is easier to attack.',
  },
  {
    argument: 'She thinks school should start an hour later. Apparently children should just sleep all day.',
    answer: 'Straw man',
    others: ['False cause', 'Ad hominem', 'Appeal to popularity'],
    why: 'One hour later has become \u201call day\u201d. It attacks something she never said.',
  },
  {
    argument: 'Don\u2019t listen to her on housing policy. She couldn\u2019t even pass her driving test.',
    answer: 'Ad hominem',
    others: ['Appeal to authority', 'Hasty generalisation', 'Whataboutism'],
    why: 'Her driving has nothing to do with housing. It goes for the person and leaves the policy alone.',
  },
  {
    argument: 'You\u2019re only against the new stadium because you don\u2019t like football.',
    answer: 'Ad hominem',
    others: ['False cause', 'Appeal to popularity', 'Slippery slope'],
    why: 'It attacks a supposed motive. The case against the stadium could still be a good one.',
  },
  {
    argument: 'Either we ban phones in schools or we accept that nobody will ever learn anything.',
    answer: 'False dilemma',
    others: ['Appeal to tradition', 'Whataboutism', 'Hasty generalisation'],
    why: 'There is plenty of room in between, such as phones kept in bags or allowed at lunch.',
  },
  {
    argument: 'Either you support the new law or you don\u2019t care about road safety.',
    answer: 'False dilemma',
    others: ['Slippery slope', 'Appeal to ignorance', 'False cause'],
    why: 'You can care about road safety and think this law is the wrong way to get it.',
  },
  {
    argument: 'If we let one pupil resit an exam, soon everyone will resit everything and qualifications will mean nothing.',
    answer: 'Slippery slope',
    others: ['Ad hominem', 'Appeal to tradition', 'Circular reasoning'],
    why: 'It jumps from one resit to the end of qualifications and never says what causes the steps in between.',
  },
  {
    argument: 'My favourite actor says this bank is safe, so I\u2019ve moved my savings there.',
    answer: 'Appeal to authority',
    others: ['False cause', 'Sunk cost', 'Circular reasoning'],
    why: 'Being a good actor is not evidence about banking.',
  },
  {
    argument: 'Nine million people have bought this course. It must work.',
    answer: 'Appeal to popularity',
    others: ['Appeal to authority', 'Sunk cost', 'Appeal to tradition'],
    why: 'Nine million sales show that it sells. They don\u2019t show that anybody learned anything.',
  },
  {
    argument: 'Everyone in my year thinks the exam was unfair, so it was.',
    answer: 'Appeal to popularity',
    others: ['Appeal to authority', 'Slippery slope', 'False cause'],
    why: 'A shared opinion is still an opinion. What was unfair about it?',
  },
  {
    argument: 'I\u2019ve met two people from that town and both were rude. What an unfriendly place.',
    answer: 'Hasty generalisation',
    others: ['False cause', 'Appeal to tradition', 'No true Scotsman'],
    why: 'Two people can\u2019t stand for a whole town.',
  },
  {
    argument: 'The mayor took office in May and crime fell in June. Clearly the mayor fixed it.',
    answer: 'False cause',
    others: ['Appeal to authority', 'Circular reasoning', 'Appeal to popularity'],
    why: 'June came after May, and that is all this shows. Crime may have been falling already.',
  },
  {
    argument: 'Sales went up after we painted the office green. Let\u2019s paint the other offices too.',
    answer: 'False cause',
    others: ['Appeal to tradition', 'Sunk cost', 'Circular reasoning'],
    why: 'Something else may have lifted sales. The timing alone doesn\u2019t credit the paint.',
  },
  {
    argument: 'This newspaper is reliable. It says so on its own front page.',
    answer: 'Circular reasoning',
    others: ['Appeal to tradition', 'Appeal to popularity', 'Appeal to nature'],
    why: 'You would have to trust the paper already for its own claim to count as evidence.',
  },
  {
    argument: 'You say my company pollutes the river? Your company flies its managers first class.',
    answer: 'Whataboutism',
    others: ['Straw man', 'Moving the goalposts', 'False dilemma'],
    why: 'Both could be wrong. Pointing at the flights says nothing about the river.',
  },
  {
    argument: 'This remedy is made only from plants, so it can\u2019t do you any harm.',
    answer: 'Appeal to nature',
    others: ['Appeal to popularity', 'Circular reasoning', 'Hasty generalisation'],
    why: 'Plenty of plants are poisonous. \u201cNatural\u201d says where it came from, not what it does.',
  },
  {
    argument: 'We\u2019ve always held the meeting on a Monday morning, so that\u2019s the right time for it.',
    answer: 'Appeal to tradition',
    others: ['Sunk cost', 'Appeal to popularity', 'False cause'],
    why: 'It tells you what has been done, not whether it is still the best choice.',
  },
  {
    argument: 'You found a study that proves it? Fine, but I want two. You have two? Then I want ten.',
    answer: 'Moving the goalposts',
    others: ['Appeal to ignorance', 'Straw man', 'Slippery slope'],
    why: 'Each time the standard is met, it moves. No amount of evidence could ever be enough.',
  },
  {
    argument: '\u201cNo real fan leaves before the final whistle.\u201d \u201cMy dad did.\u201d \u201cThen he isn\u2019t a real fan.\u201d',
    answer: 'No true Scotsman',
    others: ['Hasty generalisation', 'Appeal to tradition', 'False dilemma'],
    why: 'The definition changed to push out the example that proved it wrong.',
  },
  {
    argument: 'Nobody has proved that the house isn\u2019t haunted, so there must be a ghost.',
    answer: 'Appeal to ignorance',
    others: ['False cause', 'Appeal to tradition', 'Appeal to popularity'],
    why: 'No proof against a ghost is not proof of one. Whoever makes the claim has to support it.',
  },
  {
    argument: 'We can\u2019t stop building the tunnel now. Think of all the money we\u2019ve already spent.',
    answer: 'Sunk cost',
    others: ['Appeal to tradition', 'Slippery slope', 'Appeal to ignorance'],
    why: 'That money is gone either way. The question is whether finishing is worth what it will still cost.',
  },
  {
    argument: 'I hate this gym, but I paid for the whole year, so I have to keep going.',
    answer: 'Sunk cost',
    others: ['False dilemma', 'Appeal to tradition', 'Circular reasoning'],
    why: 'The fee is spent whether you go or not. What matters is whether today\u2019s visit is worth it.',
  },
  {
    argument: 'Two engineers inspected the bridge last week and found a crack. We should close it until it\u2019s repaired.',
    answer: NO_FALLACY,
    others: ['Appeal to authority', 'Slippery slope', 'False dilemma'],
    why: 'The experts are speaking about their own field, and they give a reason: the crack. That is evidence.',
  },
  {
    argument: 'You said the plan costs nothing. The council\u2019s report puts it at two million, so that claim is wrong.',
    answer: NO_FALLACY,
    others: ['Ad hominem', 'Straw man', 'Whataboutism'],
    why: 'It quotes the claim fairly and answers it with evidence. That is exactly how to rebut something.',
  },
  {
    argument: 'The road carries 40 cars a day, so I doubt a second lane is worth it. If there are newer figures, I\u2019d like to see them.',
    answer: NO_FALLACY,
    others: ['Moving the goalposts', 'Appeal to popularity', 'Appeal to ignorance'],
    why: 'It gives a figure, draws a modest conclusion, and says what would change it.',
  },
  {
    argument: 'In three large trials, patients on the drug recovered faster than patients on a dummy pill. It probably helps.',
    answer: NO_FALLACY,
    others: ['Hasty generalisation', 'False cause', 'Appeal to popularity'],
    why: 'Large trials with a comparison group are how you rule out luck, and \u201cprobably\u201d is as far as it goes.',
  },
];
