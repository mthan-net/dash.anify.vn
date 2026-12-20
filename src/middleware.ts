import { defineMiddleware } from 'astro:middleware';
import type { MiddlewareHandler } from 'astro';
import { anifyUserFetch, isAnifyApiEnabled, mapApiUserToPublic } from './lib/api';
import {
  clearUserSessionCookie,
  USER_COOKIE_NAME,
  verifyUserSessionToken,
} from './lib/auth';
import { dashPath, isDashPath, normalizeBasePath, stripBasePath } from './lib/config';
import { getCloudflareWorkersEnv, runWithRuntimeEnv } from './lib/env';
import { isValidLocale, LOCALE_COOKIE, normalizeLocale, runWithLocale } from './lib/i18n';
import { getDashConfig } from './lib/runtime-config';
import type { ApiUserRow, PublicUserRecord } from './lib/types';

export interface DashMiddlewareOptions {
  basePath?: string;
}

const PUBLIC_ASSET_PREFIXES = ['/_astro/', '/favicon', '/logo.png', '/robots.txt'];

function isStaticAsset(pathname: string): boolean {
  return PUBLIC_ASSET_PREFIXES.some((p) => pathname.startsWith(p));
}

/**
 * Reusable middleware factory for both standalone (`basePath: ''`) and embedded (`basePath: '/dash'`) modes.
 */
export function createDashMiddleware(options: DashMiddlewareOptions = {}): MiddlewareHandler {
  return defineMiddleware(async (context, next) => {
    const basePath = normalizeBasePath(options.basePath ?? getDashConfig().basePath);
    const pathname = context.url.pathname.replace(/\/+$/, '') || '/';

    if (isStaticAsset(pathname)) {
      return next();
    }

    if (!isDashPath(pathname, basePath)) {
      return next();
    }

    const queryLang = context.url.searchParams.get('lang');
    const cookieLang = context.cookies.get(LOCALE_COOKIE)?.value;
    let activeLocale = normalizeLocale(cookieLang);
    if (isValidLocale(queryLang)) {
      activeLocale = queryLang;
      context.cookies.set(LOCALE_COOKIE, queryLang, {
        path: '/',
        httpOnly: false,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    const runtimeEnv = await getCloudflareWorkersEnv();

    return runWithRuntimeEnv(runtimeEnv, () =>
      runWithLocale(activeLocale, async () => {
        context.locals.dashBasePath = basePath;

        const subPath = stripBasePath(pathname, basePath);
        const isApi = subPath === '/_api' || subPath.startsWith('/_api/');

        const userToken = context.cookies.get(USER_COOKIE_NAME)?.value;
        const userSession = verifyUserSessionToken(userToken);

        let activeUser: PublicUserRecord | null = null;
        let activeUserApiToken: string | null = null;

        if (userSession) {
          if (isAnifyApiEnabled() && userSession.apiToken) {
            try {
              const meRes = await anifyUserFetch<{ user?: ApiUserRow }>(
                '/auth/me',
                userSession.apiToken,
              );
              if (meRes.ok && meRes.data.user && meRes.data.user.status === 'active') {
                activeUser = mapApiUserToPublic(meRes.data.user);
                activeUserApiToken = userSession.apiToken;
              }
            } catch {
              activeUser = null;
            }
          } else if (!isAnifyApiEnabled() && context.locals.dashHost?.localFindUserById) {
            const localUser = await context.locals.dashHost.localFindUserById(userSession.userId);
            activeUser = localUser && localUser.status === 'active' ? localUser : null;
          }
        }

        if (userSession && !activeUser) {
          clearUserSessionCookie(context.cookies);
        }

        if (subPath === '/login' || subPath === '/register') {
          if (activeUser && context.request.method === 'GET') {
            return context.redirect(dashPath(basePath, '/'));
          }
          return next();
        }

        if (subPath === '/logout') {
          return next();
        }

        if (!activeUser) {
          if (isApi) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
              status: 401,
              headers: { 'Content-Type': 'application/json' },
            });
          }
          const nextTarget = encodeURIComponent(pathname + context.url.search);
          return context.redirect(`${dashPath(basePath, '/login')}?next=${nextTarget}`);
        }

        context.locals.currentUser = activeUser;
        if (activeUserApiToken) {
          context.locals.userApiToken = activeUserApiToken;
        }

        return next();
      }),
    );
  });
}

export const onRequest = createDashMiddleware();
