import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createRestApiAdapter, createSameOriginApiAdapter, DashApp } from '../react';
import '../react/styles/dash.css';

const env = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {});
const apiUrl = (env.VITE_DASH_API_URL || env.VITE_ANIFY_API_URL || '').trim();
const apiPrefix = env.VITE_DASH_API_PREFIX;
const apiBasePath = (env.VITE_DASH_API_BASE_PATH || '').trim();
const basePath = (env.VITE_DASH_BASE_PATH || '').trim();
const homeUrl = (env.VITE_DASH_HOME_URL || '').trim() || undefined;
const brandName = (env.VITE_DASH_BRAND_NAME || 'Dashboard').trim();
const logoUrl = (env.VITE_DASH_LOGO_URL || '').trim() || undefined;

const adapter = apiUrl
  ? createRestApiAdapter({
      apiUrl,
      ...(apiPrefix !== undefined ? { apiPrefix } : {}),
      brand: {
        storeName: brandName,
        primaryDomain: window.location.hostname || '',
        logoUrl,
      },
    })
  : createSameOriginApiAdapter({ basePath, apiBasePath: apiBasePath || undefined });

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <DashApp adapter={adapter} basePath={basePath} routing="history" homeUrl={homeUrl} />
    </StrictMode>,
  );
}
