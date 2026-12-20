import { useState, type FormEvent } from 'react';
import { createTranslator } from './i18n';
import type { DashAuthResult, DashBrandInfo, DashLocale, DashUserSettings } from './types';

interface DashAuthViewProps {
  initialMode: 'login' | 'register';
  brand: DashBrandInfo;
  userSettings: DashUserSettings;
  locale: DashLocale;
  homeUrl?: string;
  showThemePicker?: boolean;
  showLanguageSwitcher?: boolean;
  resolvedTheme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLocaleChange: (locale: DashLocale) => void;
  onLogin: (input: { identifier: string; password: string }) => Promise<DashAuthResult>;
  onRegister: (input: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<DashAuthResult>;
  onModeChange?: (mode: 'login' | 'register') => void;
}

export function DashAuthView({
  initialMode,
  brand,
  userSettings,
  locale,
  homeUrl,
  showThemePicker = true,
  showLanguageSwitcher = true,
  resolvedTheme,
  onToggleTheme,
  onLocaleChange,
  onLogin,
  onRegister,
  onModeChange,
}: DashAuthViewProps) {
  const t = createTranslator(locale);
  const [mode, setMode] = useState<'login' | 'register'>(
    userSettings.allowRegistration && initialMode === 'register' ? 'register' : 'login',
  );
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const brandName = brand.storeName?.trim() || 'Dashboard';
  const brandInitial = brandName.slice(0, 1).toUpperCase();
  const logoUrl = brand.logoUrl?.trim() || '';
  const nextLocale: DashLocale = locale === 'en' ? 'vi' : 'en';

  const loginMethodLabels: Record<string, string> = {
    username: t('auth.username'),
    email: t('auth.email'),
    phone: t('auth.phone'),
  };
  const activeLabels = userSettings.loginMethods
    .map((m) => loginMethodLabels[m])
    .filter(Boolean);
  const orWord = t('auth.or');
  const identifierLabel =
    activeLabels.length <= 1
      ? activeLabels[0] || t('auth.username')
      : activeLabels.length === 2
        ? `${activeLabels[0]} ${orWord} ${activeLabels[1]}`
        : `${activeLabels.slice(0, -1).join(', ')} ${orWord} ${activeLabels[activeLabels.length - 1]}`;

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
    setNotice('');
    onModeChange?.(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'login') {
      if (!identifier.trim() || !password) {
        setError(t('auth.errMissingCredentials'));
        return;
      }
      setBusy(true);
      try {
        const res = await onLogin({ identifier: identifier.trim(), password });
        if (!res.ok) setError(res.error || t('auth.errInvalidCredentials'));
      } finally {
        setBusy(false);
      }
    } else {
      if (!username.trim() || !password) {
        setError(t('auth.errMissingUsernamePassword'));
        return;
      }
      if (password.length < userSettings.minPasswordLength) {
        setError(t('auth.errMinPassword', { min: userSettings.minPasswordLength }));
        return;
      }
      setBusy(true);
      try {
        const res = await onRegister({
          username: username.trim(),
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
        if (!res.ok) {
          setError(res.error || t('auth.errCreateFailed'));
        } else if (res.pendingApproval) {
          setMode('login');
          setNotice(t('auth.noticePendingApproval'));
        }
      } finally {
        setBusy(false);
      }
    }
  };

  return (
    <div className="adash-auth-shell">
      <aside className="adash-auth-aside">
        <div className="adash-aside-top">
          <a href={homeUrl || '#'} className="adash-aside-brand">
            {logoUrl ? (
              <img src={logoUrl} alt={brandName} className="adash-brand-logo" width={34} height={34} />
            ) : (
              <span className="adash-brand-mark" aria-hidden="true">{brandInitial}</span>
            )}
            <span className="adash-brand-name">{brandName}</span>
          </a>
        </div>

        <div className="adash-aside-body">
          <h1>{brandName}</h1>
          <p className="adash-aside-desc">{brand.tagline || t('auth.asideFallback')}</p>
        </div>

        <div className="adash-aside-foot">
          <span>{brand.primaryDomain || ''}</span>
          <span>&copy; {new Date().getFullYear()} {brandName}</span>
        </div>
      </aside>

      <main className="adash-auth-main">
        <div className="adash-auth-topbar">
          {homeUrl ? (
            <a href={homeUrl} className="adash-back-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
              <span>{t('common.home')}</span>
            </a>
          ) : (
            <span />
          )}

          <div className="adash-topbar-actions">
            {showLanguageSwitcher && (
              <button
                type="button"
                className="adash-lang-btn"
                onClick={() => onLocaleChange(nextLocale)}
                title={t('common.language')}
              >
                {locale.toUpperCase()}
              </button>
            )}
            {showThemePicker && (
              <button
                type="button"
                className="adash-icon-btn"
                onClick={onToggleTheme}
                title={t('common.toggleTheme')}
              >
                {resolvedTheme === 'dark' ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="adash-auth-center">
          <div className="adash-auth-box">
            <div className="adash-auth-head">
              <h2>{mode === 'register' ? t('auth.registerTitle') : t('auth.loginTitle')}</h2>
              <p>{mode === 'register' ? t('auth.registerSub') : t('auth.loginSub')}</p>
            </div>

            {userSettings.allowRegistration && (
              <div className="adash-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`adash-tab${mode === 'login' ? ' active' : ''}`}
                  onClick={() => switchMode('login')}
                >
                  {t('auth.loginTitle')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={`adash-tab${mode === 'register' ? ' active' : ''}`}
                  onClick={() => switchMode('register')}
                >
                  {t('auth.registerTitle')}
                </button>
              </div>
            )}

            {error && <div className="adash-alert adash-alert-error" role="alert">{error}</div>}
            {notice && <div className="adash-alert adash-alert-notice" role="status">{notice}</div>}

            <form className="adash-form" onSubmit={handleSubmit}>
              {mode === 'login' ? (
                <div className="adash-field">
                  <label htmlFor="adash-identifier">{identifierLabel}</label>
                  <input
                    id="adash-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t('auth.enterField', { field: identifierLabel.toLowerCase() })}
                    required
                    autoFocus
                    autoComplete="username"
                  />
                </div>
              ) : (
                <>
                  <div className="adash-field-row">
                    <div className="adash-field">
                      <label htmlFor="adash-username">{t('auth.username')}</label>
                      <input
                        id="adash-username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        autoComplete="username"
                      />
                    </div>
                    <div className="adash-field">
                      <label htmlFor="adash-fullname">{t('auth.fullName')}</label>
                      <input
                        id="adash-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="adash-field-row">
                    <div className="adash-field">
                      <label htmlFor="adash-email">{t('auth.email')}</label>
                      <input
                        id="adash-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                      />
                    </div>
                    <div className="adash-field">
                      <label htmlFor="adash-phone">{t('auth.phone')}</label>
                      <input
                        id="adash-phone"
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="adash-field">
                <label htmlFor="adash-password">{t('auth.password')}</label>
                <div className="adash-input-wrap">
                  <input
                    id="adash-password"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.enterPassword')}
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    className="adash-pw-toggle"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={t('auth.togglePassword')}
                  >
                    {showPw ? t('common.hide') : t('common.show')}
                  </button>
                </div>
              </div>

              <button type="submit" className="adash-submit" disabled={busy}>
                {busy
                  ? t('common.loading')
                  : mode === 'register'
                    ? t('auth.createAccount')
                    : t('auth.loginTitle')}
              </button>
            </form>

            {userSettings.allowRegistration && (
              <div className="adash-auth-alt">
                {mode === 'login' ? (
                  <>
                    {t('auth.noAccount')}{' '}
                    <button type="button" className="adash-link-btn" onClick={() => switchMode('register')}>
                      {t('auth.registerNow')}
                    </button>
                  </>
                ) : (
                  <>
                    {t('auth.hasAccount')}{' '}
                    <button type="button" className="adash-link-btn" onClick={() => switchMode('login')}>
                      {t('auth.loginTitle')}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
