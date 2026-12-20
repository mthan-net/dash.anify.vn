# Universal Dashboard Client (`@anify/dash`)

Vendor-neutral **Pure React 19** User Dashboard client. Zero server code, zero Astro/Node dependencies.

Wrap it with **anything** (Vite, Astro, Next.js, Electron, CEF desktop app...) and pass **one `apiUrl`** pointing to a backend that implements [`api-contract.json`](./api-contract.json).

## Usage

```tsx
import { DashApp } from '@anify/dash';
import '@anify/dash/styles.css';

export function MyDashboard() {
  return (
    <DashApp
      apiUrl="https://api.example.com/v1"
      basePath="/dash"
      brand={{ storeName: 'My App', logoUrl: '/logo.png' }}
      homeUrl="/"
      navGroups={[
        {
          label: 'Management',
          items: [
            { subpath: '/domains', label: 'Domains', icon: 'routes' },
            { subpath: '/modules', label: 'Modules', icon: 'modules' },
          ],
        },
      ]}
    />
  );
}
```

## API Contract

Every endpoint, request body, and response structure required by `<DashApp />` is documented with exact JSON samples in:

- [`api-contract.json`](./api-contract.json) (also importable via `@anify/dash/api-contract.json`)

Any project using `@anify/dash` simply builds its API according to `api-contract.json` and passes its `apiUrl`.

## Standalone Dev & Build

```bash
npm install
cp .env.example .env
npm run dev
npm run typecheck
npm run build
```
