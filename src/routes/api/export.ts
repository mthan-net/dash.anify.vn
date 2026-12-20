import type { APIRoute } from 'astro';
import { anifyRawFetch, isAnifyApiEnabled } from '../../lib/api';

export const GET: APIRoute = async ({ locals }) => {
  const currentUser = locals.currentUser;
  if (!currentUser) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (isAnifyApiEnabled() && locals.userApiToken) {
    const res = await anifyRawFetch('/v1/export', locals.userApiToken);
    if (!res.ok) {
      const errText = await res.text();
      return new Response(errText || JSON.stringify({ error: 'Export failed' }), {
        status: res.status,
        headers: { 'Content-Type': res.headers.get('content-type') || 'application/json' },
      });
    }
    const headers = new Headers();
    headers.set('Content-Type', res.headers.get('content-type') || 'application/zip');
    const disp = res.headers.get('content-disposition');
    if (disp) headers.set('Content-Disposition', disp);
    headers.set('Cache-Control', 'no-store');
    return new Response(res.body, { status: 200, headers });
  }

  if (locals.dashHost?.localExportBundle) {
    try {
      const { filename, buffer } = await locals.dashHost.localExportBundle(currentUser.id);
      return new Response(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Length': String(buffer.length),
          'Cache-Control': 'no-store',
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Không thể xuất gói độc lập.';
      return new Response(JSON.stringify({ error: message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  return new Response(JSON.stringify({ error: 'API chưa được kết nối.' }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' },
  });
};
