import { useState } from 'react';
import { DashIcon } from '../icons';
import type { DashAdapter, DashFeatureModule, UserServiceItem } from '../types';

interface ModulesPageProps {
  modules: DashFeatureModule[];
  services: UserServiceItem[];
  adapter: DashAdapter;
  onModulesChange: (modules: DashFeatureModule[]) => void;
  onNavigate: (subpath: string) => void;
}

export function ModulesPage({
  modules,
  services,
  adapter,
  onModulesChange,
  onNavigate,
}: ModulesPageProps) {
  const [saveState, setSaveState] = useState<{ text: string; type: 'idle' | 'ok' | 'error' }>({
    text: '',
    type: 'idle',
  });

  const modulesService = services.find((s) => s.slug === 'modules');
  const enabledCount = modules.filter((m) => m.enabled).length;

  const handleToggle = async (key: string, nextVal: boolean) => {
    const nextList = modules.map((m) => (m.key === key ? { ...m, enabled: nextVal } : m));
    onModulesChange(nextList);
    setSaveState({ text: 'Đang lưu...', type: 'idle' });

    const payload: Record<string, boolean> = {};
    for (const m of nextList) payload[m.key] = m.enabled;

    const res = await adapter.saveModules(payload);
    if (!res.ok) {
      setSaveState({ text: res.error || 'Lưu thất bại', type: 'error' });
      return;
    }
    setSaveState({ text: 'Đã lưu', type: 'ok' });
  };

  return (
    <div className="adash-modules-page">
      <section className="adash-service-header">
        <div className="adash-service-header-main">
          <div className="adash-service-title-row">
            <h1>{modulesService?.name || 'Modules'}</h1>
            <span className="adash-status-badge">
              <span className="adash-status-dot" aria-hidden="true" />
              Đang kích hoạt
            </span>
          </div>
          <p className="adash-service-desc">
            {modulesService?.summary || 'Hệ thống module nghiệp vụ mở rộng cho workspace.'}
          </p>
        </div>
        <div className="adash-service-header-meta">
          <span className="adash-meta-count adash-tabular">
            {enabledCount}/{modules.length} đang bật
          </span>
          <span className={`adash-save-state ${saveState.type}`} aria-live="polite">
            {saveState.text}
          </span>
        </div>
      </section>

      <div className="adash-modules-grid">
        {modules.length === 0 ? (
          <div className="adash-empty-box">Chưa có module nào khả dụng trong workspace này.</div>
        ) : (
          modules.map((mod) => (
            <div
              key={mod.key}
              className={`adash-module-card${mod.enabled ? ' is-enabled' : ''}`}
            >
              <div className="adash-module-card-top">
                <div className="adash-module-icon" aria-hidden="true">
                  <DashIcon name={mod.icon} />
                </div>

                <label className="adash-toggle-switch" aria-label={`Bật hoặc tắt ${mod.name}`}>
                  <input
                    type="checkbox"
                    checked={mod.enabled}
                    onChange={(e) => void handleToggle(mod.key, e.target.checked)}
                  />
                  <span className="adash-toggle-track" aria-hidden="true" />
                </label>
              </div>

              <div className="adash-module-body">
                <div className="adash-module-name">{mod.name}</div>
                <div className="adash-module-desc">{mod.description}</div>
              </div>

              <div className="adash-module-footer">
                <span className="adash-module-state">
                  {mod.enabled ? 'Đang bật' : 'Đang tắt'}
                </span>
                {mod.enabled && (
                  <button
                    type="button"
                    className="adash-module-open-link"
                    onClick={() => onNavigate(mod.subpath)}
                  >
                    Mở module
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
