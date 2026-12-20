import { createTranslator } from '../i18n';
import type { DashLocale, PublicUserRecord } from '../types';

export function OverviewPage({
  user,
  locale,
}: {
  user: PublicUserRecord;
  locale: DashLocale;
}) {
  const t = createTranslator(locale);
  const displayName = user.fullName || user.username;
  return (
    <section className="adash-welcome-card">
      <p className="adash-welcome-eyebrow">{t('overview.eyebrow')}</p>
      <h1>{t('overview.greeting', { name: displayName })}</h1>
      <p className="adash-welcome-desc">{t('overview.desc')}</p>
    </section>
  );
}
