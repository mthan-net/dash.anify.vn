import { AsyncLocalStorage } from 'node:async_hooks';

export type Locale = 'vi' | 'en';

export const LOCALE_COOKIE = 'anify_locale';

export const SUPPORTED_LOCALES: ReadonlyArray<{ code: Locale; short: string; label: string }> = [
  { code: 'vi', short: 'VI', label: 'Tiếng Việt' },
  { code: 'en', short: 'EN', label: 'English' },
];

const localeStorage = new AsyncLocalStorage<Locale>();

export function isValidLocale(val: unknown): val is Locale {
  return val === 'vi' || val === 'en';
}

export function normalizeLocale(val: unknown): Locale {
  return val === 'en' ? 'en' : 'vi';
}

export function runWithLocale<T>(locale: Locale, fn: () => Promise<T> | T): Promise<T> | T {
  return localeStorage.run(locale, fn);
}

export function getActiveLocale(): Locale {
  return localeStorage.getStore() ?? 'vi';
}

const MESSAGES: Record<Locale, Record<string, string>> = {
  vi: {
    'common.account': 'Tài khoản',
    'common.home': 'Trang chủ',
    'common.theme': 'Giao diện',
    'common.lightMode': 'Chế độ sáng',
    'common.darkMode': 'Chế độ tối',
    'common.toggleTheme': 'Đổi giao diện sáng/tối',
    'common.language': 'Ngôn ngữ',
    'common.signOut': 'Đăng xuất',

    'nav.overview': 'Tổng quan',
    'nav.menu': 'Quản lý',
    'nav.users': 'Người dùng',
    'nav.profile': 'Hồ sơ cá nhân',
    'nav.memberPortal': 'Cổng thành viên',
    'nav.website': 'Website',
    'nav.modules': 'Modules',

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

    'nav.overview': 'Overview',
    'nav.menu': 'Management',
    'nav.users': 'Users',
    'nav.profile': 'Profile',
    'nav.memberPortal': 'Member Portal',
    'nav.website': 'Website',
    'nav.modules': 'Modules',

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

export function t(key: string, params?: Record<string, string | number>): string {
  const locale = getActiveLocale();
  const template = MESSAGES[locale]?.[key] ?? MESSAGES.vi[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    params[name] !== undefined ? String(params[name]) : `{${name}}`,
  );
}
