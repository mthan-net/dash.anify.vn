import type { APIRoute } from 'astro';
import { anifyUserFetch, isAnifyApiEnabled } from '../../lib/api';
import { dashPath } from '../../lib/config';
import { getDashConfig } from '../../lib/runtime-config';
import { loadDashFeatureModules } from '../../lib/services';

export const GET: APIRoute = async ({ locals }) => {
  try {
    const basePath = locals.dashBasePath ?? getDashConfig().basePath;
    const mods = await loadDashFeatureModules(locals.dashHost, locals.currentUser);
    const modules = mods.map((m) => ({
      key: m.key,
      name: m.name,
      description: m.description,
      href: dashPath(basePath, m.subpath),
      icon: m.icon,
      enabled: m.enabled,
    }));
    return new Response(JSON.stringify({ ok: true, modules }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Không thể tải danh sách modules.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = (await request.json()) as { modules?: Record<string, unknown> };
    if (!body?.modules || typeof body.modules !== 'object') {
      return new Response(JSON.stringify({ ok: false, error: 'Thiếu dữ liệu modules.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const sanitized: Record<string, boolean> = {};
    for (const [key, val] of Object.entries(body.modules)) {
      if (typeof val === 'boolean') {
        sanitized[key] = val;
      }
    }

    if (locals.dashHost?.saveFeatureModules) {
      const updated = await locals.dashHost.saveFeatureModules(sanitized);
      return new Response(JSON.stringify({ ok: true, modules: updated }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (isAnifyApiEnabled() && locals.userApiToken) {
      const prevSettings =
        locals.currentUser?.settings && typeof locals.currentUser.settings === 'object'
          ? locals.currentUser.settings
          : {};
      const nextSettings = {
        ...prevSettings,
        modules: {
          ...((prevSettings.modules as Record<string, unknown>) || {}),
          ...sanitized,
        },
      };
      const apiRes = await anifyUserFetch('/auth/profile', locals.userApiToken, {
        method: 'PATCH',
        body: JSON.stringify({ settings: nextSettings }),
      });
      if (!apiRes.ok) {
        return new Response(
          JSON.stringify({ ok: false, error: apiRes.data.error || 'Không thể lưu cấu hình modules.' }),
          { status: apiRes.status || 400, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ ok: true, modules: nextSettings.modules }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: false, error: 'API chưa được kết nối.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Không thể lưu cấu hình modules.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
