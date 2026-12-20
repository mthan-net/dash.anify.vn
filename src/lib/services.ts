import { anifyUserFetch, isAnifyApiEnabled } from './api';
import { dashPath } from './config';
import { t } from './i18n';
import type { DashFeatureModule, DashHostBridge, PublicUserRecord, UserServiceItem } from './types';

const DEFAULT_FALLBACK_SERVICES: UserServiceItem[] = [
  {
    id: 'srv_website',
    slug: 'website',
    name: 'Website',
    summary: 'Khởi tạo và vận hành website trên hạ tầng Anify',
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

export async function loadUserServices(
  userApiToken: string | null | undefined,
): Promise<UserServiceItem[]> {
  if (!isAnifyApiEnabled() || !userApiToken) {
    return DEFAULT_FALLBACK_SERVICES;
  }
  try {
    const res = await anifyUserFetch<{ services?: UserServiceItem[] }>(
      '/services',
      userApiToken,
    );
    if (res.ok && Array.isArray(res.data.services) && res.data.services.length > 0) {
      return res.data.services;
    }
  } catch {
    // Fallback to default services when API is unreachable
  }
  return DEFAULT_FALLBACK_SERVICES;
}

export function resolveUserServiceHref(slug: string, basePath = ''): string {
  const key = slug.trim().toLowerCase();
  if (key === 'website') return dashPath(basePath, '/website');
  if (key === 'modules') return dashPath(basePath, '/modules');
  return dashPath(basePath, `/services/${encodeURIComponent(key)}`);
}

export async function loadDashFeatureModules(
  host: DashHostBridge | undefined,
  currentUser: PublicUserRecord | undefined,
): Promise<DashFeatureModule[]> {
  if (host?.loadFeatureModules) {
    return host.loadFeatureModules();
  }

  const userModules =
    currentUser?.settings &&
    typeof currentUser.settings.modules === 'object' &&
    currentUser.settings.modules !== null
      ? (currentUser.settings.modules as Record<string, unknown>)
      : {};

  const allowed = currentUser?.allowedModules || {};
  const hasExplicitAllowList = Object.keys(allowed).length > 0;

  return STANDALONE_FEATURE_CATALOG.filter((m) =>
    hasExplicitAllowList ? allowed[m.key] !== false : true,
  ).map((m) => ({
    ...m,
    name: t(`mod.${m.key}`) !== `mod.${m.key}` ? t(`mod.${m.key}`) : m.name,
    enabled: Boolean(userModules[m.key]),
  }));
}
