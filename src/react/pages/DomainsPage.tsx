import { useEffect, useState, type FormEvent } from 'react';
import type { DashAdapter, DashDomainItem } from '../types';

interface DomainsPageProps {
  apiReady: boolean;
  adapter: DashAdapter;
}

export function DomainsPage({ apiReady, adapter }: DomainsPageProps) {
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
    setMsg({ text: 'Đang đăng ký tên miền với Cloudflare...', isErr: false });
    const res = await adapter.addDomain({ hostname: host, is_primary: isPrimary });
    if (!res.ok) {
      setMsg({ text: res.error || 'Không thể thêm tên miền.', isErr: true });
      return;
    }
    setHostname('');
    setIsPrimary(false);
    setMsg({ text: 'Đã thêm tên miền.', isErr: false });
    await reload();
  };

  const handleCheck = async (id: string) => {
    setBusyId(id);
    const res = await adapter.checkDomain(id);
    setBusyId(null);
    if (!res.ok) {
      setMsg({ text: res.error || 'Kiểm tra thất bại.', isErr: true });
      return;
    }
    await reload();
  };

  const handleDelete = async (id: string) => {
    if (typeof window !== 'undefined' && !window.confirm('Xóa tên miền này khỏi hệ thống và Cloudflare?')) {
      return;
    }
    setBusyId(id);
    const res = await adapter.deleteDomain(id);
    setBusyId(null);
    if (!res.ok) {
      setMsg({ text: res.error || 'Xóa thất bại.', isErr: true });
      return;
    }
    await reload();
  };

  return (
    <section className="adash-panel">
      <div className="adash-panel-header">
        <h2>Tên miền tùy chỉnh</h2>
      </div>

      {!apiReady ? (
        <div className="adash-empty-box">
          Chưa kết nối tới Anify API. Vui lòng đăng nhập lại hoặc cấu hình <code>ANIFY_API_URL</code>.
        </div>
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
              <span>Domain chính</span>
            </label>
            <button type="submit" className="adash-btn-primary">
              Thêm tên miền
            </button>
          </form>

          {msg && <p className={`adash-msg${msg.isErr ? ' err' : ' ok'}`}>{msg.text}</p>}

          <div className="adash-table-wrap">
            <table className="adash-table">
              <thead>
                <tr>
                  <th>Hostname</th>
                  <th>Trạng thái</th>
                  <th>SSL</th>
                  <th>Xác thực DNS</th>
                  <th className="num">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="adash-empty">Đang tải...</td>
                  </tr>
                ) : domains.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="adash-empty">Chưa có tên miền nào.</td>
                  </tr>
                ) : (
                  domains.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <strong className="adash-mono">{d.hostname}</strong>
                        {d.is_primary && <span className="adash-tag">Chính</span>}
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
                          Kiểm tra
                        </button>
                        <button
                          type="button"
                          className="adash-act-btn danger"
                          disabled={busyId === d.id}
                          onClick={() => void handleDelete(d.id)}
                        >
                          Xóa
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
