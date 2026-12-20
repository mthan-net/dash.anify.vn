# Universal Dashboard UI (`@anify/dash`)

Vendor-neutral **React 19 + TypeScript + CSS** User Dashboard that works completely independently of any specific backend.

Import it into **any web or desktop project** and connect it to **your own internal API**:

1. **Any React App (Vite, Next.js, Electron, Tauri, etc.)** — import `<DashApp />` and pass your own `DashAdapter` or `createSameOriginApiAdapter({ apiBasePath: '/api/my-dash' })` or `createRestApiAdapter({ apiUrl })`.
2. **Any Astro App** — mount under `/dash` (or any `basePath`) via `dashIntegration({ basePath: '/dash', apiBasePath: '/api/dash', injectDefaultApiRoutes: false })` to use your host app's internal API routes directly.
3. **Standalone SPA** — `npm run build` outputs a static Vite bundle (`dist/`).

## 1. Using with Your Own Internal API (React)

```tsx
import { DashApp, createSameOriginApiAdapter } from '@anify/dash/react';
import '@anify/dash/styles.css';

// Option A: Same-origin internal API (cookies/session)
const adapter = createSameOriginApiAdapter({ apiBasePath: '/api/dash' });

// Option B: Custom adapter calling any internal SDK / IPC / tRPC / GraphQL
// const adapter: DashAdapter = { getBootstrap, login, register, logout, ... };

export function MyDashboard() {
  return (
    <DashApp
      adapter={adapter}
      routing="history" // or "memory" for desktop/embedded panels
      basePath="/dash"
      embedded={false}
      extraNavItems={[
        { subpath: '/billing', label: 'Billing', icon: 'orders', group: 'Workspace' },
      ]}
      renderCustomPage={({ subPath }) =>
        subPath === '/billing' ? <MyBillingPage /> : null
      }
    />
  );
}
```

## 2. Using with Your Own Internal API (Astro)

```js
import react from '@astrojs/react';
import { dashIntegration } from '@anify/dash/astro';

export default defineConfig({
  output: 'server',
  integrations: [
    react(),
    dashIntegration({
      basePath: '/dash',
      apiBasePath: '/api/dash',        // point to your own Astro API routes
      injectDefaultApiRoutes: false,   // disable built-in API routes
      brandName: 'My App',
      logoUrl: '/my-logo.png',
      homeUrl: '/',
    }),
  ],
  vite: {
    ssr: { noExternal: ['@anify/dash'] },
  },
});
```

## 3. Standalone Development & Build

```bash
npm install
cp .env.example .env
npm run dev
npm run typecheck
npm run build
```
