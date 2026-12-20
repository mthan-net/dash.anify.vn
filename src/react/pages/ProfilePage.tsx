import { useState, type FormEvent } from 'react';
import { createTranslator } from '../i18n';
import type { DashAdapter, DashLocale, PublicUserRecord } from '../types';

interface ProfilePageProps {
  user: PublicUserRecord;
  locale: DashLocale;
  adapter: DashAdapter;
  allowEdit?: boolean;
  onUserUpdated: (user: PublicUserRecord) => void;
}

export function ProfilePage({
  user,
  locale,
  adapter,
  allowEdit = true,
  onUserUpdated,
}: ProfilePageProps) {
  const t = createTranslator(locale);
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [password, setPassword] = useState('');
  const [saveState, setSaveState] = useState<{ text: string; type: 'idle' | 'ok' | 'error' }>({
    text: '',
    type: 'idle',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaveState({ text: t('profile.saving'), type: 'idle' });
    const res = await adapter.updateProfile({
      fullName,
      email,
      phone,
      ...(password ? { password } : {}),
    });
    if (!res.ok) {
      setSaveState({ text: res.error || t('profile.saveFailed'), type: 'error' });
      return;
    }
    setPassword('');
    if (res.user) onUserUpdated(res.user);
    setSaveState({ text: t('profile.saved'), type: 'ok' });
  };

  return (
    <form className="adash-profile-page" onSubmit={handleSubmit}>
      <div className="adash-profile-header">
        <h2>{t('profile.personalInfo')}</h2>
        <span className={`adash-save-state ${saveState.type}`} aria-live="polite">
          {saveState.text}
        </span>
      </div>

      <div className="adash-form-fields">
        <div className="adash-field-grid">
          <div className="adash-field">
            <label htmlFor="adash-p-username">{t('auth.username')}</label>
            <input id="adash-p-username" type="text" value={user.username} disabled />
          </div>
          <div className="adash-field">
            <label htmlFor="adash-p-fullname">{t('auth.fullName')}</label>
            <input
              id="adash-p-fullname"
              type="text"
              value={fullName}
              disabled={!allowEdit}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        </div>

        <div className="adash-field-grid">
          <div className="adash-field">
            <label htmlFor="adash-p-email">{t('auth.email')}</label>
            <input
              id="adash-p-email"
              type="email"
              value={email}
              disabled={!allowEdit}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="adash-field">
            <label htmlFor="adash-p-phone">{t('auth.phone')}</label>
            <input
              id="adash-p-phone"
              type="text"
              value={phone}
              disabled={!allowEdit}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        {allowEdit && (
          <>
            <div className="adash-field">
              <label htmlFor="adash-p-password">{t('profile.newPassword')}</label>
              <input
                id="adash-p-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('profile.newPasswordPlaceholder')}
              />
            </div>

            <div className="adash-form-actions">
              <button type="submit" className="adash-btn-primary">
                {t('profile.saveChanges')}
              </button>
            </div>
          </>
        )}
      </div>
    </form>
  );
}
