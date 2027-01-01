# Debate website

The public site for the Debate community, at <https://www.debatetoday.org>. Built with
Astro and Tailwind CSS, hosted on Vercel.

## Running it

Needs Node.js 22.18 or later.

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # types
npm test         # the code that reads Discord posts and picks the news photos
npm run build
```

Without a Discord token the site runs normally. The topic and news pages show a short
message that sends people to the server.

## What is live and what is not

| Page | Where it comes from |
| --- | --- |
| `/`, `/community` | Built on request. Online count, busy rooms, today's topic and headlines |
| `/topic`, `/topic/YYYY-MM-DD` | The topic of the day channel |
| `/news`, `/news/YYYY-MM-DD` | The news channel, one day to a page |
| `/news/YYYY-MM-DD/headline` | One story: its photo, the whole text and what to read next |
| `/news/find-photos` | Finds the photos for the latest news. Vercel opens it once a night, and it shows nothing |
| `/photos/name-width.jpg` | A photo from the site's own collection, fetched once from Wikimedia Commons and kept for a year |
| `/join` | Asks Discord for an invitation that works now, then sends the visitor there |
| `/sitemap.xml` | The pages above, with recent topics |
| Everything else | Built once, when the site is deployed |

Vercel keeps a finished page for five minutes, so a new post appears within about five
minutes. If Discord can't be reached, or is asked too often because many visitors arrive at
once, they get the last good copy of the posts, up to a day old. Only posts are kept that way,
never what Discord says about members.

## How a Discord post becomes a page

```
src/lib/discord/config.ts    which server and channels
src/lib/discord/client.ts    talks to Discord; the only file that touches the token
src/lib/discord/parse.ts     turns posts into plain data; no network, covered by tests
src/lib/discord/index.ts     what the pages call: getTopics, getNews, getCommunity, getInvite
```

- The site only reads. It never posts, and it changes nothing in the server.
- Only automated posts in the expected format are shown, so a member can't publish to the
  site by typing in the channel.
- Posts become plain text and checked links. No markup from Discord reaches a page.
- To take a topic or a story off the site, delete the post in Discord.

The text of a story never says where it came from. Lines that start with `Source:`, every link
and every address are taken out in `parse.ts`, and a test makes sure none gets through. They
are kept apart for one use: finding the photo that belongs to the story, and its credit.

**If the wording of the daily posts changes,** `parse.ts` has to change with it. Put a sample
of the new format in `tests/posts.json` and run `npm test`.

What the reader looks for:

| Part | In the topic post |
| --- | --- |
| The post itself | A bold `TOPIC OF THE DAY`, with the date on the same line |
| Question | The first `##` line |
| Background | Paragraphs before the first bold label |
| Both cases | Bullets under `arguments FOR` and `arguments AGAINST` |
| Terms | `Worth knowing:` and a list with commas |
| Sources | `[Name](link)`, and a date if there is one |
| Category | `Category:` on the small print line |

| Part | In the news posts |
| --- | --- |
| Start of a day | A post that says `N stories across N topics`, with the date |
| Subject | A post starting with `# HEADING`. `(continued)` joins the one before |
| Story | A `##` line, then a paragraph. A line that starts with `Source:` ends it |

## News photos

Each story shows the photo that its news outlet published with the report. Outlets name one
picture per report for link previews, the cards that Discord or a search engine shows when
somebody shares a link, and `src/lib/report-photo.ts` finds its address.

These photos belong to the outlets, and many were bought from agencies that charge for copies.
Three things keep this a link preview and not a copy. Don't remove any of them:

1. The photo loads from the outlet itself. Nothing of it is stored on this site.
2. The outlet is named under the photo on the story's own page, with a link to the report.
3. The outlet has the last word. The site says who it is when it asks, follows `robots.txt` and
   `max-image-preview`, and makes do without when it is turned away.

