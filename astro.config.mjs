// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import cloudflare from '@astrojs/cloudflare';
import { anifyDash } from './src/integration.ts';

const explicitTarget = (process.env.DEPLOY_TARGET || '').trim().toLowerCase();
const isCloudflareEnv = Boolean(
  process.env.WORKERS_CI ||
    process.env.CF_PAGES ||
    process.env.CLOUDFLARE_VITE_FORCE_BUILD_OUTPUT ||
    process.env.CF_BUILD,
);
const deployTarget = explicitTarget || (isCloudflareEnv ? 'cloudflare' : 'node');
const basePath = (process.env.DASH_BASE_PATH || '').trim();
const homeUrl = (process.env.DASH_HOME_URL || 'https://anify.vn').trim();

const adapter =
  deployTarget === 'cloudflare'
    ? cloudflare({
        imageService: 'passthrough',
      })
    : node({
        mode: 'standalone',
      });

export default defineConfig({
  output: 'server',
  adapter,
  integrations: [
    anifyDash({
      basePath,
      homeUrl,
      registerMiddleware: true,
    }),
  ],
  vite: {
    server: {
      watch: {
        ignored: ['**/dist/**'],
      },
    },
  },
});
