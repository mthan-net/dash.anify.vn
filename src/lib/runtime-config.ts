import { dashConfig } from 'virtual:anify-dash/config';
import type { ResolvedDashConfig } from './config';

export function getDashConfig(): ResolvedDashConfig {
  return dashConfig;
}
