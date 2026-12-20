import { dashApiPath } from '../lib/config';
import type {
  ApiUserRow,
  DashAdapter,
  DashBootstrapData,
  DashBrandInfo,
  DashDomainItem,
  DashFeatureModule,
  DashUserSettings,
  PublicUserRecord,
  UserServiceItem,
} from './types';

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

export const DEFAULT_FALLBACK_SERVICES: UserServiceItem[] = [
  {
    id: 'srv_website',
    slug: 'website',
    name: 'Website',
    summary: 'Khởi tạo và vận hành website cho workspace',
    description: '',
    category: 'core',
    icon: 'globe',
    is_default: true,
    sort_order: 1,
    status: 'active',
    activated: true,
    activation: {
      status: 'active',
      plan_id: null,
      config: {},
      activated_at: null,
      expires_at: null,
    },
  },
  {
    id: 'srv_modules',
    slug: 'modules',
    name: 'Modules',
    summary: 'Hệ thống module nghiệp vụ mở rộng cho workspace',
    description: '',
    category: 'core',
    icon: 'blocks',
    is_default: true,
    sort_order: 2,
    status: 'active',
    activated: true,
    activation: {
      status: 'active',
      plan_id: null,
      config: {},
      activated_at: null,
      expires_at: null,
    },
  },
];

const STANDALONE_FEATURE_CATALOG: ReadonlyArray<Omit<DashFeatureModule, 'enabled'>> = [
  {
    key: 'catalog',
    name: 'Sản phẩm',
    description: 'Quản lý danh mục, sản phẩm và kho hàng.',
    subpath: '/catalog',
    icon: 'products',
  },
  {
    key: 'sale',
    name: 'Bán hàng',
    description: 'Theo dõi đơn hàng, thanh toán và vận chuyển.',
    subpath: '/orders',
    icon: 'orders',
  },
  {
    key: 'articles',
    name: 'Bài viết',
    description: 'Quản lý tin tức, blog và nội dung biên tập.',
    subpath: '/articles',
    icon: 'articles',
  },
  {
    key: 'services',
    name: 'Dịch vụ',
    description: 'Giới thiệu gói dịch vụ và tiếp nhận yêu cầu.',
    subpath: '/services',
    icon: 'services',
  },
  {
    key: 'academy',
    name: 'Học viện',
    description: 'Quản lý khóa học, lớp học và học viên.',
    subpath: '/academy',
    icon: 'academy',
  },
];

