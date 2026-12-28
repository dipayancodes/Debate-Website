// @ts-check
import { defineConfig, envField, passthroughImageService } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  // The canonical address. www is the real site; the bare domain only redirects here.
  site: 'https://www.debatetoday.org',
  trailingSlash: 'never',

  // Pages are static unless they opt out with `export const prerender = false`.
  // The ones that do read live posts from the community's Discord server.
  adapter: vercel(),

  // The only images are the crest files, served as they are, so the server does
  // not need to carry an image processor.
  image: { service: passthroughImageService() },

  env: {
    schema: {
      // Read on the server only. Astro refuses to build if this is ever
      // imported into code that ships to the browser.
      DISCORD_BOT_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },

  vite: { plugins: [tailwindcss()] },
});
