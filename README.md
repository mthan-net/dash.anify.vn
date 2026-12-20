# @anify/dash (`dash.anify.vn`)

Anify User Dashboard — built with Astro (`output: 'server'`, Node & Cloudflare Workers).

Designed to run in **two modes from a single codebase**:
1. **Standalone app** at `/` (e.g. `https://dash.anify.vn`), talking directly to `ANIFY_API_URL`.
2. **Embedded Astro Integration** mounted under any `basePath` (e.g. `/dash` inside `anify.vn`).

## Standalone Development & Build

```bash
npm install
cp .env.example .env
npm run dev

# Build for Node
npm run build:node

# Build for Cloudflare Workers
npm run build:cloudflare
```

## Embedding in Another Astro App (e.g. `anify.vn`)

Install `@anify/dash` (local `file:../dash.anify.vn` or Git URL `github:mthan-net/dash.anify.vn#main`):

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import { anifyDash } from '@anify/dash';

export default defineConfig({
  output: 'server',
  integrations: [
    anifyDash({
      basePath: '/dash',
      homeUrl: '/',
      registerMiddleware: false, // chain manually via @anify/dash/middleware if host has custom middleware
    }),
  ],
});
```
