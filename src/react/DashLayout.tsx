import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ColorSchemePicker, type ThemePref } from './ColorSchemePicker';
import { createTranslator, SUPPORTED_LOCALES } from './i18n';
import { DashIcon } from './icons';
import type {
  DashBrandInfo,
  DashFeatureModule,
  DashLocale,
  DashPageIcon,
  PublicUserRecord,
  UserServiceItem,
} from './types';

interface NavSubItem {
  subpath: string;
  label: string;
  icon: DashPageIcon;
}

interface NavItem {
  subpath: string;
  label: string;
  icon: DashPageIcon;
  children?: NavSubItem[];
}

interface DashLayoutProps {
  subPath: string;
  sectionTitle: string;
  sectionIcon: DashPageIcon;
  compact?: boolean;
  user: PublicUserRecord;
  brand: DashBrandInfo;
  services: UserServiceItem[];
  modules: DashFeatureModule[];
  locale: DashLocale;
  themePref: ThemePref;
  resolvedTheme: 'light' | 'dark';
  scheme: string;
  homeUrl?: string;
  exportUrl?: string | null;
  onNavigate: (subpath: string) => void;
  onLocaleChange: (locale: DashLocale) => void;
  onThemePrefChange: (pref: ThemePref) => void;
  onSchemeChange: (scheme: string) => void;
  onLogout: () => Promise<void>;
  children: ReactNode;
}

function resolveServiceNavIcon(slug: string, icon: string): DashPageIcon {
  const key = slug.trim().toLowerCase();
  if (key === 'website') return 'overview';
  if (key === 'modules') return 'modules';
  if (icon === 'globe') return 'multisite';
  if (icon === 'blocks' || icon === 'layers') return 'modules';
  return 'services';
}

function resolveServiceSubpath(slug: string): string {
  const key = slug.trim().toLowerCase();
  if (key === 'website') return '/website';
  if (key === 'modules') return '/modules';
  return `/services/${encodeURIComponent(key)}`;
}

