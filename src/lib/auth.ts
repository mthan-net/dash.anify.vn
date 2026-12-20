import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { getEnvValue } from './env';
import type { DashUserSettings } from './types';

export const USER_COOKIE_NAME = 'user_session';
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

export const DEFAULT_USER_SETTINGS: DashUserSettings = {
  allowRegistration: true,
  requireApproval: false,
  allowProfileEdit: true,
  allowAvatarUpload: true,
  minPasswordLength: 6,
  sessionTtlDays: 30,
  defaultRoleId: 'member',
  loginMethods: ['username', 'email', 'phone'],
  loginRedirectPath: '/',
};

export interface UserSession {
  v: 1;
  userId: string;
  username: string;
  apiToken?: string;
  exp: number;
  jti: string;
}

export function isPrivilegedRole(roleId: string | null | undefined): boolean {
  const key = (roleId || '').trim().toLowerCase();
  return key === 'owner' || key === 'admin';
}

function getSessionSecret(): string {
  const explicit = getEnvValue('USER_SECRET').trim() || getEnvValue('ADMIN_SECRET').trim();
  if (explicit.length >= 16) return explicit;
  const seed = `${getEnvValue('ADMIN_USER', 'default')}:${getEnvValue('ADMIN_PASS', 'user-secret')}`;
  return createHash('sha256').update(`astro-user:${seed}`).digest('hex');
}

function signPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(`user.${payload}`).digest('hex');
}

export function createUserSessionToken(
  userId: string,
  username: string,
  ttlSeconds = SESSION_TTL_SECONDS,
  apiToken?: string,
): string {
  const safeTtl = Number.isFinite(ttlSeconds) && ttlSeconds > 0 ? ttlSeconds : SESSION_TTL_SECONDS;
  const session: UserSession = {
    v: 1,
    userId,
    username,
    ...(apiToken ? { apiToken } : {}),
    exp: Date.now() + safeTtl * 1000,
    jti: randomBytes(16).toString('hex'),
  };
  const payload = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
  const sig = signPayload(payload, getSessionSecret());
  return `${payload}.${sig}`;
}

export function verifyUserSessionToken(token: string | undefined): UserSession | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = signPayload(payload, getSessionSecret());
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as UserSession;
    if (
      parsed.v !== 1 ||
      typeof parsed.userId !== 'string' ||
      typeof parsed.username !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setUserSessionCookie(
  cookies: AstroCookies,
  token: string,
  secure: boolean,
  ttlSeconds = SESSION_TTL_SECONDS,
): void {
  const safeTtl = Number.isFinite(ttlSeconds) && ttlSeconds > 0 ? ttlSeconds : SESSION_TTL_SECONDS;
  cookies.set(USER_COOKIE_NAME, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure,
    maxAge: safeTtl,
  });
}

export function clearUserSessionCookie(cookies: AstroCookies): void {
  cookies.delete(USER_COOKIE_NAME, { path: '/' });
}
