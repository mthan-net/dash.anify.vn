export function normalizeBasePath(input?: string): string {
  const trimmed = (input || '').trim();
  if (!trimmed || trimmed === '/') return '';
  const withLead = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLead.replace(/\/+$/, '');
}

/**
 * Joins `basePath` (e.g. '' or '/dash') with a relative dash subpath (e.g. '/', '/modules', '/login').
 */
export function dashPath(basePath: string, subpath = '/'): string {
  const base = normalizeBasePath(basePath);
  const cleanSub = subpath.startsWith('/') ? subpath : `/${subpath}`;
  if (cleanSub === '/') {
    return base || '/';
  }
  return `${base}${cleanSub}`;
}

/**
 * Strips `basePath` from a full pathname so route matching works identically
 * in both standalone (`/modules`) and embedded (`/dash/modules`) modes.
 */
export function stripBasePath(pathname: string, basePath: string): string {
  const norm = pathname.replace(/\/+$/, '') || '/';
  const base = normalizeBasePath(basePath);
  if (!base) return norm;
  if (norm === base) return '/';
  if (norm.startsWith(`${base}/`)) {
    return norm.slice(base.length) || '/';
  }
  return norm;
}

/**
 * Checks whether a full pathname belongs to this dash mount.
 */
export function isDashPath(pathname: string, basePath: string): boolean {
  const norm = pathname.replace(/\/+$/, '') || '/';
  const base = normalizeBasePath(basePath);
  if (!base) return true;
  return norm === base || norm.startsWith(`${base}/`);
}
