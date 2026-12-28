import type { IconName } from '../components/Icon.astro';
import { motionCount } from './motions';

/* The playground, listed on the home page and on /playground. */
export const tools: { href: string; icon: IconName; name: string; body: string; action: string }[] = [
  {
    href: '/playground/motions',
    icon: 'dice',
    name: 'Debate topics',
    body: `${motionCount} motions across fifteen subjects. Draw one at random, get given a side, and start talking.`,
    action: 'Draw a motion',
  },
  {
    href: '/playground/fallacies',
    icon: 'search',
    name: 'Spot the fallacy',
    body: 'Ten short arguments. Say what is wrong with each one, and watch out for the ones that are fine.',
    action: 'Start the quiz',
  },
  {
    href: '/playground/rebuttal',
    icon: 'reply',
    name: 'Rebuttal drill',
    body: 'Read a claim and answer it before the clock runs out, in four short moves.',
    action: 'Answer a claim',
  },
  {
    href: '/timer',
    icon: 'clock',
    name: 'Debate timer',
    body: 'Nine formats, speech by speech. It keeps counting when a speaker runs over.',
    action: 'Open the timer',
  },
];
