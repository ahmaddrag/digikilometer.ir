import { useEffect, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import { api } from '../../lib/api';
import { faDateTime, faNum, toman } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { Modal, PageLoader, StatusBadge } from '../../components/ui';
import { ORDER_STATUS } from '../../lib/constants';

const STATUSES = Object.entries(ORDER_STATUS);

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState(null);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState({ status: '', tracking_code: '', admin_note: '', payment_status: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (search) params.set('q', search);
    api(`/admin/orders?${params.toString()}`).then(setOrders).catch(() => setOrders([]));
  };

  useEffect(() => {
    load();
  }, [status, search]);

  const openDetail = async (order) => {
    const data = await api(`/admin/orders/${order.id}`);
    setDetail(data);
    setForm({
      status: data.status,
      tracking_code: data.tracking_code || '',
      admin_note: data.admin_note || '',
      payment_status: data.payment_status,
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      await api(`/admin/orders/${detail.id}`, { method: 'PATCH', body: form });
      setDetail(null);
      load();
      toast.push('وضعیت سفارش به‌روزرسانی شد.');
    } catch (err) {
      toast.push(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold">مدیریت سفارش‌ها</h1>
          <p className="mt-0.5 text-[12px] text-muted">{faNum(orders?.length || 0)} سفارش</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="کد سفارش، نام یا موبایل"
            className="field w-56 py-2 pr-8 text-xs"
          />
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setStatus('')}
          className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] ${!status ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-muted'}`}
        >
          همه
        </button>
        {STATUSES.map(([key, value]) => (
          <button
            key={key}
            type="button"
            onClick={() => setStatus(key)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] ${status === key ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-muted'}`}
          >
            {value.label}
          </button>
        ))}
      </div>

      {orders === null ? (
        <PageLoader />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="bg-surface/60">
              <tr>
                <th className="th">کد سفارش</th>
                <th className="th">مشتری</th>
                <th className="th">تاریخ</th>
                <th className="th">اقلام</th>
                <th className="th">مبلغ</th>
                <th className="th">وضعیت</th>
                <th className="th"> </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-line">
                  <td className="td font-medium" dir="ltr">{o.code}</td>
                  <td className="td">
                    <p className="text-[12px]">{o.customer_name}</p>
                    <p className="text-[11px] text-muted" dir="ltr">{o.phone}</p>
                  </td>
                  <td className="td text-[11.5px] text-muted">{faDateTime(o.created_at)}</td>
                  <td className="td text-[11.5px]">{faNum(o.item_count)}</td>
                  <td className="td text-[11.5px]">{toman(o.total)}</td>
                  <td className="td"><StatusBadge status={o.status} /></td>
                  <td className="td">
                    <button type="button" onClick={() => openDetail(o)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-brand" aria-label="مشاهده">
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="td text-center text-muted">سفارشی یافت نشد.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail ? `سفارش ${detail.code}` : ''} size="lg">
        {detail && (
          <div className="space-y-4">
            <div className="grid gap-2 rounded-xl bg-surface p-3 text-[12px] sm:grid-cols-2">
              <p><span className="text-muted">مشتری: </span>{detail.customer_name}</p>
              <p><span className="text-muted">موبایل: </span><span dir="ltr">{faNum(detail.phone)}</span></p>
              <p><span className="text-muted">استان/شهر: </span>{detail.province} / {detail.city}</p>
              <p><span className="text-muted">کد پستی: </span>{faNum(detail.postal_code)}</p>
              <p className="sm:col-span-2"><span className="text-muted">نشانی: </span>{detail.address}</p>
              {detail.note && <p className="sm:col-span-2"><span className="text-muted">یادداشت مشتری: </span>{detail.note}</p>}
            </div>

            <div>
              <p className="mb-1.5 text-[12px] font-semibold">اقلام سفارش</p>
              <ul className="divide-y divide-line rounded-xl border border-line">
                {detail.items.map((item, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 px-3 py-2 text-[12px]">
                    <span>{item.name} × {faNum(item.quantity)}</span>
                    <span className="text-muted">{toman(item.price * item.quantity)} تومان</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex justify-between text-[12px] font-bold">
                <span>مبلغ کل</span>
                <span className="text-brand">{toman(detail.total)} تومان</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">وضعیت سفارش</label>
                <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="field">
                  {STATUSES.map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">وضعیت پرداخت</label>
                <select value={form.payment_status} onChange={(e) => setForm((f) => ({ ...f, payment_status: e.target.value }))} className="field">
                  <option value="unpaid">پرداخت نشده</option>
                  <option value="paid">پرداخت شده</option>
                  <option value="refunded">بازگشت وجه</option>
                </select>
              </div>
              <div>
                <label className="label">کد رهگیری پستی</label>
                <input value={form.tracking_code} onChange={(e) => setForm((f) => ({ ...f, tracking_code: e.target.value }))} className="field" dir="ltr" />
              </div>
              <div>
                <label className="label">یادداشت داخلی</label>
                <input value={form.admin_note} onChange={(e) => setForm((f) => ({ ...f, admin_note: e.target.value }))} className="field" />
              </div>
            </div>

            <button type="button" onClick={save} disabled={saving} className="btn-primary w-full text-xs">
              {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
