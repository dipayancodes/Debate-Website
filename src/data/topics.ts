import data from './topics.json';

export type Topic = {
  date: string;
  slug: string;
  subject: string;
  motion: string;
  background: string;
  forCase: string[];
  againstCase: string[];
  terms?: { term: string; meaning: string }[];
};

/* Newest first. The first entry is the topic of the day; the rest are the archive.
   The site is static, so "today" is fixed when the site is built — a daily build
   is what keeps it current. */
export const topics: Topic[] = [...(data.topics as Topic[])].sort((a, b) =>
  b.date.localeCompare(a.date),
);

export const todaysTopic: Topic | undefined = topics[0];
export const archive: Topic[] = topics.slice(1);

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
