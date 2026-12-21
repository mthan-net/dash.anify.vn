import type {
  ApiUserRow,
  DashAdapter,
  DashBootstrapData,
  DashBrandInfo,
  DashDomainItem,
  DashFeatureModule,
  DashOptions,
  DashUserSettings,
  PublicUserRecord,
  ResolvedDashOptions,
  UserServiceItem,
} from './types';

export const DEFAULT_DASH_OPTIONS: ResolvedDashOptions = {
  allowRegistration: true,
  requireApproval: false,
  allowProfileEdit: true,
  minPasswordLength: 6,
  loginMethods: ['username', 'email', 'phone'],
  multiLanguage: true,
  defaultLanguage: 'en',
  showThemePicker: true,
  showLanguageSwitcher: true,
  showExportButton: false,
  defaultScheme: 'default',
  defaultLocale: 'en',
};

export function resolveDashOptions(
  ...sources: Array<DashOptions | null | undefined>
): ResolvedDashOptions {
  const out: ResolvedDashOptions = {
    ...DEFAULT_DASH_OPTIONS,
    loginMethods: [...DEFAULT_DASH_OPTIONS.loginMethods],
  };
  for (const src of sources) {
    if (!src || typeof src !== 'object') continue;
    if (typeof src.allowRegistration === 'boolean') out.allowRegistration = src.allowRegistration;
    if (typeof src.requireApproval === 'boolean') out.requireApproval = src.requireApproval;
    if (typeof src.allowProfileEdit === 'boolean') out.allowProfileEdit = src.allowProfileEdit;
    if (typeof src.minPasswordLength === 'number' && src.minPasswordLength >= 4) {
      out.minPasswordLength = Math.floor(src.minPasswordLength);
    }
    if (Array.isArray(src.loginMethods) && src.loginMethods.length > 0) {
      out.loginMethods = src.loginMethods;
    }
    if (typeof src.multiLanguage === 'boolean') out.multiLanguage = src.multiLanguage;
    if (typeof src.showThemePicker === 'boolean') out.showThemePicker = src.showThemePicker;
    if (typeof src.showLanguageSwitcher === 'boolean')
      out.showLanguageSwitcher = src.showLanguageSwitcher;
    if (typeof src.showExportButton === 'boolean') out.showExportButton = src.showExportButton;
    if (typeof src.defaultScheme === 'string' && src.defaultScheme.trim()) {
      out.defaultScheme = src.defaultScheme.trim();
    }
    const lang = src.defaultLanguage ?? src.defaultLocale;
    if (lang === 'vi' || lang === 'en') {
      out.defaultLanguage = lang;
      out.defaultLocale = lang;
    }
  }
  if (!out.multiLanguage) {
    out.showLanguageSwitcher = false;
  }
  return out;
}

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

const DEFAULT_FEATURE_CATALOG: ReadonlyArray<Omit<DashFeatureModule, 'enabled'>> = [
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
  return DEFAULT_FEATURE_CATALOG.filter((m) =>
    hasExplicitAllow ? allowed[m.key] !== false : true,
  ).map((m) => ({
    ...m,
    enabled: Boolean(userModules[m.key]),
  }));
}

export interface DashApiAdapterOptions {
  /**
   * Canonical Base API URL implementing `api-contract.json`
   * (e.g. 'https://api.example.com/v1' or '/api/dash').
   */
  apiUrl: string;
  /** Optional brand info displayed in header/sidebar/auth */
  brand?: Partial<DashBrandInfo>;
  /** Fetch credentials mode (default 'same-origin'; use 'include' for cross-origin cookie auth) */
  credentials?: RequestCredentials;
  /** localStorage key for Bearer token (default 'dash_api_token') */
  tokenStorageKey?: string;
  /** Optional custom token getter (e.g. desktop keychain/IPC) */
  getToken?: () => string | null;
  /** Optional custom token setter */
  setToken?: (token: string | null) => void;
}

/** @deprecated Use DashApiAdapterOptions */
export type RestApiAdapterOptions = DashApiAdapterOptions;
/** @deprecated Use DashApiAdapterOptions */
export type DirectApiAdapterOptions = DashApiAdapterOptions;

/**
 * Single canonical REST API adapter for `@anify/dash`.
 * Every backend implementing `api-contract.json` works out of the box just by passing `apiUrl`.
 */
export function createDashApiAdapter(options: DashApiAdapterOptions): DashAdapter {
  const apiUrl = options.apiUrl.trim().replace(/\/+$/, '');
  const storageKey = options.tokenStorageKey || 'dash_api_token';
  const credentials = options.credentials ?? 'same-origin';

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
        data: { error: 'apiUrl chưa được cấu hình.' } as T & { error: string },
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
    const res = await fetch(`${apiUrl}${clean}`, {
      ...init,
      credentials,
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

  let cachedUser: PublicUserRecord | null = null;

  return {
    async getBootstrap(): Promise<DashBootstrapData> {
      let user: PublicUserRecord | null = null;
      let services: UserServiceItem[] = [];
      let remoteOptions: DashOptions | undefined;

      if (apiUrl) {
        const optRes = await req<{ options?: DashOptions }>('/dash/options', {}, false).catch(
          () => null,
        );
        if (optRes?.ok && optRes.data.options && typeof optRes.data.options === 'object') {
          remoteOptions = optRes.data.options;
        }

        const hasToken = Boolean(getToken());
        if (hasToken || credentials === 'include' || apiUrl.startsWith('/')) {
          const meRes = await req<{ user?: ApiUserRow }>('/auth/me');
          if (meRes.ok && meRes.data.user && meRes.data.user.status === 'active') {
            user = mapApiUserRow(meRes.data.user);
            const srvRes = await req<{ services?: UserServiceItem[] }>('/services');
            if (srvRes.ok && Array.isArray(srvRes.data.services)) {
              services = srvRes.data.services;
            }
          } else if (meRes.status === 401 && hasToken) {
            setToken(null);
          }
        }
      }

      const resolved = resolveDashOptions(remoteOptions);
      cachedUser = user;
      return {
        user,
        brand,
        options: remoteOptions,
        userSettings: {
          ...DEFAULT_USER_SETTINGS,
          allowRegistration: resolved.allowRegistration,
          requireApproval: resolved.requireApproval,
          allowProfileEdit: resolved.allowProfileEdit,
          minPasswordLength: resolved.minPasswordLength,
          loginMethods: resolved.loginMethods,
        },
        services,
        modules: buildModulesFromUser(user),
        apiReady: Boolean(apiUrl && user),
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
      if (!res.ok || !res.data.user) {
        return { ok: false, error: res.data.error || 'Thông tin đăng nhập không chính xác.' };
      }
      if (res.data.apiToken) setToken(res.data.apiToken);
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
      if (user.status !== 'active') {
        return { ok: true, user, pendingApproval: true };
      }
      if (res.data.apiToken) setToken(res.data.apiToken);
      cachedUser = user;
      return { ok: true, user };
    },

    async logout() {
      if (apiUrl) {
        await req('/auth/logout', { method: 'POST' }).catch(() => {});
      }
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
      return apiUrl ? `${apiUrl}/export` : null;
    },
  };
}

/** @deprecated Use createDashApiAdapter */
export const createRestApiAdapter = createDashApiAdapter;
/** @deprecated Use createDashApiAdapter */
export const createAnifyApiAdapter = createDashApiAdapter;
