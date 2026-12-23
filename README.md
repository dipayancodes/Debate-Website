# Debate — website

Static marketing site for the Debate community, built with Astro and Tailwind CSS.

## Requirements

- Node.js 22.23.4 or later (even-numbered releases only)

## Running it

```bash
npm install
npm run dev      # local dev server, http://localhost:4321
npm run build    # static output in dist/
npm run preview  # serve the built site locally
```

## Where things live

| Path | What it holds |
| --- | --- |
| `src/pages/` | One file per page. Each page is a route. |
| `src/layouts/Base.astro` | Shared document shell: head tags, fonts, nav, footer. |
| `src/components/` | Nav, footer, link and chart components. |
| `src/data/site.ts` | All page content that is reused: formats, subjects, standards, steps, and the Discord invite URL. |
| `src/data/topics.json` | The motions behind Topic of the day. See below. |
| `src/styles/global.css` | Tailwind import, base element styles, scroll-reveal utility. |
| `src/styles/design-tokens.css` | The design tokens as a Tailwind v4 `@theme`. Generated from `DESIGN.md`. |
| `src/styles/brand.css` | The Debate brand layer: crest navy and ivory, applied over the tokens above. |
| `src/components/Logo.astro` | The crest. Use this rather than an `img` tag of your own. |
| `public/crest.png` | The logo, 534x600, transparent background. Scale down only. |
| `DESIGN.md` | The design system this site follows. Read it before changing any UI. |
| `public/` | Files served as-is, such as the favicon. |

## Design system

The visual language comes from `DESIGN.md` at the repository root, exported into
`src/styles/design-tokens.css` as Tailwind v4 theme tokens.

Use the token utilities — `bg-canvas-parchment`, `text-display-lg`, `text-body`,
`rounded-lg`, `rounded-pill`, `py-section`, `gap-lg` — rather than raw hex, px or font
values, so the whole site stays on one system. `CLAUDE.md` carries the same rule for
agents working in this repository.

Colour comes from the community crest: navy `#001948` and ivory `#fef9e3`, both sampled
from the logo file. `src/styles/brand.css` re-points the accent and surface tokens at those
values and leaves the rest of the system alone — see "Brand layer for this project" at the
end of `DESIGN.md`.

SF Pro is not licensed off Apple platforms, so the font stacks fall back to Inter;
that substitution is documented at the end of `DESIGN.md` too.

## The Discord invite

The invite URL lives in one place, `discord.inviteUrl` in `src/data/site.ts`. Change it
there and every invitation across the site follows: the navigation button, the panel at the
foot of each page, and the footer link.

## Topic of the day

`/topic` shows the newest motion; every motion also gets its own permanent page at
`/topic/<slug>` so it can be found in search, and older ones are listed on `/topic`.

The content comes from `src/data/topics.json`. The entry with the newest `date` is the
topic of the day. Each entry is:

```jsonc
{
  "date": "2026-12-23",                 // ISO date; newest wins
  "slug": "age-verification",           // URL segment, unique, lowercase and hyphens
  "subject": "Technology",              // shown as a chip
  "motion": "This house would …",       // the motion itself
  "background": "…",                    // one paragraph of neutral context
  "forCase": ["…", "…"],                // strongest points for
  "againstCase": ["…", "…"],            // strongest points against
  "terms": [{ "term": "…", "meaning": "…" }]   // optional
}
```

The motions currently in the file are examples, written to show the shape. Replace them
with the real feed.

**Keeping it current.** The site is static, so the page changes when the site is rebuilt,
not when the clock passes midnight. Two ways to wire that up:

1. Whatever posts the daily motion also commits the new entry to `src/data/topics.json`
   in this repository. The commit triggers a Vercel build, and the page updates a minute
   later. No server needed, and the archive is version-controlled.
2. Or schedule a daily Vercel deploy hook and have the file written ahead of time.

Either way nothing private belongs in this file — it holds motions and argument summaries
only, which is what the page publishes.

## Deploying

Hosted on Vercel from `main`. The canonical address is
`https://www.debatetoday.org`; the bare domain redirects to it. Full setup, including the
domain setup and the Node version, is in `DEPLOY.md`.

`npm run build` produces a plain static `dist/` folder — it can be hosted anywhere that
serves static files.
