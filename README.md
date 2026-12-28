# Debate website

The public site for the Debate community, at <https://www.debatetoday.org>. Built with
Astro and Tailwind CSS, hosted on Vercel.

## Running it

Needs Node.js 22.18 or later.

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # types
npm test         # the code that reads Discord posts
npm run build
```

Without a Discord token the site runs normally. The topic and news pages show a short
message that sends people to the server.

## What is live and what is not

| Page | Where it comes from |
| --- | --- |
| `/`, `/community` | Built on request. Online count, busy rooms, today's topic and headlines |
| `/topic`, `/topic/YYYY-MM-DD` | The topic of the day channel |
| `/news`, `/news/YYYY-MM-DD` | The news channel |
| `/join` | Asks Discord for an invitation that works now, then sends the visitor there |
| `/sitemap.xml` | The pages above, with recent topics |
| Everything else | Built once, when the site is deployed |

Vercel keeps a finished page for five minutes, so a new post appears within about five
minutes. If Discord can't be reached, visitors get the last good copy, or the short message.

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
| Story | A `##` line, a paragraph, then a line of links |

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
| `src/components/` | Shared pieces. `Benches`, `ServerPanel`, `TopicView` and `NewsView` are the main ones |
| `src/data/site.ts` | Menus, formats, standards, steps |
| `src/data/motions.ts` | The 150 debate topics |
| `src/data/fallacies.ts` | The quiz and the guide |
| `src/data/rebuttals.ts` | Claims for the rebuttal drill |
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