export function mapApiUserRow(row: ApiUserRow): PublicUserRecord {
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

function buildModulesFromUser(user: PublicUserRecord | null): DashFeatureModule[] {
  const userModules =
    user?.settings && typeof user.settings.modules === 'object' && user.settings.modules !== null
      ? (user.settings.modules as Record<string, unknown>)
      : {};
  const allowed = user?.allowedModules || {};
  const hasExplicitAllow = Object.keys(allowed).length > 0;
  return STANDALONE_FEATURE_CATALOG.filter((m) =>
    hasExplicitAllow ? allowed[m.key] !== false : true,
  ).map((m) => ({
    ...m,
    enabled: Boolean(userModules[m.key]),
  }));
}

export interface RestApiAdapterOptions {
  /** Base URL of any compatible REST API (e.g. 'https://api.example.com' or '/api') */
  apiUrl: string;
  /** Optional API version prefix (default '/v1', pass '' if your API has no version prefix) */
  apiPrefix?: string;
  brand?: Partial<DashBrandInfo>;
  tokenStorageKey?: string;
  getToken?: () => string | null;
  setToken?: (token: string | null) => void;
}

/** @deprecated Use RestApiAdapterOptions */
export type DirectApiAdapterOptions = RestApiAdapterOptions;

/**
 * Neutral REST API adapter for standalone web apps and desktop apps.
 * Talks directly to `${apiUrl}${apiPrefix}/*` with a Bearer token.
 */
export function createRestApiAdapter(options: RestApiAdapterOptions): DashAdapter {
  const apiUrl = options.apiUrl.trim().replace(/\/+$/, '');
  const apiPrefix =
    options.apiPrefix === undefined
      ? '/v1'
      : options.apiPrefix.trim().replace(/\/+$/, '');
  const storageKey = options.tokenStorageKey || 'dash_api_token';

  const getToken = (): string | null => {
    if (options.getToken) return options.getToken();
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  };

  const setToken = (token: string | null): void => {
    if (options.setToken) {
      options.setToken(token);
      return;
    }
    try {
      if (token) localStorage.setItem(storageKey, token);
      else localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  };

  const brand: DashBrandInfo = {
    storeName: options.brand?.storeName || 'Dashboard',
    tagline: options.brand?.tagline || '',
    primaryDomain:
      options.brand?.primaryDomain ||
      (typeof window !== 'undefined' ? window.location.hostname : ''),
    logoUrl: options.brand?.logoUrl,
  };

  async function req<T = Record<string, unknown>>(
    path: string,
    init: RequestInit = {},
    withAuth = true,
  ): Promise<{ ok: boolean; status: number; data: T & { ok?: boolean; error?: string } }> {
    if (!apiUrl) {
      return {
        ok: false,
        status: 503,
        data: { error: 'API URL chưa được cấu hình.' } as T & { error: string },
      };
    }
    const headers = new Headers(init.headers);
    if (!headers.has('Accept')) headers.set('Accept', 'application/json');
    if (init.body && typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const token = withAuth ? getToken() : null;
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const clean = path.startsWith('/') ? path : `/${path}`;
    const res = await fetch(`${apiUrl}${apiPrefix}${clean}`, { ...init, headers });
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

  let cachedUser: PublicUserRecord | null = null;

  return {
    async getBootstrap(): Promise<DashBootstrapData> {
      const token = getToken();
      let user: PublicUserRecord | null = null;
      let services: UserServiceItem[] = DEFAULT_FALLBACK_SERVICES;

      if (apiUrl && token) {
        const meRes = await req<{ user?: ApiUserRow }>('/auth/me');
        if (meRes.ok && meRes.data.user && meRes.data.user.status === 'active') {
          user = mapApiUserRow(meRes.data.user);
          const srvRes = await req<{ services?: UserServiceItem[] }>('/services');
          if (srvRes.ok && Array.isArray(srvRes.data.services) && srvRes.data.services.length > 0) {
            services = srvRes.data.services;
          }
        } else if (meRes.status === 401) {
          setToken(null);
        }
      }

      cachedUser = user;
      return {
        user,
        brand,
        userSettings: DEFAULT_USER_SETTINGS,
        services,
        modules: buildModulesFromUser(user),
        apiReady: Boolean(apiUrl && getToken()),
      };
    },

    async login({ identifier, password }) {
      const res = await req<{ user?: ApiUserRow; apiToken?: string }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ login: identifier, password }),
        },
        false,
      );
      if (!res.ok || !res.data.user || !res.data.apiToken) {
        return { ok: false, error: res.data.error || 'Thông tin đăng nhập không chính xác.' };
      }
      setToken(res.data.apiToken);
      const user = mapApiUserRow(res.data.user);
      cachedUser = user;
      return { ok: true, user };
    },

    async register({ username, fullName, email, phone, password }) {
      const res = await req<{ user?: ApiUserRow; apiToken?: string }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({ username, fullName, email, phone, password }),
        },
        false,
      );
      if (!res.ok || !res.data.user) {
        return { ok: false, error: res.data.error || 'Không thể tạo tài khoản.' };
      }
      const user = mapApiUserRow(res.data.user);
      if (user.status !== 'active' || !res.data.apiToken) {
        return { ok: true, user, pendingApproval: true };
      }
      setToken(res.data.apiToken);
      cachedUser = user;
      return { ok: true, user };
    },

    async logout() {
      setToken(null);
      cachedUser = null;
    },

    async updateProfile(input) {
      const res = await req<{ user?: ApiUserRow }>('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
      if (!res.ok || !res.data.user) {
        return { ok: false, error: res.data.error || 'Không thể cập nhật hồ sơ.' };
      }
      const user = mapApiUserRow(res.data.user);
      cachedUser = user;
      return { ok: true, user };
    },

    async loadDomains() {
      const res = await req<{ domains?: DashDomainItem[] }>('/domains');
      if (!res.ok) return { ok: false, domains: [], error: res.data.error };
      return { ok: true, domains: res.data.domains || [] };
    },

    async addDomain({ hostname, is_primary }) {
      const res = await req('/domains', {
        method: 'POST',
        body: JSON.stringify({ hostname, is_primary }),
      });
      return { ok: res.ok, error: res.data.error };
    },

    async checkDomain(id) {
      const res = await req(`/domains/${encodeURIComponent(id)}/check`, { method: 'POST' });
      return { ok: res.ok, error: res.data.error };
    },

    async deleteDomain(id) {
      const res = await req(`/domains/${encodeURIComponent(id)}`, { method: 'DELETE' });
      return { ok: res.ok, error: res.data.error };
    },

    async saveModules(modules) {
      const prevSettings =
        cachedUser?.settings && typeof cachedUser.settings === 'object' ? cachedUser.settings : {};
      const nextSettings = {
        ...prevSettings,
        modules: {
          ...((prevSettings.modules as Record<string, unknown>) || {}),
          ...modules,
        },
      };
      const res = await req('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ settings: nextSettings }),
      });
      if (!res.ok) return { ok: false, error: res.data.error || 'Lưu thất bại' };
      if (cachedUser) cachedUser = { ...cachedUser, settings: nextSettings };
      return { ok: true, modules: nextSettings.modules as Record<string, boolean> };
    },

    getExportUrl() {
      return null;
    },
  };
}

