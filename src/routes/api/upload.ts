import type { APIRoute } from 'astro';
import { anifyRawFetch, isAnifyApiEnabled } from '../../lib/api';
import { DEFAULT_USER_SETTINGS, isPrivilegedRole } from '../../lib/auth';

export const POST: APIRoute = async ({ request, locals }) => {
  const currentUser = locals.currentUser;
  if (!currentUser) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const host = locals.dashHost;
  if (!isPrivilegedRole(currentUser.roleId)) {
    const userSettings = host?.loadUserSettings
      ? await host.loadUserSettings()
      : DEFAULT_USER_SETTINGS;
    if (!userSettings.allowAvatarUpload) {
      return new Response(
        JSON.stringify({ error: 'Quản trị viên đã tắt quyền tải ảnh đại diện.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } },
      );
    }
  }

  if (isAnifyApiEnabled() && locals.userApiToken) {
    const contentType = request.headers.get('content-type') || '';
    const res = await anifyRawFetch('/v1/uploads', locals.userApiToken, {
      method: 'POST',
      headers: contentType ? { 'Content-Type': contentType } : undefined,
      body: await request.arrayBuffer(),
    });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { 'Content-Type': res.headers.get('content-type') || 'application/json' },
    });
  }

  if (host?.localHandleUpload) {
    return host.localHandleUpload(request);
  }

  return new Response(JSON.stringify({ error: 'API chưa được kết nối.' }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' },
  });
};
