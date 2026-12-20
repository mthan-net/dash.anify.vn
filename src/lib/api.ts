import { getEnvValue } from './env';
import type { ApiUserRow, PublicUserRecord } from './types';

export function getDashApiUrl(): string {
  const url = getEnvValue('DASH_API_URL', '') || getEnvValue('ANIFY_API_URL', '');
  return url.trim().replace(/\/+$/, '');
}

export function isDashApiEnabled(): boolean {
  return Boolean(getDashApiUrl());
}

/** @deprecated Use getDashApiUrl */
export const getAnifyApiUrl = getDashApiUrl;

/** @deprecated Use isDashApiEnabled */
export const isAnifyApiEnabled = isDashApiEnabled;

export interface AnifyApiResult<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data: T & { ok?: boolean; error?: string };
}

async function requestJson<T>(
  baseUrl: string,
  path: string,
  token: string | null,
  init: RequestInit = {},
): Promise<AnifyApiResult<T>> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${baseUrl}${cleanPath}`, {
    ...init,
    headers,
  });

  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  if (text) {
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = { error: text };
    }
  }

  return {
    ok: res.ok && parsed.ok !== false,
    status: res.status,
    data: parsed as T & { ok?: boolean; error?: string },
  };
}

export async function anifyUserFetch<T = Record<string, unknown>>(
  path: string,
  userToken: string,
  init: RequestInit = {},
): Promise<AnifyApiResult<T>> {
  const apiUrl = getDashApiUrl();
  if (!apiUrl) {
    throw new Error('Missing DASH_API_URL');
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  return requestJson<T>(apiUrl, `/v1${clean}`, userToken, init);
}

export async function anifyPublicFetch<T = Record<string, unknown>>(
  path: string,
  init: RequestInit = {},
): Promise<AnifyApiResult<T>> {
  const apiUrl = getDashApiUrl();
  if (!apiUrl) {
    throw new Error('Missing DASH_API_URL');
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  return requestJson<T>(apiUrl, `/v1${clean}`, null, init);
}

export async function anifyRawFetch(
  fullPath: string,
  token: string,
  init: RequestInit = {},
): Promise<Response> {
  const apiUrl = getDashApiUrl();
  if (!apiUrl) {
    throw new Error('Missing DASH_API_URL');
  }
  const clean = fullPath.startsWith('/') ? fullPath : `/${fullPath}`;
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(`${apiUrl}${clean}`, {
    ...init,
    headers,
  });
}

export function mapApiUserToPublic(row: ApiUserRow): PublicUserRecord {
  const rawAllowed =
    row.allowed_modules && typeof row.allowed_modules === 'object' ? row.allowed_modules : {};
  const allowedModules: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(rawAllowed)) {
    allowedModules[k] = Boolean(v);
  }

  return {
    id: row.id,
    username: row.username,
    email: row.email || '',
    fullName: row.full_name || '',
    phone: row.phone || '',
    roleId: row.role_id || '',
    planId: row.plan_id ?? null,
    serviceIds: Array.isArray(row.service_ids) ? row.service_ids : [],
    status: row.status || 'active',
    avatarUrl: row.avatar_url || '',
    allowedModules,
    settings: row.settings && typeof row.settings === 'object' ? row.settings : {},
    lastLoginAt: row.last_login_at || null,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}