export interface SameOriginApiAdapterOptions {
  /** Mount prefix for default `${basePath}/_api/*` endpoints (default '/dash') */
  basePath?: string;
  /** Override the API base path directly (e.g. '/api/dash' instead of '${basePath}/_api') */
  apiBasePath?: string;
}

/**
 * Same-origin adapter for any host web app with its own internal API endpoints.
 * Uses same-origin cookies/session — works with Astro, Next.js, Express, etc.
 */
export function createSameOriginApiAdapter(
  optionsOrBasePath: string | SameOriginApiAdapterOptions = '/dash',
): DashAdapter {
  const opts: SameOriginApiAdapterOptions =
    typeof optionsOrBasePath === 'string' ? { basePath: optionsOrBasePath } : optionsOrBasePath;
  const basePath = opts.basePath ?? '/dash';
  const customApiBase = opts.apiBasePath?.trim().replace(/\/+$/, '');
  const api = (endpoint: string) => {
    const clean = endpoint.replace(/^\/+/, '');
    return customApiBase ? `${customApiBase}/${clean}` : dashApiPath(basePath, clean);
  };

  return {
    async getBootstrap() {
      const res = await fetch(api('bootstrap'), { credentials: 'same-origin' });
      const data = (await res.json()) as DashBootstrapData;
      return data;
    },

    async login({ identifier, password }) {
      const res = await fetch(api('auth'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', identifier, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data.error || 'Đăng nhập thất bại.' };
      return { ok: true, user: data.user };
    },

    async register(input) {
      const res = await fetch(api('auth'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', ...input }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data.error || 'Đăng ký thất bại.' };
      return { ok: true, user: data.user, pendingApproval: Boolean(data.pendingApproval) };
    },

    async logout() {
      await fetch(api('auth'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
    },

    async updateProfile(input) {
      const res = await fetch(api('profile'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data.error || 'Cập nhật thất bại.' };
      return { ok: true, user: data.user };
    },

    async loadDomains() {
      const res = await fetch(api('domains'), { credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, domains: [], error: data.error };
      return { ok: true, domains: data.domains || [] };
    },

    async addDomain({ hostname, is_primary }) {
      const res = await fetch(api('domains'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', hostname, is_primary }),
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, error: data.error };
    },

    async checkDomain(id) {
      const res = await fetch(api('domains'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check', id }),
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, error: data.error };
    },

    async deleteDomain(id) {
      const res = await fetch(api('domains'), {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, error: data.error };
    },

    async saveModules(modules) {
      const res = await fetch(api('modules'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modules }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data.error || 'Lưu thất bại.' };
      return { ok: true, modules: data.modules };
    },

    getExportUrl() {
      return api('export');
    },
  };
}

/** @deprecated Use createRestApiAdapter */
export const createAnifyApiAdapter = createRestApiAdapter;
