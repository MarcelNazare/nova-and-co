
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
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

// Astro configuration
export default defineConfig({
  devToolbar: {
    enabled: false,
  },

  // Application integrations
  integrations: [
    react(),

    // Image optimization
    shrinkPhotos(),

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
