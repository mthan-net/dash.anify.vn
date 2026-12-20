import type { APIRoute } from 'astro';
import { anifyPublicFetch, isAnifyApiEnabled, mapApiUserToPublic } from '../../lib/api';
import {
  clearUserSessionCookie,
  createUserSessionToken,
  DEFAULT_USER_SETTINGS,
  isPrivilegedRole,
  setUserSessionCookie,
} from '../../lib/auth';
import type { ApiUserRow } from '../../lib/types';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const POST: APIRoute = async ({ request, cookies, locals, url }) => {
  const body = (await request.json().catch(() => ({}))) as {
    action?: 'login' | 'register' | 'logout';
    identifier?: string;
    username?: string;
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
  };

  const action = body.action || 'login';
  if (action === 'logout') {
    clearUserSessionCookie(cookies);
    return json({ ok: true });
  }

  const host = locals.dashHost;
  const userSettings = host?.loadUserSettings
    ? await host.loadUserSettings()
    : DEFAULT_USER_SETTINGS;
  const secure = url.protocol === 'https:';

  if (action === 'register') {
    if (!userSettings.allowRegistration) {
      return json({ error: 'Hệ thống đang tắt đăng ký tài khoản mới.' }, 403);
    }
    const username = String(body.username || '').trim();
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');

    if (!username || !password) {
      return json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' }, 400);
    }
    if (password.length < userSettings.minPasswordLength) {
      return json(
        { error: `Mật khẩu phải có ít nhất ${userSettings.minPasswordLength} ký tự.` },
        400,
      );
    }

    if (isAnifyApiEnabled()) {
      const apiRes = await anifyPublicFetch<{ user?: ApiUserRow; apiToken?: string }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({ username, fullName, email, phone, password }),
        },
      );
      if (!apiRes.ok || !apiRes.data.user) {
        return json({ error: apiRes.data.error || 'Không thể tạo tài khoản.' }, apiRes.status || 400);
      }
      const created = mapApiUserToPublic(apiRes.data.user);
      if (created.status !== 'active' || userSettings.requireApproval) {
        return json({ ok: true, user: created, pendingApproval: true });
      }
      const ttl = userSettings.sessionTtlDays * 24 * 60 * 60;
      const token = createUserSessionToken(created.id, created.username, ttl, apiRes.data.apiToken);
      setUserSessionCookie(cookies, token, secure, ttl);
      return json({ ok: true, user: created });
    }

    if (host?.localRegister) {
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
        return json({ error: localRes.error || 'Không thể tạo tài khoản.' }, 400);
      }
      if (localRes.pendingApproval) {
        return json({ ok: true, user: localRes.user, pendingApproval: true });
      }
      const ttl = userSettings.sessionTtlDays * 24 * 60 * 60;
      const token = createUserSessionToken(localRes.user.id, localRes.user.username, ttl);
      setUserSessionCookie(cookies, token, secure, ttl);
      return json({ ok: true, user: localRes.user });
    }

    return json({ error: 'ANIFY_API_URL chưa được cấu hình.' }, 503);
  }

  // login
  const identifier = String(body.identifier || '').trim();
  const password = String(body.password || '');
  if (!identifier || !password) {
    return json({ error: 'Vui lòng nhập thông tin đăng nhập và mật khẩu.' }, 400);
  }

  if (isAnifyApiEnabled()) {
    const apiRes = await anifyPublicFetch<{ user?: ApiUserRow; apiToken?: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login: identifier, password }),
    });
    if (!apiRes.ok || !apiRes.data.user || !apiRes.data.apiToken) {
      return json({ error: apiRes.data.error || 'Thông tin đăng nhập không chính xác.' }, 401);
    }
    const user = mapApiUserToPublic(apiRes.data.user);
    const privileged = isPrivilegedRole(user.roleId);
    const ttl = privileged ? undefined : userSettings.sessionTtlDays * 24 * 60 * 60;
    const token = createUserSessionToken(user.id, user.username, ttl, apiRes.data.apiToken);
    setUserSessionCookie(cookies, token, secure, ttl);
    return json({ ok: true, user });
  }

  if (host?.localLogin) {
    const localRes = await host.localLogin(identifier, password, userSettings.loginMethods);
    if (localRes.error || !localRes.user) {
      return json({ error: localRes.error || 'Thông tin đăng nhập không chính xác.' }, 401);
    }
    const privileged = isPrivilegedRole(localRes.user.roleId);
    const ttl = privileged ? undefined : userSettings.sessionTtlDays * 24 * 60 * 60;
    const token = createUserSessionToken(localRes.user.id, localRes.user.username, ttl);
    setUserSessionCookie(cookies, token, secure, ttl);
    return json({ ok: true, user: localRes.user });
  }

  return json({ error: 'ANIFY_API_URL chưa được cấu hình.' }, 503);
};
