import type { AstroGlobal } from 'astro';
import { anifyPublicFetch, isAnifyApiEnabled, mapApiUserToPublic } from './api';
import {
  createUserSessionToken,
  DEFAULT_USER_SETTINGS,
  isPrivilegedRole,
  setUserSessionCookie,
} from './auth';
import { dashPath } from './config';
import { t } from './i18n';
import type { ApiUserRow, DashUserSettings } from './types';

export type AuthMode = 'login' | 'register';

export interface AuthRequestState {
  mode: AuthMode;
  error: string;
  notice: string;
  identifier: string;
  safeNext: string;
  userSettings: DashUserSettings;
  redirect?: string;
}

export async function handleDashAuthRequest(
  Astro: AstroGlobal,
  initialMode: AuthMode,
  basePath: string,
): Promise<AuthRequestState> {
  const host = Astro.locals.dashHost;
  const userSettings: DashUserSettings = host?.loadUserSettings
    ? await host.loadUserSettings()
    : { ...DEFAULT_USER_SETTINGS, loginRedirectPath: dashPath(basePath, '/') };

  const defaultRedirect = dashPath(basePath, '/');
  const configuredRedirect = userSettings.loginRedirectPath || defaultRedirect;

  let mode: AuthMode =
    userSettings.allowRegistration &&
    (initialMode === 'register' || Astro.url.searchParams.get('tab') === 'register')
      ? 'register'
      : 'login';

  let error = '';
  let notice = '';
  let identifier = '';

  const rawNext = Astro.url.searchParams.get('next');
  const safeNext =
    rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '';

  if (Astro.request.method === 'POST') {
    const formData = await Astro.request.formData();
    const action = String(formData.get('action') || initialMode);

    if (action === 'register') {
      if (!userSettings.allowRegistration) {
        mode = 'login';
        error = t('auth.errRegistrationDisabled');
      } else {
        mode = 'register';
        const username = String(formData.get('username') || '').trim();
        const fullName = String(formData.get('fullName') || '').trim();
        const email = String(formData.get('email') || '').trim();
        const phone = String(formData.get('phone') || '').trim();
        const password = String(formData.get('password') || '');

        if (!username || !password) {
          error = t('auth.errMissingUsernamePassword');
        } else if (password.length < userSettings.minPasswordLength) {
          error = t('auth.errMinPassword', { min: userSettings.minPasswordLength });
        } else {
          try {
            if (isAnifyApiEnabled()) {
              const apiRes = await anifyPublicFetch<{ user?: ApiUserRow; apiToken?: string }>(
                '/auth/register',
                {
                  method: 'POST',
                  body: JSON.stringify({ username, fullName, email, phone, password }),
                },
              );
              if (!apiRes.ok || !apiRes.data.user) {
                error = apiRes.data.error || t('auth.errCreateFailed');
              } else {
                const created = mapApiUserToPublic(apiRes.data.user);
                if (created.status !== 'active' || userSettings.requireApproval) {
                  mode = 'login';
                  notice = t('auth.noticePendingApproval');
                } else {
                  const ttlSeconds = userSettings.sessionTtlDays * 24 * 60 * 60;
                  const token = createUserSessionToken(
                    created.id,
                    created.username,
                    ttlSeconds,
                    apiRes.data.apiToken,
                  );
                  setUserSessionCookie(
                    Astro.cookies,
                    token,
                    Astro.url.protocol === 'https:',
                    ttlSeconds,
                  );
                  return {
                    mode,
                    error,
                    notice,
                    identifier,
                    safeNext,
                    userSettings,
                    redirect: safeNext || configuredRedirect,
                  };
                }
              }
            } else if (host?.localRegister) {
              const localRes = await host.localRegister({
                username,
                fullName,
                email,
                phone,
                password,
                roleId: userSettings.defaultRoleId,
                requireApproval: userSettings.requireApproval,
              });
              if (localRes.error || !localRes.user) {
                error = localRes.error || t('auth.errCreateFailed');
              } else if (localRes.pendingApproval) {
                mode = 'login';
                notice = t('auth.noticePendingApproval');
              } else {
                const ttlSeconds = userSettings.sessionTtlDays * 24 * 60 * 60;
                const token = createUserSessionToken(
                  localRes.user.id,
                  localRes.user.username,
                  ttlSeconds,
                );
                setUserSessionCookie(
                  Astro.cookies,
                  token,
                  Astro.url.protocol === 'https:',
                  ttlSeconds,
                );
                return {
                  mode,
                  error,
                  notice,
                  identifier,
                  safeNext,
                  userSettings,
                  redirect: safeNext || configuredRedirect,
                };
              }
            } else {
              error = 'ANIFY_API_URL chưa được cấu hình.';
            }
          } catch (err) {
            error = err instanceof Error ? err.message : t('auth.errCreateFailed');
          }
        }
      }
    } else {
      mode = 'login';
      identifier = String(formData.get('identifier') || '').trim();
      const password = String(formData.get('password') || '');

      if (!identifier || !password) {
        error = t('auth.errMissingCredentials');
      } else if (isAnifyApiEnabled()) {
        try {
          const apiRes = await anifyPublicFetch<{ user?: ApiUserRow; apiToken?: string }>(
            '/auth/login',
            {
              method: 'POST',
              body: JSON.stringify({ login: identifier, password }),
            },
          );
          if (!apiRes.ok || !apiRes.data.user || !apiRes.data.apiToken) {
            error = apiRes.data.error || t('auth.errInvalidCredentials');
          } else {
            const user = mapApiUserToPublic(apiRes.data.user);
            const privileged = isPrivilegedRole(user.roleId);
            const ttlSeconds = privileged ? undefined : userSettings.sessionTtlDays * 24 * 60 * 60;
            const token = createUserSessionToken(
              user.id,
              user.username,
              ttlSeconds,
              apiRes.data.apiToken,
            );
            setUserSessionCookie(
              Astro.cookies,
              token,
              Astro.url.protocol === 'https:',
              ttlSeconds,
            );
            return {
              mode,
              error,
              notice,
              identifier,
              safeNext,
              userSettings,
              redirect: safeNext || (privileged ? defaultRedirect : configuredRedirect),
            };
          }
        } catch (err) {
          error = err instanceof Error ? err.message : t('auth.errInvalidCredentials');
        }
      } else if (host?.localLogin) {
        const localRes = await host.localLogin(identifier, password, userSettings.loginMethods);
        if (localRes.error || !localRes.user) {
          error = localRes.error || t('auth.errInvalidCredentials');
        } else {
          const privileged = isPrivilegedRole(localRes.user.roleId);
          const ttlSeconds = privileged ? undefined : userSettings.sessionTtlDays * 24 * 60 * 60;
          const token = createUserSessionToken(
            localRes.user.id,
            localRes.user.username,
            ttlSeconds,
          );
          setUserSessionCookie(
            Astro.cookies,
            token,
            Astro.url.protocol === 'https:',
            ttlSeconds,
          );
          return {
            mode,
            error,
            notice,
            identifier,
            safeNext,
            userSettings,
            redirect: safeNext || (privileged ? defaultRedirect : configuredRedirect),
          };
        }
      } else {
        error = 'ANIFY_API_URL chưa được cấu hình.';
      }
    }
  }

  return { mode, error, notice, identifier, safeNext, userSettings };
}
