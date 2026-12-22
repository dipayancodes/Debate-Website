# Deploying

The site is static. `npm run build` writes plain HTML, CSS and images to `dist/`;
there is no server or runtime to host.

**Canonical address: `https://www.debatetoday.org`.** It is the only address that serves
the site. Everything else redirects to it.

## Vercel

### 1. Import the repository

vercel.com → Add New → Project → Import `dipayancodes/Debate-Website`.

Vercel detects Astro and fills these in. Check them rather than typing them:

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` |
| Production branch | `main` |

Deploy. The first build takes a minute or two and gives you a `.vercel.app` address to
check the site on.

### 2. Set the Node version

Settings → General → Node.js Version → **22.x**. Astro 7 needs 22.23.4 or newer.
Vercel does not read `.nvmrc` for this; the project setting is what counts.

### 3. Point the domain at Vercel

The simplest route is to let Vercel run DNS for the domain.

At your registrar, set the nameservers to:

```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

Then in Vercel: Settings → Domains → add **`www.debatetoday.org`**, and add
**`debatetoday.org`** with the option **Redirect to www.debatetoday.org (307/308)**.
Vercel creates every DNS record itself.

If you would rather keep DNS at your registrar, add these records there instead:

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | `216.198.79.1` |
| CNAME | `www` | the `*.vercel-dns-###.com` value Vercel shows for this project |

Take both values from Settings → Domains in the Vercel dashboard rather than copying them
from here — the CNAME target is unique per project, and the apex IP has changed before.

### 4. Re-add the email protection records

These three records stop anyone sending email that claims to be from this domain. If DNS
moved to a new provider, recreate them there — they do not travel with the domain.

| Type | Name | Value |
| --- | --- | --- |
| MX | `@` | `.` (priority 0) — a null MX: this domain receives no mail |
| TXT | `@` | `v=spf1 -all` — nothing may send as this domain |
| TXT | `_dmarc` | `v=DMARC1; p=reject` — reject anything that tries |

### 5. The `.vercel.app` address

Every Vercel project keeps a public `<project>.vercel.app` address serving the same site.
On the Hobby plan there is no way to switch it off, and a `vercel.json` redirect is the
wrong tool for it: Vercel does not apply such a rule to `/`, so the page itself loads
while every stylesheet and image gets redirected away, leaving an unstyled page.

Leave it alone. The canonical tag on every page points at `www.debatetoday.org`, so search
engines index that address and not the `.vercel.app` one. To block it outright you need
Deployment Protection, which is a paid feature.

## After it is live

Pushes to `main` redeploy automatically.

Check: `https://debatetoday.org` and the `.vercel.app` address both end up on
`https://www.debatetoday.org`, with the path preserved.
