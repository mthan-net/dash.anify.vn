import type { APIRoute } from 'astro';
import { anifyUserFetch, isAnifyApiEnabled } from '../../lib/api';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const GET: APIRoute = async ({ locals }) => {
  if (!isAnifyApiEnabled() || !locals.userApiToken) {
    return json({ error: 'API chưa được kết nối.' }, 503);
  }
  const res = await anifyUserFetch('/domains', locals.userApiToken);
  return json(res.data, res.status);
};

export const POST: APIRoute = async ({ request, locals }) => {
  if (!isAnifyApiEnabled() || !locals.userApiToken) {
    return json({ error: 'API chưa được kết nối.' }, 503);
  }
  const body = (await request.json().catch(() => ({}))) as {
    action?: 'add' | 'check';
    id?: string;
    hostname?: string;
    is_primary?: boolean;
  };

  if (body.action === 'check' && body.id) {
    const res = await anifyUserFetch(
      `/domains/${encodeURIComponent(body.id)}/check`,
      locals.userApiToken,
      { method: 'POST' },
    );
    return json(res.data, res.status);
  }

  const res = await anifyUserFetch('/domains', locals.userApiToken, {
    method: 'POST',
    body: JSON.stringify({
      hostname: body.hostname,
      is_primary: Boolean(body.is_primary),
    }),
  });
  return json(res.data, res.status);
};

export const DELETE: APIRoute = async ({ request, locals }) => {
  if (!isAnifyApiEnabled() || !locals.userApiToken) {
    return json({ error: 'API chưa được kết nối.' }, 503);
  }
  const body = (await request.json().catch(() => ({}))) as { id?: string };
  if (!body.id) return json({ error: 'Thiếu ID domain.' }, 400);

  const res = await anifyUserFetch(
    `/domains/${encodeURIComponent(body.id)}`,
    locals.userApiToken,
    { method: 'DELETE' },
  );
  return json(res.data, res.status);
};
