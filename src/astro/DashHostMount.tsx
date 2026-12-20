import { useMemo } from 'react';
import {
  createSameOriginApiAdapter,
  DashApp,
  type DashBootstrapData,
  type DashLocale,
} from '../react';
import '../react/styles/dash.css';

interface DashHostMountProps {
  basePath: string;
  apiBasePath?: string;
  homeUrl: string;
  initialBootstrap: DashBootstrapData;
  initialLocale: DashLocale;
}

export function DashHostMount({
  basePath,
  apiBasePath,
  homeUrl,
  initialBootstrap,
  initialLocale,
}: DashHostMountProps) {
  const adapter = useMemo(
    () => createSameOriginApiAdapter({ basePath, apiBasePath }),
    [basePath, apiBasePath],
  );
  return (
    <DashApp
      adapter={adapter}
      basePath={basePath}
      routing="history"
      homeUrl={homeUrl}
      initialBootstrap={initialBootstrap}
      initialLocale={initialLocale}
    />
  );
}
