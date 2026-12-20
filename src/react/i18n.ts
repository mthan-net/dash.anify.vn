import type { DashLocale } from './types';

export const LOCALE_COOKIE = 'dash_locale';
const LEGACY_LOCALE_COOKIE = 'anify_locale';

export const SUPPORTED_LOCALES: ReadonlyArray<{ code: DashLocale; short: string; label: string }> =
  [
    { code: 'vi', short: 'VI', label: 'Tiếng Việt' },
    { code: 'en', short: 'EN', label: 'English' },
  ];

const MESSAGES: Record<DashLocale, Record<string, string>> = {
  vi: {
    'common.account': 'Tài khoản',
    'common.home': 'Trang chủ',
    'common.theme': 'Giao diện',
    'common.lightMode': 'Chế độ sáng',
    'common.darkMode': 'Chế độ tối',
    'common.toggleTheme': 'Đổi giao diện sáng/tối',
    'common.language': 'Ngôn ngữ',
    'common.signOut': 'Đăng xuất',
    'common.light': 'Sáng',
    'common.dark': 'Tối',
    'common.system': 'Hệ thống',
    'common.colorMode': 'Chế độ màu',
    'common.colorScheme': 'Bảng màu',
    'common.chooseScheme': 'Chọn giao diện & chế độ màu',
    'common.accountOptions': 'Tùy chọn tài khoản',
    'common.openMenu': 'Mở menu',
    'common.show': 'Hiện',
    'common.hide': 'Ẩn',
    'common.loading': 'Đang tải...',

    'overview.eyebrow': 'Không gian làm việc',
    'overview.greeting': 'Xin chào, {name}',
    'overview.desc': 'Chào mừng bạn quay trở lại. Chọn một mục ở thanh bên trái để bắt đầu quản lý website và dữ liệu của bạn.',

    'domains.title': 'Tên miền tùy chỉnh',
    'domains.apiNotConnected': 'Chưa kết nối tới API quản lý tên miền. Vui lòng đăng nhập lại hoặc cấu hình API endpoint.',
    'domains.primary': 'Domain chính',
    'domains.primaryTag': 'Chính',
    'domains.add': 'Thêm tên miền',
    'domains.adding': 'Đang đăng ký tên miền...',
    'domains.added': 'Đã thêm tên miền.',
    'domains.addFailed': 'Không thể thêm tên miền.',
    'domains.check': 'Kiểm tra',
    'domains.checkFailed': 'Kiểm tra thất bại.',
    'domains.delete': 'Xóa',
    'domains.deleteConfirm': 'Xóa tên miền này khỏi hệ thống?',
    'domains.deleteFailed': 'Xóa thất bại.',
    'domains.colHostname': 'Hostname',
    'domains.colStatus': 'Trạng thái',
    'domains.colSsl': 'SSL',
    'domains.colDns': 'Xác thực DNS',
    'domains.colActions': 'Thao tác',
    'domains.empty': 'Chưa có tên miền nào.',

    'modules.activeBadge': 'Đang kích hoạt',
    'modules.defaultSummary': 'Hệ thống module nghiệp vụ mở rộng cho workspace.',
    'modules.enabledCount': '{active}/{total} đang bật',
    'modules.empty': 'Chưa có module nào khả dụng trong workspace này.',
    'modules.on': 'Đang bật',
    'modules.off': 'Đang tắt',
    'modules.open': 'Mở module',
    'modules.saving': 'Đang lưu...',
    'modules.saved': 'Đã lưu',
    'modules.saveFailed': 'Lưu thất bại',

    'nav.overview': 'Tổng quan',
    'nav.menu': 'Quản lý',
    'nav.users': 'Người dùng',
    'nav.profile': 'Hồ sơ cá nhân',
    'nav.memberPortal': 'Cổng thành viên',
    'nav.website': 'Website',
    'nav.modules': 'Modules',
    'nav.domains': 'Tên miền',

    'mod.catalog': 'Sản phẩm',
    'mod.products': 'Sản phẩm',
    'mod.sale': 'Bán hàng',
    'mod.orders': 'Đơn hàng',
    'mod.articles': 'Bài viết',
    'mod.services': 'Dịch vụ',
    'mod.academy': 'Học viện',

    'user.orders': 'Đơn hàng',
    'user.downloadPackage': 'Tải gói độc lập',
    'user.selfHostDesc': 'Xuất dữ liệu để tự vận hành (self-host)',

    'orders.code': 'Mã đơn',
    'orders.date': 'Ngày đặt',
    'orders.items': 'Sản phẩm',
    'orders.total': 'Tổng tiền',
    'orders.status': 'Trạng thái',
    'orders.empty': 'Chưa có đơn hàng nào.',

    'profile.title': 'Hồ sơ cá nhân',
    'profile.personalInfo': 'Thông tin cá nhân',
    'profile.newPassword': 'Mật khẩu mới',
    'profile.newPasswordPlaceholder': 'Để trống nếu không đổi mật khẩu',
    'profile.saveChanges': 'Lưu thay đổi',
    'profile.saving': 'Đang lưu...',
    'profile.saved': 'Đã lưu thành công',
    'profile.saveFailed': 'Không thể lưu thay đổi',

    'auth.loginTitle': 'Đăng nhập',
    'auth.registerTitle': 'Đăng ký',
    'auth.loginSub': 'Đăng nhập để quản lý workspace và dịch vụ của bạn.',
    'auth.registerSub': 'Tạo tài khoản mới để bắt đầu sử dụng.',
    'auth.asideFallback': 'Nền tảng quản trị workspace và dịch vụ tập trung.',
    'auth.username': 'Tên đăng nhập',
    'auth.fullName': 'Họ và tên',
    'auth.email': 'Email',
    'auth.phone': 'Số điện thoại',
    'auth.password': 'Mật khẩu',
    'auth.or': 'hoặc',
    'auth.enterField': 'Nhập {field}',
    'auth.enterPassword': 'Nhập mật khẩu',
    'auth.togglePassword': 'Hiện/ẩn mật khẩu',
    'auth.noAccount': 'Chưa có tài khoản?',
    'auth.hasAccount': 'Đã có tài khoản?',
    'auth.registerNow': 'Đăng ký ngay',
    'auth.createAccount': 'Tạo tài khoản',
    'auth.errRegistrationDisabled': 'Hệ thống đang tắt đăng ký tài khoản mới.',
    'auth.errMissingUsernamePassword': 'Vui lòng nhập tên đăng nhập và mật khẩu.',
    'auth.errMinPassword': 'Mật khẩu phải có ít nhất {min} ký tự.',
    'auth.errCreateFailed': 'Không thể tạo tài khoản.',
    'auth.noticePendingApproval': 'Tài khoản đã được tạo và đang chờ duyệt.',
    'auth.errMissingCredentials': 'Vui lòng nhập thông tin đăng nhập và mật khẩu.',
    'auth.errInvalidCredentials': 'Thông tin đăng nhập không chính xác.',
    'auth.errAccountInactive': 'Tài khoản của bạn đang bị tạm khóa hoặc chưa kích hoạt.',
  },
  en: {
    'common.account': 'Account',
    'common.home': 'Home',
    'common.theme': 'Theme',
    'common.lightMode': 'Light mode',
    'common.darkMode': 'Dark mode',
    'common.toggleTheme': 'Toggle light/dark theme',
    'common.language': 'Language',
    'common.signOut': 'Sign out',
    'common.light': 'Light',
    'common.dark': 'Dark',
    'common.system': 'System',
    'common.colorMode': 'Color mode',
    'common.colorScheme': 'Color Scheme',
    'common.chooseScheme': 'Choose color scheme & theme',
    'common.accountOptions': 'Account options',
    'common.openMenu': 'Open menu',
    'common.show': 'Show',
    'common.hide': 'Hide',
    'common.loading': 'Loading...',

    'overview.eyebrow': 'Workspace',
    'overview.greeting': 'Hello, {name}',
    'overview.desc': 'Welcome back. Choose an item from the sidebar to manage your workspace and services.',

    'domains.title': 'Custom Domains',
    'domains.apiNotConnected': 'Not connected to the domains API. Please sign in again or configure your API endpoint.',
    'domains.primary': 'Primary domain',
    'domains.primaryTag': 'Primary',
    'domains.add': 'Add domain',
    'domains.adding': 'Registering domain...',
    'domains.added': 'Domain added.',
    'domains.addFailed': 'Could not add domain.',
    'domains.check': 'Verify',
    'domains.checkFailed': 'Verification failed.',
    'domains.delete': 'Delete',
    'domains.deleteConfirm': 'Remove this domain from the system?',
    'domains.deleteFailed': 'Delete failed.',
    'domains.colHostname': 'Hostname',
    'domains.colStatus': 'Status',
    'domains.colSsl': 'SSL',
    'domains.colDns': 'DNS Verification',
    'domains.colActions': 'Actions',
    'domains.empty': 'No domains yet.',

    'modules.activeBadge': 'Active',
    'modules.defaultSummary': 'Extensible business modules for your workspace.',
    'modules.enabledCount': '{active}/{total} enabled',
    'modules.empty': 'No modules available in this workspace.',
    'modules.on': 'Enabled',
    'modules.off': 'Disabled',
    'modules.open': 'Open module',
    'modules.saving': 'Saving...',
    'modules.saved': 'Saved',
    'modules.saveFailed': 'Save failed',

    'nav.overview': 'Overview',
    'nav.menu': 'Management',
    'nav.users': 'Users',
    'nav.profile': 'Profile',
    'nav.memberPortal': 'Member Portal',
    'nav.website': 'Website',
    'nav.modules': 'Modules',
    'nav.domains': 'Domains',

    'mod.catalog': 'Products',
    'mod.products': 'Products',
    'mod.sale': 'Sales',
    'mod.orders': 'Orders',
    'mod.articles': 'Articles',
    'mod.services': 'Services',
    'mod.academy': 'Academy',

    'user.orders': 'Orders',
    'user.downloadPackage': 'Export bundle',
    'user.selfHostDesc': 'Export standalone self-host bundle',

    'orders.code': 'Order ID',
    'orders.date': 'Date',
    'orders.items': 'Items',
    'orders.total': 'Total',
    'orders.status': 'Status',
    'orders.empty': 'No orders yet.',

    'profile.title': 'Profile',
    'profile.personalInfo': 'Personal Information',
    'profile.newPassword': 'New password',
    'profile.newPasswordPlaceholder': 'Leave blank to keep current password',
    'profile.saveChanges': 'Save changes',
    'profile.saving': 'Saving...',
    'profile.saved': 'Saved',
    'profile.saveFailed': 'Failed to save changes',

    'auth.loginTitle': 'Sign in',
    'auth.registerTitle': 'Register',
    'auth.loginSub': 'Sign in to manage your workspace and services.',
    'auth.registerSub': 'Create a new account to get started.',
    'auth.asideFallback': 'Unified workspace and service management portal.',
    'auth.username': 'Username',
    'auth.fullName': 'Full name',
    'auth.email': 'Email',
    'auth.phone': 'Phone',
    'auth.password': 'Password',
    'auth.or': 'or',
    'auth.enterField': 'Enter {field}',
    'auth.enterPassword': 'Enter password',
    'auth.togglePassword': 'Show/hide password',
    'auth.noAccount': "Don't have an account?",
    'auth.hasAccount': 'Already have an account?',
    'auth.registerNow': 'Register now',
    'auth.createAccount': 'Create account',
    'auth.errRegistrationDisabled': 'New account registration is currently disabled.',
    'auth.errMissingUsernamePassword': 'Please enter username and password.',
    'auth.errMinPassword': 'Password must be at least {min} characters.',
    'auth.errCreateFailed': 'Could not create account.',
    'auth.noticePendingApproval': 'Account created and pending approval.',
    'auth.errMissingCredentials': 'Please enter your credentials and password.',
    'auth.errInvalidCredentials': 'Invalid credentials.',
    'auth.errAccountInactive': 'Your account is inactive or disabled.',
  },
};

