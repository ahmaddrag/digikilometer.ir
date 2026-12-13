import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ShoppingCart,
  User,
  Menu,
  X,
  ChevronDown,
  Headphones,
  MapPin,
  Phone,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { faNum } from '../../lib/format';
import { api } from '../../lib/api';
import { LogoMark } from '../ui';
import SearchBox from './SearchBox';

const NAV = [
  { to: '/', label: 'صفحه اصلی', end: true },
  { to: '/shop', label: 'فروشگاه' },
  { to: '/shop', label: 'دسته‌بندی محصولات', categories: true },
  { to: '/category/automatic-cluster', label: 'صفحه کیلومتر اتوماتیک' },
  { to: '/category/digital-cluster', label: 'کلاستر دیجیتال' },
  { to: '/compatibility', label: 'دسترسی سریع' },
  { to: '/contact', label: 'تماس با ما' },
];

const QUICK_LINKS = [
  { to: '/compatibility', label: 'جستجوی سازگاری خودرو' },
  { to: '/account/orders', label: 'پیگیری سفارش' },
  { to: '/about', label: 'درباره دیجی کیلومتر' },
  { to: '/contact', label: 'پشتیبانی تخصصی' },
];

function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="دیجی کیلومتر">
      <LogoMark size={40} />
      <span className="text-[20px] font-extrabold tracking-tight text-white">
        دیجی <span className="text-brand">کیلومتر</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  useEffect(() => {
    api('/categories')
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenu(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 bg-night text-white shadow-[0_1px_0_rgba(255,255,255,.06)]">
      <div className="container-x">
        <div className="flex h-[68px] items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white/80 lg:hidden"
              aria-label="باز کردن منو"
            >
              <Menu size={19} />
            </button>
            <Logo />
          </div>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="منوی اصلی">
            {NAV.map((item) =>
              item.categories ? (
                <div key={item.label} className="group relative">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-1 rounded-lg px-2.5 py-2 text-[13px] transition ${
                        isActive ? 'text-brand' : 'text-white/80 hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                    <ChevronDown size={13} className="transition group-hover:rotate-180" />
                  </NavLink>
                  <div className="invisible absolute right-0 top-full w-56 translate-y-1 rounded-xl border border-line bg-white p-1.5 opacity-0 shadow-lift transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {categories.map((c) => (
                      <Link
                        key={c.id}
                        to={`/category/${c.slug}`}
                        className="block rounded-lg px-3 py-2 text-[13px] text-ink transition hover:bg-surface hover:text-brand"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : item.label === 'دسترسی سریع' ? (
                <div key={item.label} className="group relative">
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-[13px] text-white/80 transition hover:text-white"
                  >
                    {item.label}
                    <ChevronDown size={13} className="transition group-hover:rotate-180" />
                  </button>
                  <div className="invisible absolute right-0 top-full w-52 translate-y-1 rounded-xl border border-line bg-white p-1.5 opacity-0 shadow-lift transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {QUICK_LINKS.map((l) => (
                      <Link
                        key={l.to + l.label}
                        to={l.to}
                        className="block rounded-lg px-3 py-2 text-[13px] text-ink transition hover:bg-surface hover:text-brand"
                      >
                        {l.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-lg px-2.5 py-2 text-[13px] transition ${
                      isActive ? 'text-brand' : 'text-white/80 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="flex items-center gap-1">
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenu((v) => !v)}
                className="flex h-10 items-center gap-1.5 rounded-lg px-2 text-white/85 transition hover:text-white"
                aria-label="حساب کاربری"
              >
                <User size={20} />
                <span className="hidden text-[12px] md:inline">
                  {user ? user.name.split(' ')[0] : 'ورود / ثبت‌نام'}
                </span>
              </button>
              {userMenu && (
                <div className="absolute left-0 top-full mt-1 w-48 animate-slide-down rounded-xl border border-line bg-white p-1.5 text-ink shadow-lift">
                  {user ? (
                    <>
                      <Link
                        to="/account"
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] hover:bg-surface hover:text-brand"
                      >
                        <LayoutDashboard size={15} /> پنل کاربری
                      </Link>
                      <Link
                        to="/account/orders"
                        className="block rounded-lg px-3 py-2 text-[13px] hover:bg-surface hover:text-brand"
                      >
                        سفارش‌های من
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          className="block rounded-lg px-3 py-2 text-[13px] font-medium text-brand hover:bg-brand-soft"
                        >
                          پنل مدیریت
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => logout()}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-right text-[13px] text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut size={15} /> خروج از حساب
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="block rounded-lg px-3 py-2 text-[13px] hover:bg-surface hover:text-brand"
                      >
                        ورود به حساب
                      </Link>
                      <Link
                        to="/register"
                        className="block rounded-lg px-3 py-2 text-[13px] hover:bg-surface hover:text-brand"
                      >
                        ثبت‌نام
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <Link
              to="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-white/85 transition hover:text-white"
              aria-label={`سبد خرید (${count} کالا)`}
            >
              <ShoppingCart size={21} />
              {count > 0 && (
                <span
                  key={count}
                  className="absolute -top-0.5 -left-0.5 flex h-[18px] min-w-[18px] animate-pop items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white"
                >
                  {faNum(count)}
                </span>
              )}
            </Link>
          </div>
        </div>

        <div className="pb-4">
          <SearchBox />
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-night/70" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-night p-5 animate-slide-down">
            <div className="flex items-center justify-between">
              <Logo />
              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white/70"
                aria-label="بستن منو"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6">
              <SearchBox onNavigate={() => setMobileOpen(false)} />
            </div>

            <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto" aria-label="منوی موبایل">
              {NAV.map((item) => (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm transition ${
                      isActive ? 'bg-white/5 text-brand' : 'text-white/80 hover:bg-white/5'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-3 border-t border-white/10 pt-3">
                <p className="mb-1.5 px-3 text-[11px] text-white/40">دسته‌بندی محصولات</p>
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    to={`/category/${c.slug}`}
                    className="block rounded-lg px-3 py-2 text-[13px] text-white/70 hover:bg-white/5"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </nav>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-[12px] text-white/60">
              <a href="tel:02191345678" className="flex items-center gap-2">
                <Phone size={14} className="text-brand" /> ۰۲۱-۹۱۳۴۵۶۷۸
              </a>
              <span className="flex items-center gap-2">
                <Headphones size={14} className="text-brand" /> پشتیبانی تخصصی، شنبه تا پنجشنبه
              </span>
              <span className="flex items-center gap-2">
                <MapPin size={14} className="text-brand" /> تهران، خیابان ولیعصر
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