**When an outlet or a photographer asks for a photo to go,** add the outlet's address to
`leftOut` in `src/data/outlets.ts` and push. Its photos disappear with that deployment. The
same file lists the outlets that are read through their news feed, because they turn programs
away from their pages.

`src/lib/news-photos.ts` asks for all photos of a day at once and remembers the answers together
for a week, in a memory that Vercel keeps for the site. So a page needs one look at that memory,
and no outlet is asked twice. Every night at one o'clock UTC, an hour after the news is posted,
the site does this ahead of time, so the first reader doesn't wait (`crons` in `vercel.json`).

### The site's own collection

About one story in six has no photo it may show. It gets one from `src/data/photos.json`:
about 1,100 photos from Wikimedia Commons, each free to use as long as the photographer is
named. Every one was looked at by hand, and none is a portrait.

`src/lib/photos.ts` reads the headline and the text and picks a photo of the place or the
subject. No photo appears twice on one day, and cheerful ones stay away from stories about
harm. These are file photos, never the event itself, and the caption says so. The photographer
is named there too, and `/news/photo-credits` lists them all with links to the originals and
the licences. Keep both: the licences ask for it.

To add a photo, find the file on Commons, check that the licence is CC0, CC BY, CC BY-SA or
public domain, and add it to a group in `photos.json`:

| In a group | What it holds |
| --- | --- |
| `shows` | The caption. Say what the photo shows, without a full stop |
| `place` | A country from the list at the top of the file, if it could be nowhere else |
| `names` | Words that settle it on their own, such as `Bank of England` or `darts` |
| `words` | Words that fit, such as `cricket`. One with a `$` stands for a shared list |
| `general` | `true` if naming the country is enough |
| `tender` | `true` if it must not appear with a story about harm |
| `never` | Words that rule it out. A green valley has no place in a story about snow |
| `files` | The path after `commons/thumb/` in the picture's address, who made it, the licence |

Words with a capital letter must match exactly. Others match in any case, one or many.

## What must never appear on the site

Members' names or pictures, anything about the bot or its commands, ranks, the owner's
details, links to repositories, and secrets of any kind. Discord's public data includes
members' names, so it is read on the server and only counts and room names are passed on.
Discord's own ready-made box shows those names, which is why the site draws its own panel.

## Where things live

| Path | What it holds |
| --- | --- |
| `src/pages/` | One file for each page |
| `src/layouts/Base.astro` | Head, header, closing invitation, footer |
| `src/components/` | Shared pieces. `Benches`, `ServerPanel`, `TopicView`, `NewsView` and `StoryCard` are the main ones |
| `src/data/site.ts` | Menus, formats, standards, steps |
| `src/data/motions.ts` | The 150 debate topics |
| `src/data/fallacies.ts` | The quiz and the guide |
| `src/data/rebuttals.ts` | Claims for the rebuttal drill |
| `src/data/outlets.ts` | News outlets whose photos are never shown, and those read through a feed |
| `src/lib/news-photos.ts` | The photos for one day of news |
| `src/lib/report-photo.ts` | Finds the photo that came with a news report |
| `src/data/photos.json` | The site's own photos: what they show, who made them, when to use them |
| `src/lib/photos.ts` | Chooses one of those for a story without a photo |
| `src/lib/shared-memory.ts` | What the running copies of the site remember together |
| `src/styles/brand.css` | The site's colours, sizes and spacing |
| `src/styles/theme-dark.css` | The same names with dark values |
| `DESIGN.md` | The design rules. The last part is the one that applies here |
| `DEPLOY.md` | Hosting, domain, and connecting Discord |

## Changing things

- **The invitation.** The server's own invitations expire after a day, so `/join` asks for a
  fresh one each time. If you ever create a permanent one, paste it into `permanentInvite` in
  `src/data/site.ts`.
- **A motion, quiz question or claim.** Add it to the matching file in `src/data/`. Counts on
  the pages update by themselves.
- **Colours, sizes and spacing.** Use the token names from `DESIGN.md`. Never write a raw hex
  or pixel value in a page.
