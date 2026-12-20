export type UserStatus = 'active' | 'invited' | 'disabled';

export type DashLocale = 'vi' | 'en';

export type DashRoutingMode = 'history' | 'memory';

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

export type LoginMethod = 'username' | 'email' | 'phone';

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

export interface DashFeatureModule {
  key: string;
  name: string;
  description: string;
  subpath: string;
  icon: DashPageIcon;
  enabled: boolean;
}

export interface DashDomainItem {
  id: string;
  hostname: string;
  is_primary: boolean;
  status: string;
  ssl_status: string;
  verification_txt_name: string;
  verification_txt_value: string;
  error_message: string;
  created_at: string;
}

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
  primaryDomain?: string;
  logoUrl?: string;
}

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

export interface DashOptions {
  /** Allow new users to self-register (default: true) */
  allowRegistration?: boolean;
  /** Require admin approval after registration (default: false) */
  requireApproval?: boolean;
  /** Allow users to edit their profile fields (default: true) */
  allowProfileEdit?: boolean;
  /** Minimum password length (default: 6) */
  minPasswordLength?: number;
  /** Allowed login identifiers (default: ['username', 'email', 'phone']) */
  loginMethods?: LoginMethod[];
  /** Enable multi-language support & language switcher (default: true). When false, forces `defaultLanguage`. */
  multiLanguage?: boolean;
  /** Default language when user has no saved preference or when `multiLanguage` is false (default: 'en') */
  defaultLanguage?: DashLocale;
  /** Show color-scheme & theme picker in topbar/auth (default: true) */
  showThemePicker?: boolean;
  /** Show language switcher (default: true; automatically false when `multiLanguage` is false) */
  showLanguageSwitcher?: boolean;
  /** Show workspace export button in topbar (default: true) */
  showExportButton?: boolean;
  /** Default color scheme id when user has no saved preference (default: 'default') */
  defaultScheme?: string;
  /** @deprecated Use `defaultLanguage` */
  defaultLocale?: DashLocale;
}

export interface ResolvedDashOptions {
  allowRegistration: boolean;
  requireApproval: boolean;
  allowProfileEdit: boolean;
  minPasswordLength: number;
  loginMethods: LoginMethod[];
  multiLanguage: boolean;
  defaultLanguage: DashLocale;
  showThemePicker: boolean;
  showLanguageSwitcher: boolean;
  showExportButton: boolean;
  defaultScheme: string;
  defaultLocale: DashLocale;
}

export interface DashBootstrapData {
  user: PublicUserRecord | null;
  brand: DashBrandInfo;
  userSettings: DashUserSettings;
  /** Optional dashboard options returned by GET /dash/options */
  options?: DashOptions;
  services: UserServiceItem[];
  modules: DashFeatureModule[];
  /** Optional sidebar navigation structure supplied by the host backend */
  navGroups?: DashNavGroup[];
  apiReady: boolean;
}

export interface DashAuthResult {
  ok: boolean;
  user?: PublicUserRecord;
  pendingApproval?: boolean;
  error?: string;
}

export interface DashNavExtension {
  subpath: string;
  label: string;
  icon: DashPageIcon;
  group?: string;
}

export interface DashAdapter {
  getBootstrap: () => Promise<DashBootstrapData>;
  login: (input: { identifier: string; password: string }) => Promise<DashAuthResult>;
  register: (input: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<DashAuthResult>;
  logout: () => Promise<void>;
  updateProfile: (input: {
    fullName: string;
    email: string;
    phone: string;
    password?: string;
  }) => Promise<{ ok: boolean; user?: PublicUserRecord; error?: string }>;
  loadDomains: () => Promise<{ ok: boolean; domains: DashDomainItem[]; error?: string }>;
  addDomain: (input: {
    hostname: string;
    is_primary: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  checkDomain: (id: string) => Promise<{ ok: boolean; error?: string }>;
  deleteDomain: (id: string) => Promise<{ ok: boolean; error?: string }>;
  saveModules: (
    modules: Record<string, boolean>,
  ) => Promise<{ ok: boolean; modules?: Record<string, boolean>; error?: string }>;
  getExportUrl?: () => string | null;
}
