import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import netlify from '@astrojs/netlify';
import { loadEnv } from 'vite';
import shrinkPhotos from './shrink-photos.mjs';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const isDev = process.argv.includes('dev');
const onlineAdmin = Boolean(env.PUBLIC_KEYSTATIC_GITHUB_REPO);

// The admin (/keystatic) runs on your computer with `npm run dev`.
// It is only published to the live site once GitHub mode is configured,
// so a live deployment can never expose an unprotected editor.
export default defineConfig({
  devToolbar: { enabled: false },
  integrations: [react(), shrinkPhotos(), ...(isDev || onlineAdmin ? [keystatic()] : [])],
  adapter: !isDev && onlineAdmin ? netlify() : undefined,
});
