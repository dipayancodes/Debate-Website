# Deploying

The site is static. `npm run build` writes plain HTML, CSS and images to `dist/`;
there is no server or runtime to host.

**Canonical address: `https://www.debatetoday.org`.** It is the only address that
serves the site. Everything else redirects to it.

## Cloudflare Pages

### 1. Put the domain on Cloudflare

At your registrar, change `debatetoday.org`'s nameservers to the two Cloudflare gives
you when you add the site. DNS has to be on Cloudflare for the apex redirect below.

### 2. Create the Pages project

Workers & Pages → Create → Pages → Connect to Git → `dipayancodes/Debate-Website`.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | Astro |
| Build command | `npm run build` |
| Output directory | `dist` |
| Root directory | `/` |

The Node version is pinned in `.nvmrc` (22.23.5), which Cloudflare reads. Astro 7
needs 22.23.4 or newer, so if a build ever fails on an old Node, add an environment
variable `NODE_VERSION` = `22.23.5` as well.

### 3. Attach the domain

Custom domains → add **`www.debatetoday.org`** only. Do not add the bare domain here;
it is handled by a redirect instead, so that only one address ever serves the site.

### 4. Redirect the bare domain to www

DNS → add a proxied placeholder record so Cloudflare can answer for the apex:

```
Type AAAA   Name @   Content 100::   Proxy: Proxied (orange cloud)
```

Rules → Redirect Rules → Create:

- If: hostname equals `debatetoday.org`
- Then: dynamic redirect to `concat("https://www.debatetoday.org", http.request.uri.path)`
- Status 301, preserve query string

### 5. Close the `*.pages.dev` address

Every Pages project gets a free `<project>.pages.dev` address that serves the same site.
To keep `www` the only way in, either rename the project to something unguessable, or
add a Redirect Rule sending `*.pages.dev` to `https://www.debatetoday.org`.

Preview deployments for other branches can be turned off under
Settings → Builds & deployments → Preview deployments.

## After it is live

Pushes to `main` redeploy automatically.

Check: `https://debatetoday.org` returns 301 to `https://www.debatetoday.org`, and the
`.pages.dev` address no longer serves the site.
