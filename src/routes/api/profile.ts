import type { APIRoute } from 'astro';
import { anifyUserFetch, isAnifyApiEnabled, mapApiUserToPublic } from '../../lib/api';
import { DEFAULT_USER_SETTINGS, isPrivilegedRole } from '../../lib/auth';
import type { ApiUserRow } from '../../lib/types';

export const POST: APIRoute = async ({ request, locals }) => {
  const currentUser = locals.currentUser;
  if (!currentUser) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const host = locals.dashHost;
  const privileged = isPrivilegedRole(currentUser.roleId);
  const userSettings = privileged
    ? null
    : host?.loadUserSettings
      ? await host.loadUserSettings()
      : DEFAULT_USER_SETTINGS;

  if (userSettings && !userSettings.allowProfileEdit) {
    return new Response(
      JSON.stringify({ error: 'Quản trị viên đã tắt quyền tự chỉnh sửa hồ sơ.' }),
      { status: 403, headers: { 'Content-Type': 'application/json' } },
    );
  }

  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      phone?: string;
      password?: string;
      settings?: Record<string, unknown>;
    };

    const password = typeof body.password === 'string' ? body.password : '';
    const minLen = userSettings ? userSettings.minPasswordLength : 6;
    if (password && password.length < minLen) {
      return new Response(
        JSON.stringify({ error: `Mật khẩu mới phải có ít nhất ${minLen} ký tự.` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (isAnifyApiEnabled() && locals.userApiToken) {
      const apiRes = await anifyUserFetch<{ user?: ApiUserRow }>(
        '/auth/profile',
        locals.userApiToken,
        {
          method: 'PATCH',
          body: JSON.stringify({
            fullName: body.fullName,
            email: body.email,
            phone: body.phone,
            ...(body.settings && typeof body.settings === 'object' ? { settings: body.settings } : {}),
            ...(password ? { password } : {}),
          }),
        },
      );
      if (!apiRes.ok || !apiRes.data.user) {
        return new Response(
          JSON.stringify({ error: apiRes.data.error || 'Không thể cập nhật hồ sơ.' }),
          { status: apiRes.status || 400, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ user: mapApiUserToPublic(apiRes.data.user) }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (host?.localUpdateProfile) {
      const updated = await host.localUpdateProfile(currentUser.id, {
        fullName: body.fullName,
        email: body.email,
        phone: body.phone,
        ...(body.settings && typeof body.settings === 'object' ? { settings: body.settings } : {}),
        ...(password ? { password } : {}),
      });
      if (!updated) {
        return new Response(JSON.stringify({ error: 'Không tìm thấy tài khoản.' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ user: updated }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'API chưa được kết nối.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Không thể cập nhật hồ sơ.',
      }),
      { status: 400, headers: { 'Content-Type': 'application/json' } },
    );
  }
};
