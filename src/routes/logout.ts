import type { APIRoute } from 'astro';
import { clearUserSessionCookie } from '../lib/auth';
import { dashPath } from '../lib/config';
import { getDashConfig } from '../lib/runtime-config';

export const GET: APIRoute = async ({ cookies, locals, redirect }) => {
  const basePath = locals.dashBasePath ?? getDashConfig().basePath;
  clearUserSessionCookie(cookies);
  return redirect(dashPath(basePath, '/login'));
};

export const POST: APIRoute = async ({ cookies, locals, redirect }) => {
  const basePath = locals.dashBasePath ?? getDashConfig().basePath;
  clearUserSessionCookie(cookies);
  return redirect(dashPath(basePath, '/login'));
};
