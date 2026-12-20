import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createAnifyApiAdapter, DashApp } from '../react';
import '../react/styles/dash.css';

const env = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {});
const apiUrl = (env.VITE_ANIFY_API_URL || 'https://api.anify.vn').trim();
const basePath = (env.VITE_DASH_BASE_PATH || '').trim();
const homeUrl = (env.VITE_DASH_HOME_URL || 'https://anify.vn').trim();
const brandName = (env.VITE_DASH_BRAND_NAME || 'Anify').trim();

const adapter = createAnifyApiAdapter({
  apiUrl,
  brand: {
    storeName: brandName,
    primaryDomain: window.location.hostname || 'dash.anify.vn',
    logoUrl: '/logo.png',
  },
});

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <DashApp adapter={adapter} basePath={basePath} routing="history" homeUrl={homeUrl} />
    </StrictMode>,
  );
}
