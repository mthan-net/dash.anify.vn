import { useEffect, useRef, useState } from 'react';
import { createTranslator } from './i18n';
import type { DashLocale } from './types';

export type ThemePref = 'light' | 'dark' | 'system';

export const DASH_SKINS = [
  { id: 'default', label: 'Default', swatchBg: '#f3f0fc', swatchAccent: '#b49df7' },
  { id: 'corporate', label: 'Corporate', swatchBg: '#f8f7fa', swatchAccent: '#1f69d8' },
  { id: 'material', label: 'Material', swatchBg: '#f5f6f7', swatchAccent: '#1a73e8' },
  { id: 'saas', label: 'SaaS', swatchBg: '#f3f4f7', swatchAccent: '#3f51b5' },
  { id: 'flat', label: 'Flat', swatchBg: '#f8fafb', swatchAccent: '#3498db' },
  { id: 'spotify', label: 'Spotify', swatchBg: '#f8fafd', swatchAccent: '#21c45f' },
  { id: 'slack', label: 'Slack', swatchBg: '#f5f6f7', swatchAccent: '#4a154b' },
  { id: 'ghibli', label: 'Ghibli', swatchBg: '#f5ecdd', swatchAccent: '#61450f' },
  { id: 'nature', label: 'Nature', swatchBg: '#f9fbf3', swatchAccent: '#374836' },
  { id: 'leafline', label: 'Leafline', swatchBg: '#f5f6f7', swatchAccent: '#3e5f3e' },
  { id: 'caffeine', label: 'Caffeine', swatchBg: '#f5f6f7', swatchAccent: '#5c4033' },
  { id: 'vintage', label: 'Vintage', swatchBg: '#f9faf5', swatchAccent: '#8d6e53' },
  { id: 'redshift', label: 'Redshift', swatchBg: '#f5f6f7', swatchAccent: '#8b1e3f' },
  { id: 'pastel', label: 'Pastel', swatchBg: '#f8f3fa', swatchAccent: '#9b6bff' },
] as const;

interface ColorSchemePickerProps {
  locale: DashLocale;
  themePref: ThemePref;
  scheme: string;
  onThemePrefChange: (pref: ThemePref) => void;
  onSchemeChange: (scheme: string) => void;
}

export function ColorSchemePicker({
  locale,
  themePref,
  scheme,
  onThemePrefChange,
  onSchemeChange,
}: ColorSchemePickerProps) {
  const t = createTranslator(locale);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`adash-scheme-picker${open ? ' open' : ''}`}>
      <button
        type="button"
        className="adash-icon-btn adash-scheme-trigger"
        title={t('common.chooseScheme')}
        aria-label={t('common.chooseScheme')}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
          <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
          <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
          <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
        <span className="adash-scheme-dot" aria-hidden="true" />
      </button>

      <div className="adash-scheme-popover" role="dialog" aria-label={t('common.colorScheme')}>
        <div className="adash-scheme-section">
          <div className="adash-scheme-label">{t('common.colorMode')}</div>
          <div className="adash-scheme-mode-group" role="group">
            {(['light', 'dark', 'system'] as const).map((pref) => (
              <button
                key={pref}
                type="button"
                className="adash-scheme-mode-btn"
                aria-pressed={themePref === pref}
                onClick={() => onThemePrefChange(pref)}
              >
                <span>{pref === 'light' ? t('common.light') : pref === 'dark' ? t('common.dark') : t('common.system')}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="adash-scheme-divider" role="separator" />

        <div className="adash-scheme-section">
          <div className="adash-scheme-label">{t('common.colorScheme')}</div>
          <div className="adash-scheme-grid" role="group">
            {DASH_SKINS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="adash-scheme-option"
                aria-pressed={scheme === s.id}
                onClick={() => onSchemeChange(s.id)}
              >
                <span className="adash-scheme-swatch" style={{ background: s.swatchBg }}>
                  <span className="adash-scheme-swatch-fill" style={{ background: s.swatchAccent }} />
                </span>
                <span className="adash-scheme-option-label">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
