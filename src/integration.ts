import type { AstroIntegration } from 'astro';
import { fileURLToPath } from 'node:url';
import {
  dashPath,
  normalizeBasePath,
  type AnifyDashOptions,
  type ResolvedDashConfig,
} from './lib/config';

const VIRTUAL_CONFIG_ID = 'virtual:anify-dash/config';
const RESOLVED_VIRTUAL_CONFIG_ID = `\0${VIRTUAL_CONFIG_ID}`;

function resolveEntry(relPath: string): string {
  return fileURLToPath(new URL(relPath, import.meta.url));
}

const DASH_ROUTES: ReadonlyArray<{ pattern: string; entry: string }> = [
  { pattern: '/', entry: './routes/index.astro' },
  { pattern: '/login', entry: './routes/login.astro' },
  { pattern: '/register', entry: './routes/register.astro' },
  { pattern: '/logout', entry: './routes/logout.ts' },
  { pattern: '/profile', entry: './routes/profile.astro' },
  { pattern: '/domains', entry: './routes/domains.astro' },
  { pattern: '/modules', entry: './routes/modules.astro' },
  { pattern: '/orders', entry: './routes/orders.astro' },
  { pattern: '/_api/profile', entry: './routes/api/profile.ts' },
  { pattern: '/_api/domains', entry: './routes/api/domains.ts' },
  { pattern: '/_api/modules', entry: './routes/api/modules.ts' },
  { pattern: '/_api/export', entry: './routes/api/export.ts' },
  { pattern: '/_api/upload', entry: './routes/api/upload.ts' },
];

export function anifyDash(options: AnifyDashOptions = {}): AstroIntegration {
  const resolvedConfig: ResolvedDashConfig = {
    basePath: normalizeBasePath(options.basePath),
    brandName: (options.brandName || 'Anify').trim() || 'Anify',
    homeUrl: (options.homeUrl || '/').trim() || '/',
  };
  const registerMiddleware = options.registerMiddleware ?? true;

  return {
    name: '@anify/dash',
    hooks: {
      'astro:config:setup': ({ injectRoute, addMiddleware, updateConfig }) => {
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'anify-dash-virtual-config',
                resolveId(id) {
                  if (id === VIRTUAL_CONFIG_ID) {
                    return RESOLVED_VIRTUAL_CONFIG_ID;
                  }
                },
                load(id) {
                  if (id === RESOLVED_VIRTUAL_CONFIG_ID) {
                    return `export const dashConfig = ${JSON.stringify(resolvedConfig)};`;
                  }
                },
              },
            ],
          },
        });

        for (const route of DASH_ROUTES) {
          injectRoute({
            pattern: dashPath(resolvedConfig.basePath, route.pattern),
            entrypoint: resolveEntry(route.entry),
          });
        }

        if (registerMiddleware) {
          addMiddleware({
            entrypoint: resolveEntry('./middleware.ts'),
            order: 'pre',
          });
        }
      },
    },
  };
}

export default anifyDash;
