import type { AstroIntegration } from 'astro';
import { fileURLToPath } from 'node:url';
import {
  dashPath,
  normalizeBasePath,
  type DashIntegrationOptions,
  type ResolvedDashConfig,
} from '../lib/config';

const VIRTUAL_CONFIG_ID = 'virtual:anify-dash/config';
const RESOLVED_VIRTUAL_CONFIG_ID = `\0${VIRTUAL_CONFIG_ID}`;

function resolveEntry(relPath: string): string {
  return fileURLToPath(new URL(relPath, import.meta.url));
}

export function dashIntegration(options: DashIntegrationOptions = {}): AstroIntegration {
  const base = normalizeBasePath(options.basePath);
  const resolvedConfig: ResolvedDashConfig = {
    basePath: base,
    apiBasePath: (options.apiBasePath || '').trim().replace(/\/+$/, ''),
    brandName: (options.brandName || 'Dashboard').trim() || 'Dashboard',
    logoUrl: (options.logoUrl || '').trim(),
    homeUrl: (options.homeUrl || '/').trim() || '/',
  };
  const injectDefaultApiRoutes = options.injectDefaultApiRoutes ?? true;

  return {
    name: '@anify/dash',
    hooks: {
      'astro:config:setup': ({ injectRoute, updateConfig }) => {
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'dash-virtual-config',
                resolveId(id) {
                  if (id === VIRTUAL_CONFIG_ID) return RESOLVED_VIRTUAL_CONFIG_ID;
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

        // Single React SPA shell mounted under basePath and basePath/[...slug]
        injectRoute({
          pattern: dashPath(base, '/'),
          entrypoint: resolveEntry('./DashShell.astro'),
        });
        injectRoute({
          pattern: dashPath(base, '/[...slug]'),
          entrypoint: resolveEntry('./DashShell.astro'),
        });

        if (injectDefaultApiRoutes) {
          injectRoute({
            pattern: dashPath(base, '/_api/bootstrap'),
            entrypoint: resolveEntry('./api/bootstrap.ts'),
          });
          injectRoute({
            pattern: dashPath(base, '/_api/auth'),
            entrypoint: resolveEntry('./api/auth.ts'),
          });
          injectRoute({
            pattern: dashPath(base, '/_api/profile'),
            entrypoint: resolveEntry('../routes/api/profile.ts'),
          });
          injectRoute({
            pattern: dashPath(base, '/_api/domains'),
            entrypoint: resolveEntry('../routes/api/domains.ts'),
          });
          injectRoute({
            pattern: dashPath(base, '/_api/modules'),
            entrypoint: resolveEntry('../routes/api/modules.ts'),
          });
          injectRoute({
            pattern: dashPath(base, '/_api/export'),
            entrypoint: resolveEntry('../routes/api/export.ts'),
          });
          injectRoute({
            pattern: dashPath(base, '/_api/upload'),
            entrypoint: resolveEntry('../routes/api/upload.ts'),
          });
        }
      },
    },
  };
}

/** @deprecated Use dashIntegration */
export const anifyDash = dashIntegration;

export default dashIntegration;
