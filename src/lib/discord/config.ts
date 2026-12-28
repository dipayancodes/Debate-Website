/* Which server and channels the site reads.
   None of these are secrets, and none of them reach the browser: the only
   secret is the bot token, which lives in Vercel and never in this repository. */

export const GUILD_ID = '1576130292861894809';

export const CHANNELS = {
  topicOfTheDay: '1576232962486308988',
  news: '1579568327662108732',
} as const;
