import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Users,
  MessageSquare,
  Image,
  Settings,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LogoMark } from '../../components/ui';

const LINKS = [
  { to: '/admin', end: true, label: 'داشبورد', icon: LayoutDashboard },
  { to: '/admin/products', label: 'محصولات', icon: Package },
  { to: '/admin/categories', label: 'دسته‌بندی‌ها', icon: Layers },
  { to: '/admin/orders', label: 'سفارش‌ها', icon: ShoppingBag },
  { to: '/admin/customers', label: 'مشتریان', icon: Users },
  { to: '/admin/reviews', label: 'نظرات', icon: MessageSquare },
  { to: '/admin/content', label: 'محتوای سایت', icon: Image },
  { to: '/admin/settings', label: 'تنظیمات', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  const nav = (
    <nav className="flex flex-col gap-0.5 p-3">
      {LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[12.5px] transition ${
              isActive ? 'bg-brand text-white' : 'text-white/65 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          <link.icon size={17} />
          {link.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 right-0 z-40 hidden w-60 flex-col bg-night lg:flex">
        <div className="flex h-[68px] items-center gap-2 border-b border-white/10 px-4">
          <LogoMark size={34} />
          <div>
            <p className="text-[15px] font-extrabold text-white">
              دیجی <span className="text-brand">کیلومتر</span>
            </p>
            <p className="text-[10px] text-white/40">پنل مدیریت فروشگاه</p>
          </div>
        </div>
        {nav}
        <div className="mt-auto space-y-1 border-t border-white/10 p-3">
          <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-white/60 hover:text-white">
            <ExternalLink size={15} /> مشاهده سایت
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-rose-400 hover:bg-white/5"
          >
            <LogOut size={15} /> خروج
          </button>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-night/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-64 overflow-y-auto bg-night">
            <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-4">
              <span className="text-sm font-bold text-white">پنل مدیریت</span>
              <button type="button" onClick={() => setOpen(false)} className="text-white/60" aria-label="بستن">
                <X size={19} />
              </button>
            </div>
            {nav}
            <div className="p-3">
              <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-white/60">
                <ExternalLink size={15} /> مشاهده سایت
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="lg:mr-60">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur lg:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line lg:hidden"
              aria-label="منوی مدیریت"
            >
              <Menu size={18} />
            </button>
            <span className="text-[12px] text-muted">پنل مدیریت دیجی کیلومتر</span>
          </div>
          <div className="flex items-center gap-3 text-[12px]">
            <span className="hidden text-muted sm:inline">{user?.name}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-night text-[11px] font-bold text-white">
              {user?.name?.slice(0, 1)}
            </span>
          </div>
        </header>
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
