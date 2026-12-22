# Deploying

The site is static. `npm run build` writes plain HTML, CSS and images to `dist/`;
there is no server or runtime to host.

**Canonical address: `https://www.debatetoday.org`.** It is the only address that
serves the site. Everything else redirects to it.

## Cloudflare Pages

### 1. Put the domain on Cloudflare

At your registrar, change `debatetoday.org`'s nameservers to the two Cloudflare gives
you when you add the site. DNS has to be on Cloudflare for the apex redirect below.

### 2. Create the project

Workers & Pages → Create → Connect to Git → `dipayancodes/Debate-Website`.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Output directory | `dist` |

The site deploys as a **static-assets-only Worker**. `wrangler.jsonc` at the repository
root tells Wrangler what to upload:

```jsonc
{
  "name": "debate-website",
  "compatibility_date": "2026-12-17",
  "assets": { "directory": "./dist" }
}
```

There is no `main` key, because there is no server code — Cloudflare serves `dist/`
directly. Without this file, `wrangler deploy` fails with "Missing entry-point to Worker
script or to assets directory" and tries to add the `@astrojs/cloudflare` adapter, which
this site does not need.

The Node version is pinned in `.nvmrc` (22.23.5), which Cloudflare reads. Astro 7
needs 22.23.4 or newer, so if a build ever fails on an old Node, add an environment
variable `NODE_VERSION` = `22.23.5` as well.

### 3. Attach the domain

The Worker → Settings → **Domains & Routes** → Add → Custom domain →
**`www.debatetoday.org`** only. Do not add the bare domain here; it is handled by a
redirect instead, so that only one address ever serves the site.

### 4. Redirect the bare domain to www

DNS → add a proxied placeholder record so Cloudflare can answer for the apex:

```
Type AAAA   Name @   Content 100::   Proxy: Proxied (orange cloud)
```

Rules → Redirect Rules → Create:

- If: hostname equals `debatetoday.org`
- Then: dynamic redirect to `concat("https://www.debatetoday.org", http.request.uri.path)`
- Status 301, preserve query string

### 5. Close the `workers.dev` address

Every Worker gets a free `<name>.<subdomain>.workers.dev` address that serves the same
site. To keep `www` the only way in, turn it off: the Worker → Settings →
Domains & Routes → the `workers.dev` entry → disable.

Preview URLs for other branches can be turned off in the same section.

## After it is live

Pushes to `main` redeploy automatically.

Check: `https://debatetoday.org` returns 301 to `https://www.debatetoday.org`, and the
`workers.dev` address no longer serves the site.
