export type UserStatus = 'active' | 'invited' | 'disabled';

export interface PublicUserRecord {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phone: string;
  roleId: string;
  planId: string | null;
  serviceIds: string[];
  status: UserStatus;
  avatarUrl: string;
  allowedModules: Record<string, boolean>;
  settings: Record<string, unknown>;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiUserRow {
  id: string;
  username: string;
  email?: string;
  phone?: string;
  full_name?: string;
  role_id?: string | null;
  plan_id?: string | null;
  service_ids?: string[];
  status?: UserStatus;
  avatar_url?: string;
  data_prefix?: string;
  api_token_prefix?: string;
  allowed_modules?: Record<string, boolean>;
  settings?: Record<string, unknown>;
  last_login_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface UserServiceActivation {
  status: 'active' | 'inactive' | 'suspended';
  plan_id: string | null;
  config: Record<string, unknown>;
  activated_at: string | null;
  expires_at: string | null;
}

export interface UserServiceItem {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: string;
  icon: string;
  is_default: boolean;
  sort_order: number;
  status: 'active' | 'draft' | 'archived';
  activated: boolean;
  activation: UserServiceActivation | null;
}

export type DashPageIcon =
  | 'overview'
  | 'profile'
  | 'users'
  | 'routes'
  | 'layout'
  | 'pages'
  | 'products'
  | 'orders'
  | 'articles'
  | 'services'
  | 'academy'
  | 'modules'
  | 'multisite';

export interface DashFeatureModule {
  key: string;
  name: string;
  description: string;
  /** Path relative to dash basePath, e.g. '/catalog', '/sale', '/articles' */
  subpath: string;
  icon: DashPageIcon;
  enabled: boolean;
}

export type LoginMethod = 'username' | 'email' | 'phone';

export interface DashUserSettings {
  allowRegistration: boolean;
  requireApproval: boolean;
  allowProfileEdit: boolean;
  allowAvatarUpload: boolean;
  minPasswordLength: number;
  sessionTtlDays: number;
  defaultRoleId: string;
  loginMethods: LoginMethod[];
  loginRedirectPath: string;
}

export interface DashBrandInfo {
  storeName: string;
  tagline: string;
}

/**
 * Optional bridge provided by a host Astro app (e.g. anify.vn) via `context.locals.dashHost`
 * when `@anify/dash` is embedded under a prefix like `/dash`.
 * In standalone mode (`dash.anify.vn`), this is omitted and built-in API defaults are used.
 */
export interface DashNavSubItem {
  subpath: string;
  label: string;
  icon: DashPageIcon;
}

export interface DashNavItem {
  subpath: string;
  label: string;
  icon: DashPageIcon;
  children?: DashNavSubItem[];
}

export interface DashNavGroup {
  label: string;
  items: DashNavItem[];
}

export interface DashHostBridge {
  getBrandInfo?: () => Promise<DashBrandInfo>;
  loadUserSettings?: () => Promise<DashUserSettings>;
  loadFeatureModules?: () => Promise<DashFeatureModule[]>;
  saveFeatureModules?: (modules: Record<string, boolean>) => Promise<Record<string, boolean>>;
  getNavGroups?: (ctx: {
    services: UserServiceItem[];
    modules: DashFeatureModule[];
  }) => Promise<DashNavGroup[]> | DashNavGroup[];
  /** Optional local-mode fallbacks when ANIFY_API_URL is not configured */
  localFindUserById?: (userId: string) => Promise<PublicUserRecord | null>;
  localLogin?: (
    identifier: string,
    password: string,
    loginMethods: LoginMethod[],
  ) => Promise<{ user?: PublicUserRecord; error?: string }>;
  localRegister?: (input: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    roleId: string;
    requireApproval: boolean;
  }) => Promise<{ user?: PublicUserRecord; pendingApproval?: boolean; error?: string }>;
  localUpdateProfile?: (
    userId: string,
    input: {
      fullName?: string;
      email?: string;
      phone?: string;
      password?: string;
      settings?: Record<string, unknown>;
    },
  ) => Promise<PublicUserRecord | null>;
  localExportBundle?: (userId: string) => Promise<{ filename: string; buffer: Uint8Array }>;
  localHandleUpload?: (request: Request) => Promise<Response>;
}
