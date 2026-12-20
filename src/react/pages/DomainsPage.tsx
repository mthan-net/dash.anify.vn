import { useEffect, useState, type FormEvent } from 'react';
import { createTranslator } from '../i18n';
import type { DashAdapter, DashDomainItem, DashLocale } from '../types';

interface DomainsPageProps {
  apiReady: boolean;
  locale: DashLocale;
  adapter: DashAdapter;
}

export function DomainsPage({ apiReady, locale, adapter }: DomainsPageProps) {
  const t = createTranslator(locale);
  const [domains, setDomains] = useState<DashDomainItem[]>([]);
  const [loading, setLoading] = useState(apiReady);
  const [hostname, setHostname] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [msg, setMsg] = useState<{ text: string; isErr: boolean } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const reload = async () => {
    setLoading(true);
    try {
      const res = await adapter.loadDomains();
      if (res.ok) setDomains(res.domains);
      else if (res.error) setMsg({ text: res.error, isErr: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (apiReady) void reload();
  }, [apiReady]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const host = hostname.trim();
    if (!host) return;
    setMsg({ text: t('domains.adding'), isErr: false });
    const res = await adapter.addDomain({ hostname: host, is_primary: isPrimary });
    if (!res.ok) {
      setMsg({ text: res.error || t('domains.addFailed'), isErr: true });
      return;
    }
    setHostname('');
    setIsPrimary(false);
    setMsg({ text: t('domains.added'), isErr: false });
    await reload();
  };

  const handleCheck = async (id: string) => {
    setBusyId(id);
    const res = await adapter.checkDomain(id);
    setBusyId(null);
    if (!res.ok) {
      setMsg({ text: res.error || t('domains.checkFailed'), isErr: true });
      return;
    }
    await reload();
  };

  const handleDelete = async (id: string) => {
    if (typeof window !== 'undefined' && !window.confirm(t('domains.deleteConfirm'))) {
      return;
    }
    setBusyId(id);
    const res = await adapter.deleteDomain(id);
    setBusyId(null);
    if (!res.ok) {
      setMsg({ text: res.error || t('domains.deleteFailed'), isErr: true });
      return;
    }
    await reload();
  };

  return (
    <section className="adash-panel">
      <div className="adash-panel-header">
        <h2>{t('domains.title')}</h2>
      </div>

      {!apiReady ? (
        <div className="adash-empty-box">{t('domains.apiNotConnected')}</div>
      ) : (
        <>
          <form className="adash-add-row" onSubmit={handleAdd}>
            <input
              type="text"
              placeholder="shop.example.com"
              value={hostname}
              onChange={(e) => setHostname(e.target.value)}
              required
              autoComplete="off"
            />
            <label className="adash-chk">
              <input
                type="checkbox"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
              />
              <span>{t('domains.primary')}</span>
            </label>
            <button type="submit" className="adash-btn-primary">
              {t('domains.add')}
            </button>
          </form>

          {msg && <p className={`adash-msg${msg.isErr ? ' err' : ' ok'}`}>{msg.text}</p>}

          <div className="adash-table-wrap">
            <table className="adash-table">
              <thead>
                <tr>
                  <th>{t('domains.colHostname')}</th>
                  <th>{t('domains.colStatus')}</th>
                  <th>{t('domains.colSsl')}</th>
                  <th>{t('domains.colDns')}</th>
                  <th className="num">{t('domains.colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="adash-empty">{t('common.loading')}</td>
                  </tr>
                ) : domains.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="adash-empty">{t('domains.empty')}</td>
                  </tr>
                ) : (
                  domains.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <strong className="adash-mono">{d.hostname}</strong>
                        {d.is_primary && <span className="adash-tag">{t('domains.primaryTag')}</span>}
                      </td>
                      <td>
                        <span className={`adash-pill ${d.status}`}>{d.status}</span>
                      </td>
                      <td className="adash-mono">{d.ssl_status}</td>
                      <td className="adash-dns-cell">
                        {d.verification_txt_name ? (
                          <div className="adash-mono adash-txt-note">
                            TXT: {d.verification_txt_name} = {d.verification_txt_value}
                          </div>
                        ) : (
                          <span className="adash-mono">—</span>
                        )}
                        {d.error_message && <div className="adash-err-note">{d.error_message}</div>}
                      </td>
                      <td className="num">
                        <button
                          type="button"
                          className="adash-act-btn"
                          disabled={busyId === d.id}
                          onClick={() => void handleCheck(d.id)}
                        >
                          {t('domains.check')}
                        </button>
                        <button
                          type="button"
                          className="adash-act-btn danger"
                          disabled={busyId === d.id}
                          onClick={() => void handleDelete(d.id)}
                        >
                          {t('domains.delete')}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