export function createTranslator(locale: DashLocale) {
  return function t(key: string, params?: Record<string, string | number>): string {
    const template = MESSAGES[locale]?.[key] ?? MESSAGES.vi[key] ?? key;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (_, name: string) =>
      params[name] !== undefined ? String(params[name]) : `{${name}}`,
    );
  };
}

export function readSavedLocale(): DashLocale | null {
  if (typeof document === 'undefined') return null;
  const match =
    document.cookie.match(/(?:^|;\s*)dash_locale=(vi|en)(?:;|$)/) ??
    document.cookie.match(/(?:^|;\s*)anify_locale=(vi|en)(?:;|$)/);
  if (match?.[1] === 'en' || match?.[1] === 'vi') return match[1];
  try {
    const saved = localStorage.getItem('dash_locale') ?? localStorage.getItem('anify_locale');
    if (saved === 'en' || saved === 'vi') return saved;
  } catch {
    // ignore
  }
  return null;
}

export function readInitialLocale(fallback: DashLocale = 'en'): DashLocale {
  return readSavedLocale() ?? fallback;
}

export function persistLocale(locale: DashLocale): void {
  if (typeof document !== 'undefined') {
    document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax`;
    document.cookie = `${LEGACY_LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; samesite=lax`;
  }
  try {
    localStorage.setItem('dash_locale', locale);
  } catch {
    // ignore
  }
}
