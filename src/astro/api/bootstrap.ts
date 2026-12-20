import type { APIRoute } from 'astro';
import { isAnifyApiEnabled } from '../../lib/api';
import { DEFAULT_USER_SETTINGS } from '../../lib/auth';
import { getPrimaryDomain } from '../../lib/env';
import { getDashConfig } from '../../lib/runtime-config';
import { loadDashFeatureModules, loadUserServices } from '../../lib/services';
import type { DashBootstrapData } from '../../react/types';

export const GET: APIRoute = async ({ locals, url }) => {
  const dashConfig = getDashConfig();
  const host = locals.dashHost;
  const currentUser = locals.currentUser ?? null;

  const [brandInfo, userSettings, services, modules] = await Promise.all([
    host?.getBrandInfo
      ? host.getBrandInfo()
      : Promise.resolve({ storeName: dashConfig.brandName, tagline: '' }),
    host?.loadUserSettings
      ? host.loadUserSettings()
      : Promise.resolve(DEFAULT_USER_SETTINGS),
    currentUser ? loadUserServices(locals.userApiToken) : Promise.resolve([]),
    currentUser ? loadDashFeatureModules(host, currentUser) : Promise.resolve([]),
  ]);

  const navGroups =
    currentUser && host?.getNavGroups
      ? await host.getNavGroups({ services, modules })
      : [];

  const payload: DashBootstrapData = {
    user: currentUser,
    brand: {
      storeName: brandInfo.storeName || dashConfig.brandName || 'Dashboard',
      tagline: brandInfo.tagline || '',
      primaryDomain: getPrimaryDomain() || url.hostname,
      logoUrl: dashConfig.logoUrl || undefined,
    },
    userSettings,
    services,
    modules,
    navGroups,
    apiReady: isAnifyApiEnabled() && Boolean(locals.userApiToken),
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
};
