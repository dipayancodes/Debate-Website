/* How long Vercel may reuse a page it has already built.
   Five minutes keeps the site quick and still shows a new post soon after it
   appears. When a feed could not be read the page is only kept for a moment,
   so it recovers by itself. */
export function shareFor(headers: Headers, healthy: boolean) {
  headers.set(
    'Cache-Control',
    healthy
      ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=60, stale-if-error=3600'
      : 'public, max-age=0, s-maxage=30',
  );
}
