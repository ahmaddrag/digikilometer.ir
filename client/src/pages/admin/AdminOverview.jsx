import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ShoppingBag,
  Package,
  Users,
  Clock,
  AlertTriangle,
  MessageSquare,
} from 'lucide-react';
import { api } from '../../lib/api';
import { faDate, faNum, toman } from '../../lib/format';
import { StatusBadge } from '../../components/ui';

function lastMonths(count) {
  const out = [];
  const now = new Date();
  const monthName = new Intl.DateTimeFormat('fa-IR', { month: 'long' });
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: monthName.format(d),
    });
  }
  return out;
}

export default function AdminOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/admin/stats').then(setStats).catch(() => setStats(null));
  }, []);

  if (!stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  const cards = [
    { icon: Wallet, label: 'کل فروش', value: `${toman(stats.total_sales)} تومان`, tone: 'bg-emerald-50 text-emerald-600' },
    { icon: ShoppingBag, label: 'تعداد سفارش‌ها', value: faNum(stats.total_orders), tone: 'bg-blue-50 text-blue-600' },
    { icon: Package, label: 'تعداد محصولات', value: faNum(stats.total_products), tone: 'bg-brand-soft text-brand' },
    { icon: Users, label: 'مشتریان', value: faNum(stats.total_customers), tone: 'bg-violet-50 text-violet-600' },
  ];

  const months = lastMonths(6).map((m) => ({
    ...m,
    total: stats.monthlySales.find((s) => s.month === m.key)?.total || 0,
  }));
  const maxTotal = Math.max(...months.map((m) => m.total), 1);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-extrabold">داشبورد مدیریت</h1>
        <p className="mt-0.5 text-[12px] text-muted">خلاصه وضعیت فروشگاه دیجی کیلومتر</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card flex items-center gap-3 p-4">
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}>
              <card.icon size={20} />
            </span>
            <div>
              <p className="text-[11px] text-muted">{card.label}</p>
              <p className="mt-1 text-[15px] font-extrabold">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link to="/admin/orders" className="card flex items-center gap-3 p-4 transition hover:shadow-card">
          <Clock size={18} className="text-amber-500" />
          <span className="text-[12px]">در انتظار پرداخت: <b>{faNum(stats.pending_orders)}</b></span>
        </Link>
        <Link to="/admin/products" className="card flex items-center gap-3 p-4 transition hover:shadow-card">
          <AlertTriangle size={18} className="text-rose-500" />
          <span className="text-[12px]">کالاهای کم‌موجود: <b>{faNum(stats.low_stock)}</b></span>
        </Link>
        <Link to="/admin/reviews" className="card flex items-center gap-3 p-4 transition hover:shadow-card">
          <MessageSquare size={18} className="text-blue-500" />
          <span className="text-[12px]">نظرات در انتظار تأیید: <b>{faNum(stats.pending_reviews)}</b></span>
        </Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="card p-4">
          <h2 className="mb-4 text-sm font-bold">نمودار فروش ماهانه</h2>
          <div className="flex h-48 items-end gap-2">
            {months.map((m) => (
              <div key={m.key} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-lg bg-brand/85 transition-all hover:bg-brand"
                    style={{ height: `${Math.max((m.total / maxTotal) * 150, 5)}px` }}
                    title={`${toman(m.total)} تومان`}
                  />
                </div>
                <span className="text-[10px] text-muted">{m.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-4">
          <h2 className="mb-3 text-sm font-bold">پرفروش‌ترین محصولات</h2>
          <ul className="space-y-2.5">
            {stats.topProducts.map((p, i) => (
              <li key={p.id} className="flex items-center justify-between gap-2 text-[12px]">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-surface text-[10px] font-bold">
                    {faNum(i + 1)}
                  </span>
                  <span className="truncate">{p.name}</span>
                </span>
                <span className="shrink-0 text-muted">{faNum(p.sold_count)} فروش</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-bold">آخرین سفارش‌ها</h2>
            <Link to="/admin/orders" className="text-[11.5px] text-brand hover:underline">مشاهده همه</Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="p-4 text-[12px] text-muted">سفارشی ثبت نشده است.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <tbody>
                  {stats.recentOrders.map((o) => (
                    <tr key={o.id} className="border-b border-line last:border-0">
                      <td className="td font-medium" dir="ltr">{o.code}</td>
                      <td className="td text-muted">{o.customer_name}</td>
                      <td className="td">{toman(o.total)}</td>
                      <td className="td"><StatusBadge status={o.status} /></td>
                      <td className="td text-muted">{faDate(o.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card p-4">
          <h2 className="mb-3 text-sm font-bold">کالاهای کم‌موجود</h2>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-[12px] text-muted">همه کالاها موجودی کافی دارند.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.lowStockProducts.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="truncate">{p.name}</span>
                  <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10.5px] ${p.stock === 0 ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'}`}>
                    {faNum(p.stock)} عدد
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
