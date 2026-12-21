import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { dashPath, normalizeBasePath, stripBasePath } from '../lib/config';
import { createDashApiAdapter, resolveDashOptions } from './adapter';
import { DASH_SKINS, type ThemePref } from './ColorSchemePicker';
import { DashAuthView } from './DashAuthView';
import { DashHeaderProvider } from './DashHeaderContext';
import { DashLayout } from './DashLayout';
import { createTranslator, persistLocale, readInitialLocale, readSavedLocale } from './i18n';
import { DomainsPage } from './pages/DomainsPage';
import { ModulesPage } from './pages/ModulesPage';
import { OrdersPage } from './pages/OrdersPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProfilePage } from './pages/ProfilePage';
import type {
  DashAdapter,
  DashBootstrapData,
  DashBrandInfo,
  DashFeatureModule,
  DashLocale,
  DashNavExtension,
  DashNavGroup,
  DashOptions,
  DashPageIcon,
  DashRoutingMode,
  PublicUserRecord,
  UserServiceItem,
} from './types';

export interface DashAppProps {
  /**
   * Canonical Base API URL implementing `api-contract.json`
   * (e.g. 'https://api.example.com/v1' or '/api/dash').
   * Required unless a custom `adapter` is provided.
   */
  apiUrl?: string;
  /** Optional brand info when using `apiUrl` */
  brand?: Partial<DashBrandInfo>;
  /** Fetch credentials mode when using `apiUrl` (default 'same-origin') */
  credentials?: RequestCredentials;
  /** Optional dashboard options (e.g. allowRegistration, showThemePicker). Overrides GET /dash/options. */
  options?: DashOptions;
  /** Optional custom adapter override (e.g. for desktop IPC / custom SDK) */
  adapter?: DashAdapter;
  /** Mount prefix for history routing: '' for standalone root, '/dash' for embedded web */
  basePath?: string;
  /** 'history' for web apps, 'memory' for desktop/embedded apps */
  routing?: DashRoutingMode;
  /** Initial subpath when using memory routing (default '/') */
  initialPath?: string;
  /** Home button link (omit to hide the Home button) */
  homeUrl?: string;
  /** Set true when mounted inside a container/desktop app (uses height: 100% instead of 100vh) */
  embedded?: boolean;
  /** Optional SSR-preloaded bootstrap data to avoid initial loading flicker */
  initialBootstrap?: DashBootstrapData | null;
  /** Optional initial locale */
  initialLocale?: DashLocale;
  /** Sidebar navigation groups supplied by the consumer (empty by default). Accepts static array or builder function. */
  navGroups?:
    | DashNavGroup[]
    | ((ctx: { services: UserServiceItem[]; modules: DashFeatureModule[]; locale: DashLocale }) => DashNavGroup[]);
  /** Optional extra sidebar navigation items appended to navGroups */
  extraNavItems?: DashNavExtension[];
  /** Optional custom page renderer for host-specific routes (return null to fall back to built-in pages) */
  renderCustomPage?: (context: {
    subPath: string;
    user: PublicUserRecord;
    navigate: (subpath: string) => void;
  }) => ReactNode | null;
  /** Optional extra node rendered on the right side of the topbar (can also register dynamically via useDashHeaderRight) */
  headerRight?: ReactNode;
  /** Optional callback when route changes */
  onRouteChange?: (subpath: string) => void;
}

const VALID_SCHEMES = new Set<string>(DASH_SKINS.map((s) => s.id));

