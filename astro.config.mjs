// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * Site URL for canonical links, share images, robots.txt and the sitemap.
 * Order: SITE_URL (set it when the custom domain goes live) → Netlify's
 * own URL (set automatically during Netlify builds) → localhost.
 */
const site = process.env.SITE_URL || process.env.URL || 'http://localhost:4321';

export default defineConfig({
  site,
  // Pages build to /work/index.html etc. and are linked with a trailing slash,
  // matching the sitemap and Netlify's default URL handling.
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Case studies stay out of the sitemap while they're unfinished (they're
      // also noindex). Remove this filter once every case study is written.
      filter: (page) => !/\/work\/[^/]+\/$/.test(new URL(page).pathname),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
