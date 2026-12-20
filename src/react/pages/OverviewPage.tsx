import type { PublicUserRecord } from '../types';

export function OverviewPage({ user }: { user: PublicUserRecord }) {
  const displayName = user.fullName || user.username;
  return (
    <section className="adash-welcome-card">
      <p className="adash-welcome-eyebrow">Workspace</p>
      <h1>Xin chào, {displayName}</h1>
      <p className="adash-welcome-desc">
        Chào mừng bạn quay trở lại. Chọn một mục ở thanh bên trái để bắt đầu quản lý website và dữ liệu của bạn.
      </p>
    </section>
  );
}
