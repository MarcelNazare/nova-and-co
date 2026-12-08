import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { loadEnv } from 'vite';

import shrinkPhotos from './shrink-photos.mjs';

// Load environment variables
const env = loadEnv(
  process.env.NODE_ENV ?? 'production',
  process.cwd(),
  ''
);

// Detect development environment
const isDev = process.argv.includes('dev');

// Check whether GitHub storage is configured
const githubRepo = env.PUBLIC_KEYSTATIC_GITHUB_REPO;
const onlineAdmin = Boolean(githubRepo);

// Production site URL (fallback to your domain if SITE_URL isn't set in .env)
const siteUrl = env.SITE_URL || 'https://nova-and-co-phi.vercel.app/';

// Astro configuration
export default defineConfig({
  site: siteUrl,

  devToolbar: {
    enabled: false,
  },

  // Application integrations
  integrations: [
    react(),

    // Image optimization
    shrinkPhotos(),

    // Sitemap generation
    sitemap({
      filter: (page) =>
        !page.includes('/keystatic') && !page.includes('/api'),
    }),

    // Keystatic CMS
    ...(isDev || onlineAdmin
      ? [keystatic()]
      : []),
  ],

  // Vercel deployment adapter
  adapter: !isDev && onlineAdmin
    ? vercel()
    : undefined,
});