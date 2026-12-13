import { useEffect, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import { api } from '../../lib/api';
import { faDate, faNum, toman } from '../../lib/format';
import { Modal, PageLoader, StatusBadge } from '../../components/ui';

export default function AdminCustomers() {
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      api(`/admin/customers?q=${encodeURIComponent(search)}`)
        .then(setItems)
        .catch(() => setItems([]));
    }, 200);
    return () => clearTimeout(timer);
  }, [search]);

  const open = async (customer) => {
    const data = await api(`/admin/customers/${customer.id}`);
    setDetail(data);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold">مشتریان</h1>
          <p className="mt-0.5 text-[12px] text-muted">{faNum(items?.length || 0)} مشتری</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="نام، ایمیل یا موبایل"
            className="field w-56 py-2 pr-8 text-xs"
          />
        </div>
      </div>

      {items === null ? (
        <PageLoader />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="bg-surface/60">
              <tr>
                <th className="th">نام</th>
                <th className="th">ایمیل</th>
                <th className="th">موبایل</th>
                <th className="th">تعداد سفارش</th>
                <th className="th">مجموع خرید</th>
                <th className="th">عضویت</th>
                <th className="th"> </th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id} className="border-t border-line">
                  <td className="td text-[12px] font-medium">{c.name}</td>
                  <td className="td text-[11.5px] text-muted" dir="ltr">{c.email}</td>
                  <td className="td text-[11.5px]" dir="ltr">{c.phone ? faNum(c.phone) : '—'}</td>
                  <td className="td text-[11.5px]">{faNum(c.order_count)}</td>
                  <td className="td text-[11.5px]">{toman(c.total_spent)}</td>
                  <td className="td text-[11.5px] text-muted">{faDate(c.created_at)}</td>
                  <td className="td">
                    <button type="button" onClick={() => open(c)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-brand" aria-label="مشاهده">
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title="اطلاعات مشتری">
        {detail && (
          <div className="space-y-3">
            <div className="rounded-xl bg-surface p-3 text-[12px]">
              <p className="font-semibold">{detail.name}</p>
              <p className="mt-1 text-muted" dir="ltr">{detail.email}</p>
              <p className="text-muted" dir="ltr">{detail.phone ? faNum(detail.phone) : '—'}</p>
              <p className="mt-1 text-[11px] text-muted">عضویت: {faDate(detail.created_at)}</p>
            </div>
            <p className="text-[12px] font-semibold">سفارش‌ها</p>
            {detail.orders.length === 0 ? (
              <p className="text-[12px] text-muted">این مشتری سفارشی ثبت نکرده است.</p>
            ) : (
              <ul className="divide-y divide-line rounded-xl border border-line">
                {detail.orders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-2 px-3 py-2 text-[12px]">
                    <span dir="ltr">{o.code}</span>
                    <span>{toman(o.total)}</span>
                    <StatusBadge status={o.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
