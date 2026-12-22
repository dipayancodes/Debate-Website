// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // The canonical address. www is the real site; the bare domain only redirects here.
  site: 'https://www.debatetoday.org',
  vite: {
    plugins: [tailwindcss()],
  },
});