function readInitialThemePref(): ThemePref {
  try {
    const saved = localStorage.getItem('user_theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch {
    // ignore
  }
  return 'system';
}

function readInitialScheme(): string {
  try {
    const saved = localStorage.getItem('user_scheme');
    if (saved && VALID_SCHEMES.has(saved)) return saved;
  } catch {
    // ignore
  }
  return 'default';
}

function readHostDocumentTheme(): 'light' | 'dark' | null {
  if (typeof document === 'undefined') return null;
  const dt = document.documentElement.dataset.theme;
  if (dt === 'dark' || dt === 'light') return dt;
  const cm = document.documentElement.getAttribute('data-color-mode');
  if (cm === 'dark' || cm === 'light') return cm;
  if (document.documentElement.classList.contains('dark')) return 'dark';
  return null;
}

function resolveSystemTheme(preferHost = false): 'light' | 'dark' {
  if (preferHost) {
    const hostTheme = readHostDocumentTheme();
    if (hostTheme) return hostTheme;
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light';
  }
  return readHostDocumentTheme() ?? 'light';
}

function getSectionMeta(
  subPath: string,
  t: (k: string) => string,
): { title: string; icon: DashPageIcon; compact?: boolean } {
  if (subPath === '/profile' || subPath.startsWith('/profile/')) {
    return { title: t('profile.title'), icon: 'profile' };
  }
  if (subPath === '/domains' || subPath.startsWith('/domains/')) {
    return { title: t('nav.domains'), icon: 'routes' };
  }
  if (subPath === '/modules' || subPath.startsWith('/modules/')) {
    return { title: t('nav.modules'), icon: 'modules' };
  }
  if (subPath === '/orders' || subPath.startsWith('/orders/')) {
    return { title: t('user.orders'), icon: 'orders', compact: true };
  }
  return { title: t('nav.overview'), icon: 'overview' };
}

export function DashApp({
  apiUrl = '',
  brand,
  credentials,
  options: propOptions,
  adapter: customAdapter,
  basePath: rawBasePath = '',
  routing = 'history',
  initialPath = '/',
  homeUrl,
  embedded = false,
  initialBootstrap = null,
  initialLocale,
  navGroups: propNavGroups,
  extraNavItems,
  renderCustomPage,
  headerRight,
  onRouteChange,
}: DashAppProps) {
  const adapter = useMemo(
    () =>
      customAdapter ??
      createDashApiAdapter({
        apiUrl,
        brand,
        credentials,
      }),
    [customAdapter, apiUrl, brand?.storeName, brand?.tagline, brand?.logoUrl, brand?.primaryDomain, credentials],
  );
  const basePath = normalizeBasePath(rawBasePath);

  const readCurrentSubPath = useCallback((): string => {
    if (routing === 'memory' || typeof window === 'undefined') {
      return initialPath || '/';
    }
    return stripBasePath(window.location.pathname, basePath);
  }, [routing, initialPath, basePath]);

  const [subPath, setSubPath] = useState<string>(readCurrentSubPath);
  const [bootstrap, setBootstrap] = useState<DashBootstrapData | null>(initialBootstrap);
  const [loading, setLoading] = useState<boolean>(!initialBootstrap);
  const [userLocale, setUserLocale] = useState<DashLocale | null>(() =>
    initialLocale ?? readSavedLocale(),
  );
  const [themePref, setThemePref] = useState<ThemePref>(readInitialThemePref);
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>(() =>
    resolveSystemTheme(embedded),
  );
  const [scheme, setScheme] = useState<string>(readInitialScheme);

  const resolvedOptions = useMemo(
    () =>
      resolveDashOptions(
        bootstrap?.userSettings
          ? {
              allowRegistration: bootstrap.userSettings.allowRegistration,
              requireApproval: bootstrap.userSettings.requireApproval,
              allowProfileEdit: bootstrap.userSettings.allowProfileEdit,
              minPasswordLength: bootstrap.userSettings.minPasswordLength,
              loginMethods: bootstrap.userSettings.loginMethods,
            }
          : undefined,
        bootstrap?.options,
        propOptions,
      ),
    [bootstrap?.userSettings, bootstrap?.options, propOptions],
  );

  const locale: DashLocale = resolvedOptions.multiLanguage
    ? (userLocale ?? readInitialLocale(resolvedOptions.defaultLanguage))
    : resolvedOptions.defaultLanguage;
  const resolvedTheme: 'light' | 'dark' = themePref === 'system' ? systemTheme : themePref;
  const t = createTranslator(locale);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncDetectedTheme = () => setSystemTheme(resolveSystemTheme(embedded));
    syncDetectedTheme();

    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
    if (mq) {
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', syncDetectedTheme);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(syncDetectedTheme);
      }
    }

    let observer: MutationObserver | null = null;
    if (embedded && typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
      observer = new MutationObserver(syncDetectedTheme);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'data-color-mode', 'class'],
      });
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'user_theme' && (e.newValue === 'light' || e.newValue === 'dark' || e.newValue === 'system')) {
        setThemePref(e.newValue);
      } else if (e.key === 'user_scheme' && e.newValue && VALID_SCHEMES.has(e.newValue)) {
        setScheme(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      if (mq) {
        if (typeof mq.removeEventListener === 'function') {
          mq.removeEventListener('change', syncDetectedTheme);
        } else if (typeof mq.removeListener === 'function') {
          mq.removeListener(syncDetectedTheme);
        }
      }
      observer?.disconnect();
      window.removeEventListener('storage', onStorage);
    };
  }, [embedded]);

  useEffect(() => {
    if (embedded || typeof document === 'undefined') return;
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [embedded, resolvedTheme]);

  useEffect(() => {
    if (routing !== 'history' || typeof window === 'undefined') return;
    const onPop = () => setSubPath(stripBasePath(window.location.pathname, basePath));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [routing, basePath]);

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await adapter.getBootstrap();
      setBootstrap(data);
    } finally {
      setLoading(false);
    }
  }, [adapter]);

  useEffect(() => {
    if (!initialBootstrap) {
      void refreshBootstrap();
    }
  }, [initialBootstrap, refreshBootstrap]);

  const navigate = useCallback(
    (nextSubPath: string) => {
      const clean = nextSubPath.startsWith('/') ? nextSubPath : `/${nextSubPath}`;
      setSubPath(clean);
      onRouteChange?.(clean);
      if (routing === 'history' && typeof window !== 'undefined') {
        const fullUrl = dashPath(basePath, clean);
        if (window.location.pathname !== fullUrl) {
          window.history.pushState(null, '', fullUrl);
        }
      }
    },
    [routing, basePath, onRouteChange],
  );

  const handleThemePrefChange = (pref: ThemePref) => {
    setThemePref(pref);
    try {
      localStorage.setItem('user_theme', pref);
    } catch {
      // ignore
    }
  };

  const handleSchemeChange = (nextScheme: string) => {
    setScheme(nextScheme);
    try {
      localStorage.setItem('user_scheme', nextScheme);
    } catch {
      // ignore
    }
  };

  const handleLocaleChange = (nextLocale: DashLocale) => {
    if (!resolvedOptions.multiLanguage) return;
    setUserLocale(nextLocale);
    persistLocale(nextLocale);
  };

  const handleLogin = async (input: { identifier: string; password: string }) => {
    const res = await adapter.login(input);
    if (res.ok) {
      await refreshBootstrap();
      if (subPath === '/login' || subPath === '/register') {
        navigate('/');
      }
    }
    return res;
  };

  const handleRegister = async (input: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const res = await adapter.register(input);
    if (res.ok && !res.pendingApproval) {
      await refreshBootstrap();
      navigate('/');
    }
    return res;
  };

  const handleLogout = async () => {
    await adapter.logout();
    setBootstrap((prev) => (prev ? { ...prev, user: null } : null));
    navigate('/login');
  };

  const handleUserUpdated = (nextUser: PublicUserRecord) => {
    setBootstrap((prev) => (prev ? { ...prev, user: nextUser } : prev));
  };

  const handleModulesChange = (nextModules: DashFeatureModule[]) => {
    setBootstrap((prev) => (prev ? { ...prev, modules: nextModules } : prev));
  };

  const mergedUserSettings = useMemo(
    () => ({
      ...(bootstrap?.userSettings ?? {
        allowRegistration: true,
        requireApproval: false,
        allowProfileEdit: true,
        allowAvatarUpload: true,
        minPasswordLength: 6,
        sessionTtlDays: 30,
        defaultRoleId: 'member',
        loginMethods: ['username', 'email', 'phone'] as const,
        loginRedirectPath: '/',
      }),
      allowRegistration: resolvedOptions.allowRegistration,
      requireApproval: resolvedOptions.requireApproval,
      allowProfileEdit: resolvedOptions.allowProfileEdit,
      minPasswordLength: resolvedOptions.minPasswordLength,
      loginMethods: resolvedOptions.loginMethods,
    }),
    [bootstrap?.userSettings, resolvedOptions],
  );

  const rootAttrs = {
    className: `adash-root${embedded ? ' is-embedded' : ''}`,
    'data-theme': resolvedTheme,
    'data-scheme': scheme,
  };

  if (loading || !bootstrap) {
    return (
      <div {...rootAttrs}>
        <div className="adash-loading">{t('common.loading')}</div>
      </div>
    );
  }

  if (!bootstrap.user) {
    return (
      <div {...rootAttrs}>
        <DashAuthView
          initialMode={subPath === '/register' ? 'register' : 'login'}
          brand={bootstrap.brand}
          userSettings={mergedUserSettings}
          locale={locale}
          homeUrl={homeUrl}
          showThemePicker={resolvedOptions.showThemePicker}
          showLanguageSwitcher={resolvedOptions.showLanguageSwitcher}
          resolvedTheme={resolvedTheme}
          onToggleTheme={() => handleThemePrefChange(resolvedTheme === 'dark' ? 'light' : 'dark')}
          onLocaleChange={handleLocaleChange}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onModeChange={(m) => navigate(m === 'register' ? '/register' : '/login')}
        />
      </div>
    );
  }

  const effectivePath =
    subPath === '/login' || subPath === '/register' ? '/' : subPath;

  const baseGroups: DashNavGroup[] =
    typeof propNavGroups === 'function'
      ? propNavGroups({ services: bootstrap.services, modules: bootstrap.modules, locale })
      : (propNavGroups ?? bootstrap.navGroups ?? []);
  const mergedNavGroups: DashNavGroup[] = [...baseGroups.map((g) => ({ ...g, items: [...g.items] }))];
  if (extraNavItems && extraNavItems.length > 0) {
    for (const ext of extraNavItems) {
      const groupLabel = ext.group?.trim() || '';
      let group = mergedNavGroups.find((g) => g.label === groupLabel);
      if (!group) {
        group = { label: groupLabel, items: [] };
        mergedNavGroups.push(group);
      }
      group.items.push({ subpath: ext.subpath, label: ext.label, icon: ext.icon });
    }
  }

  let matchedNav: { label: string; icon: DashPageIcon } | null = null;
  for (const g of mergedNavGroups) {
    for (const item of g.items) {
      if (effectivePath === item.subpath || (item.subpath !== '/' && effectivePath.startsWith(`${item.subpath}/`))) {
        matchedNav = { label: item.label, icon: item.icon };
      }
      if (item.children) {
        for (const child of item.children) {
          if (effectivePath === child.subpath || effectivePath.startsWith(`${child.subpath}/`)) {
            matchedNav = { label: child.label, icon: child.icon };
          }
        }
      }
    }
  }

  const meta = matchedNav
    ? { title: matchedNav.label, icon: matchedNav.icon, compact: effectivePath === '/orders' }
    : getSectionMeta(effectivePath, t);

  const customNode = renderCustomPage?.({
    subPath: effectivePath,
    user: bootstrap.user,
    navigate,
  });

  let pageNode: ReactNode = customNode ?? <OverviewPage user={bootstrap.user} locale={locale} />;
  if (customNode === null || customNode === undefined) {
    if (effectivePath === '/profile' || effectivePath.startsWith('/profile/')) {
      pageNode = (
        <ProfilePage
          user={bootstrap.user}
          locale={locale}
          adapter={adapter}
          allowEdit={resolvedOptions.allowProfileEdit}
          onUserUpdated={handleUserUpdated}
        />
      );
    } else if (effectivePath === '/domains' || effectivePath.startsWith('/domains/')) {
      pageNode = <DomainsPage apiReady={bootstrap.apiReady} locale={locale} adapter={adapter} />;
    } else if (effectivePath === '/modules' || effectivePath.startsWith('/modules/')) {
      pageNode = (
        <ModulesPage
          modules={bootstrap.modules}
          services={bootstrap.services}
          locale={locale}
          adapter={adapter}
          onModulesChange={handleModulesChange}
          onNavigate={navigate}
        />
      );
    } else if (effectivePath === '/orders' || effectivePath.startsWith('/orders/')) {
      pageNode = <OrdersPage locale={locale} />;
    }
  }

  return (
    <DashHeaderProvider>
      <div {...rootAttrs}>
        <DashLayout
          subPath={effectivePath}
          sectionTitle={meta.title}
          sectionIcon={meta.icon}
          compact={meta.compact}
          user={bootstrap.user}
          brand={bootstrap.brand}
          navGroups={mergedNavGroups}
          locale={locale}
          themePref={themePref}
          resolvedTheme={resolvedTheme}
          scheme={scheme}
          homeUrl={homeUrl}
          exportUrl={resolvedOptions.showExportButton ? (adapter.getExportUrl?.() ?? null) : null}
          headerRight={headerRight}
          showThemePicker={resolvedOptions.showThemePicker}
          showLanguageSwitcher={resolvedOptions.showLanguageSwitcher}
          onNavigate={navigate}
          onLocaleChange={handleLocaleChange}
          onThemePrefChange={handleThemePrefChange}
          onSchemeChange={handleSchemeChange}
          onLogout={handleLogout}
        >
          {pageNode}
        </DashLayout>
      </div>
    </DashHeaderProvider>
  );
}
