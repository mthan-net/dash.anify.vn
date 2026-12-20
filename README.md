# @anify/dash (`dash.anify.vn`)

Pure **React 19 + TypeScript + CSS** User Dashboard built to run in **3 targets from 1 codebase**:

1. **Standalone Web SPA (`dash.anify.vn`)** — built with Vite to static `dist/` (deployable to Cloudflare Pages / Workers Static Assets).
2. **Embedded in Astro (`anify.vn/dash`)** — mounted via `@anify/dash/astro` (`anifyDash({ basePath: '/dash' })`) using `@astrojs/react`.
3. **Desktop App (`anibots` — React 19 + Vite)** — imported directly as `<DashApp />` from `@anify/dash/react` with `routing="memory"` and `embedded={true}` (zero `.astro`, zero `node:*` imports).

## Standalone Dev & Build

```bash
npm install
cp .env.example .env
npm run dev
npm run typecheck
npm run build
```

## Desktop App Usage (`anibots`)

```tsx
import { DashApp, createAnifyApiAdapter } from '@anify/dash/react';
import '@anify/dash/styles.css';

const adapter = createAnifyApiAdapter({
  apiUrl: 'https://api.anify.vn',
  getToken: () => desktopToken,
  setToken: (t) => saveDesktopToken(t),
});

<DashApp adapter={adapter} routing="memory" embedded />;
```

## Embedded Astro Usage (`anify.vn`)

```js
import react from '@astrojs/react';
import { anifyDash } from '@anify/dash/astro';

export default defineConfig({
  output: 'server',
  integrations: [
    react(),
    anifyDash({ basePath: '/dash', homeUrl: '/' }),
  ],
  vite: {
    ssr: { noExternal: ['@anify/dash'] },
  },
});
```
