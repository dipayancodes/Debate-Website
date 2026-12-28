/* Every date on the site is a UTC calendar day, written YYYY-MM-DD, because the
   daily posts go out at midnight UTC. */

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/** "Monday, 28 December 2026" to "2026-12-28". Null when there is no date in it. */
export function parseLongDate(text: string): string | null {
  const match = /(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})/.exec(text);
  if (!match) return null;
  const month = MONTHS.indexOf(match[2].toLowerCase());
  if (month < 0) return null;
  const day = Number(match[1]);
  const date = new Date(Date.UTC(Number(match[3]), month, day));
  // Rejects dates that do not exist, such as 31 February.
  return date.getUTCDate() === day && date.getUTCMonth() === month ? toIsoDay(date) : null;
}

export const toIsoDay = (date: Date): string => date.toISOString().slice(0, 10);

/** True for a real calendar day in the form YYYY-MM-DD. */
export function isIsoDay(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && toIsoDay(date) === value;
}

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' });
  return (iso: string) => formatter.format(new Date(`${iso}T00:00:00Z`)).replace(',', '');
};

/** Monday 28 December 2026 */
export const longDate = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
/** 28 December 2026 */
export const plainDate = format({ day: 'numeric', month: 'long', year: 'numeric' });
/** Mon 28 Dec */
export const shortDate = format({ weekday: 'short', day: 'numeric', month: 'short' });