export function DashLayout({
  subPath,
  sectionTitle,
  sectionIcon,
  compact = false,
  user,
  brand,
  services,
  modules,
  locale,
  themePref,
  resolvedTheme,
  scheme,
  homeUrl,
  exportUrl,
  onNavigate,
  onLocaleChange,
  onThemePrefChange,
  onSchemeChange,
  onLogout,
  children,
}: DashLayoutProps) {
  const t = createTranslator(locale);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [userMenuOpen]);

  const displayName = user.fullName || user.username || 'Workspace';
  const userInitial = displayName.slice(0, 1).toUpperCase();
  const userSubtitle = user.email || (user.username ? `@${user.username}` : '');
  const logoUrl = brand.logoUrl || '/logo.png';

  const moduleChildren: NavSubItem[] = modules
    .filter((m) => m.enabled)
    .map((m) => ({
      subpath: m.subpath,
      label: m.name,
      icon: m.icon,
    }));

  const serviceItems: NavItem[] = services
    .filter((s) => s.activated)
    .map((s) => {
      const slug = s.slug.trim().toLowerCase();
      return {
        subpath: resolveServiceSubpath(slug),
        label:
          slug === 'website'
            ? s.name || t('nav.website')
            : slug === 'modules'
              ? s.name || t('nav.modules')
              : s.name,
        icon: resolveServiceNavIcon(slug, s.icon),
        ...(slug === 'modules' && moduleChildren.length > 0 ? { children: moduleChildren } : {}),
      };
    });

  const navGroups: Array<{ label: string; items: NavItem[] }> = (
    [
      {
        label: t('nav.menu'),
        items: [
          { subpath: '/domains', label: 'Domains', icon: 'routes' as DashPageIcon },
          { subpath: '/orders', label: t('user.orders'), icon: 'orders' as DashPageIcon },
        ],
      },
      {
        label: 'Services',
        items: serviceItems,
      },
    ] as Array<{ label: string; items: NavItem[] }>
  ).filter((g) => g.items.length > 0);

  const navigate = (path: string) => {
    setDrawerOpen(false);
    setUserMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className={`adash-shell${compact ? ' is-compact' : ''}`}>
      {drawerOpen && (
        <div className="adash-backdrop" onClick={() => setDrawerOpen(false)} />
      )}

      <aside className={`adash-sidebar${drawerOpen ? ' open' : ''}`} aria-label="Điều hướng tài khoản">
        <button type="button" className="adash-brand" onClick={() => navigate('/')}>
          <img src={logoUrl} alt={brand.storeName || 'Anify'} className="adash-brand-img" width={28} height={28} />
          <span className="adash-brand-meta">
            <span className="adash-brand-title">{t('common.account')}</span>
            <span className="adash-brand-sub">{t('nav.memberPortal')}</span>
          </span>
        </button>

        <div className="adash-sidebar-body">
          {navGroups.map((group) => (
            <div className="adash-nav-group" key={group.label}>
              <div className="adash-nav-section">{group.label}</div>
              <ul className="adash-nav-list">
                {group.items.map((item) => {
                  const isActive =
                    item.subpath === '/'
                      ? subPath === '/'
                      : subPath === item.subpath || subPath.startsWith(`${item.subpath}/`);
                  return (
                    <li key={item.subpath}>
                      <button
                        type="button"
                        className={`adash-nav-link${isActive ? ' active' : ''}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => navigate(item.subpath)}
                      >
                        <DashIcon name={item.icon} />
                        <span>{item.label}</span>
                      </button>
                      {item.children && item.children.length > 0 && (
                        <ul className="adash-nav-sublist">
                          {item.children.map((child) => {
                            const isChildActive =
                              subPath === child.subpath || subPath.startsWith(`${child.subpath}/`);
                            return (
                              <li key={child.subpath}>
                                <button
                                  type="button"
                                  className={`adash-nav-sublink${isChildActive ? ' active' : ''}`}
                                  aria-current={isChildActive ? 'page' : undefined}
                                  onClick={() => navigate(child.subpath)}
                                >
                                  <DashIcon name={child.icon} />
                                  <span>{child.label}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="adash-sidebar-footer">
          <div ref={userMenuRef} className={`adash-user-menu${userMenuOpen ? ' open' : ''}`}>
            <div className="adash-user-card">
              <span className="adash-user-avatar">{userInitial}</span>
              <span className="adash-user-info">
                <span className="adash-user-name">{displayName}</span>
                <span className="adash-user-role">{userSubtitle}</span>
              </span>
              <div className="adash-user-gear-wrap">
                <div className="adash-user-dropdown-wrap" role="menu">
                  <div className="adash-user-dropdown">
                    <div className="adash-dropdown-row">
                      <span>{t('common.theme')}</span>
                      <div className="adash-seg-group">
                        <button
                          type="button"
                          className={`adash-seg-btn${resolvedTheme === 'light' ? ' active' : ''}`}
                          onClick={() => onThemePrefChange('light')}
                          title={t('common.lightMode')}
                        >
                          Sáng
                        </button>
                        <button
                          type="button"
                          className={`adash-seg-btn${resolvedTheme === 'dark' ? ' active' : ''}`}
                          onClick={() => onThemePrefChange('dark')}
                          title={t('common.darkMode')}
                        >
                          Tối
                        </button>
                      </div>
                    </div>
                    <div className="adash-dropdown-row">
                      <span>{t('common.language')}</span>
                      <div className="adash-seg-group">
                        {SUPPORTED_LOCALES.map((loc) => (
                          <button
                            key={loc.code}
                            type="button"
                            className={`adash-seg-btn${locale === loc.code ? ' active' : ''}`}
                            onClick={() => onLocaleChange(loc.code)}
                            title={loc.label}
                          >
                            {loc.short}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="adash-dropdown-divider" role="separator" />
                    <button
                      type="button"
                      className={`adash-nav-link${subPath === '/profile' ? ' active' : ''}`}
                      onClick={() => navigate('/profile')}
                    >
                      <DashIcon name="profile" />
                      <span>{t('nav.profile')}</span>
                    </button>
                    <div className="adash-dropdown-divider" role="separator" />
                    <button
                      type="button"
                      className="adash-nav-link adash-logout-btn"
                      onClick={() => void onLogout()}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      <span>{t('common.signOut')}</span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="adash-gear-btn"
                  title="Tùy chọn tài khoản"
                  aria-label="Mở menu tùy chọn"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setUserMenuOpen((v) => !v);
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .69.4 1.31 1.03 1.58.15.06.31.1.48.1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="adash-main">
        <header className="adash-topbar">
          <div className="adash-topbar-left">
            <button
              type="button"
              className="adash-mobile-menu-btn"
              aria-label="Mở menu"
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div className="adash-page-title">
              <DashIcon name={sectionIcon} />
              <strong>{sectionTitle}</strong>
            </div>
          </div>

          <div className="adash-topbar-right">
            {exportUrl && (
              <a
                href={exportUrl}
                className="adash-download-btn"
                title={t('user.selfHostDesc')}
                aria-label={t('user.downloadPackage')}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>{t('user.downloadPackage')}</span>
              </a>
            )}

            {homeUrl && (
              <a href={homeUrl} className="adash-icon-btn" title={t('common.home')} aria-label={t('common.home')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 10.5L12 3l9 7.5" />
                  <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                </svg>
              </a>
            )}

            <ColorSchemePicker
              themePref={themePref}
              scheme={scheme}
              onThemePrefChange={onThemePrefChange}
              onSchemeChange={onSchemeChange}
            />
          </div>
        </header>

        <main className={`adash-content${compact ? ' compact' : ''}`}>{children}</main>
      </div>
    </div>
  );
}
