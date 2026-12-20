import { bindings, defineConfig } from 'cf/config';

const env = typeof process !== 'undefined' && process.env ? process.env : {};
const primaryDomain = (env.PRIMARY_DOMAIN || 'dash.anify.vn').trim();
const apiUrl = (env.ANIFY_API_URL || 'https://api.anify.vn').trim();

export default defineConfig({
  worker: {
    name: 'dash-anify-vn',
    compatibilityDate: '2026-01-01',
    compatibilityFlags: ['nodejs_compat'],
    env: {
      PRIMARY_DOMAIN: bindings.text(primaryDomain),
      ANIFY_API_URL: bindings.text(apiUrl),
    },
  },
});
