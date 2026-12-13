import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, Heart, MapPin, UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { faNum } from '../../lib/format';

const LINKS = [
  { to: '/account', end: true, label: 'داشبورد', icon: LayoutDashboard },
  { to: '/account/orders', label: 'سفارش‌های من', icon: Package },
  { to: '/account/wishlist', label: 'علاقه‌مندی‌ها', icon: Heart },
  { to: '/account/addresses', label: 'آدرس‌ها', icon: MapPin },
  { to: '/account/profile', label: 'اطلاعات حساب', icon: UserCircle },
];

export default function AccountLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="container-x py-7">
      <div className="grid gap-5 lg:grid-cols-[250px_1fr]">
        <aside>
          <div className="card overflow-hidden">
            <div className="border-b border-line bg-surface/60 px-4 py-4">
              <p className="text-sm font-bold">{user?.name}</p>
              <p className="mt-0.5 text-[11.5px] text-muted" dir="ltr">{user?.email}</p>
              {user?.phone && <p className="mt-0.5 text-[11.5px] text-muted">{faNum(user.phone)}</p>}
            </div>
            <nav className="p-2">
              {LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] transition ${
                      isActive ? 'bg-brand-soft font-medium text-brand' : 'text-ink/75 hover:bg-surface'
                    }`
                  }
                >
                  <link.icon size={16} />
                  {link.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => logout()}
                className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={16} />
                خروج از حساب
              </button>
            </nav>
          </div>
        </aside>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
