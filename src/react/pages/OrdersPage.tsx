import { createTranslator } from '../i18n';
import type { DashLocale } from '../types';

export function OrdersPage({ locale }: { locale: DashLocale }) {
  const t = createTranslator(locale);
  return (
    <section className="adash-panel">
      <div className="adash-table-wrap">
        <table className="adash-table">
          <thead>
            <tr>
              <th>{t('orders.code')}</th>
              <th>{t('orders.date')}</th>
              <th>{t('orders.items')}</th>
              <th className="num">{t('orders.total')}</th>
              <th className="num">{t('orders.status')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} className="adash-empty">
                {t('orders.empty')}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
