import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Heart, Wallet, MapPin, Pencil, Trash2, Plus, Check } from 'lucide-react';
import { api } from '../../lib/api';
import { faDate, faNum, toman } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { EmptyState, Modal, PageLoader, StatusBadge } from '../../components/ui';
import ProductGrid from '../../components/product/ProductGrid';
import { PROVINCES } from '../../lib/constants';

function OrdersTable({ orders }) {
  if (!orders.length) {
    return (
      <EmptyState
        icon={Package}
        title="هنوز سفارشی ثبت نکرده‌اید"
        description="پس از ثبت اولین سفارش، وضعیت آن در این بخش نمایش داده می‌شود."
        action={<Link to="/shop" className="btn-primary text-xs">مشاهده محصولات</Link>}
      />
    );
  }
  return (
    <div className="table-wrap">
      <table className="w-full">
        <thead className="bg-surface/60">
          <tr>
            <th className="th">کد سفارش</th>
            <th className="th">تاریخ</th>
            <th className="th">مبلغ</th>
            <th className="th">وضعیت</th>
            <th className="th"> </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-line">
              <td className="td font-medium" dir="ltr">{o.code}</td>
              <td className="td text-muted">{faDate(o.created_at)}</td>
              <td className="td">{toman(o.total)} تومان</td>
              <td className="td"><StatusBadge status={o.status} /></td>
              <td className="td">
                <Link to={`/order/${o.code}`} className="text-[12px] text-brand hover:underline">
                  جزئیات
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AccountDashboard() {
  const { user } = useAuth();
  const { count: wishCount } = useWishlist();
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api('/account/orders').then(setOrders).catch(() => setOrders([]));
  }, []);

  const paidTotal = (orders || [])
    .filter((o) => o.payment_status === 'paid')
    .reduce((s, o) => s + Number(o.total), 0);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-night p-5 text-white">
        <p className="text-[12px] text-white/60">خوش آمدید</p>
        <h1 className="mt-1 text-xl font-extrabold">{user?.name}</h1>
        <p className="mt-1 text-[11.5px] text-white/50">از این بخش سفارش‌ها و اطلاعات حساب خود را مدیریت کنید.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Package, label: 'تعداد سفارش‌ها', value: orders ? faNum(orders.length) : '…' },
          { icon: Wallet, label: 'مجموع خرید', value: `${toman(paidTotal)} تومان` },
          { icon: Heart, label: 'علاقه‌مندی‌ها', value: faNum(wishCount) },
        ].map((card) => (
          <div key={card.label} className="card flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <card.icon size={19} />
            </span>
            <div>
              <p className="text-[11px] text-muted">{card.label}</p>
              <p className="mt-0.5 text-sm font-bold">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold">آخرین سفارش‌ها</h2>
          <Link to="/account/orders" className="text-[11.5px] text-brand hover:underline">مشاهده همه</Link>
        </div>
        {orders === null ? (
          <PageLoader label="در حال بارگذاری..." />
        ) : (
          <OrdersTable orders={orders.slice(0, 4)} />
        )}
      </div>
    </div>
  );
}

export function AccountOrders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    api('/account/orders').then(setOrders).catch(() => setOrders([]));
  }, []);
  return (
    <div>
      <h1 className="mb-4 text-lg font-extrabold">سفارش‌های من</h1>
      {orders === null ? <PageLoader /> : <OrdersTable orders={orders} />}
    </div>
  );
}

export function AccountWishlist() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    api('/account/wishlist').then(setItems).catch(() => setItems([]));
  }, []);

  return (
    <div>
      <h1 className="mb-4 text-lg font-extrabold">علاقه‌مندی‌ها</h1>
      {items === null ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="لیست علاقه‌مندی‌ها خالی است"
          description="با کلیک روی آیکون قلب در کارت محصولات، آن‌ها را ذخیره کنید."
          action={<Link to="/shop" className="btn-primary text-xs">مشاهده محصولات</Link>}
        />
      ) : (
        <ProductGrid products={items} />
      )}
    </div>
  );
}

export function AccountProfile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', password: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await api('/auth/me', { method: 'PATCH', body: form });
      setUser(res.user);
      setForm((f) => ({ ...f, password: '' }));
      toast.push('اطلاعات حساب با موفقیت ذخیره شد.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-lg font-extrabold">اطلاعات حساب</h1>
      <form onSubmit={submit} className="card space-y-3.5 p-4">
        <div>
          <label className="label" htmlFor="name">نام و نام خانوادگی</label>
          <input id="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="email">ایمیل</label>
          <input id="email" value={user?.email || ''} disabled dir="ltr" className="field bg-surface text-muted" />
        </div>
        <div>
          <label className="label" htmlFor="phone">شماره موبایل</label>
          <input id="phone" dir="ltr" inputMode="numeric" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="password">رمز عبور جدید (اختیاری)</label>
          <input id="password" type="password" dir="ltr" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className="field" placeholder="حداقل ۸ کاراکتر" />
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{error}</p>}
        <button type="submit" disabled={saving} className="btn-primary text-xs">
          {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
        </button>
      </form>
    </div>
  );
}

const EMPTY_ADDRESS = {
  title: 'آدرس اصلی',
  receiver: '',
  phone: '',
  province: '',
  city: '',
  address: '',
  postal_code: '',
};

export function AccountAddresses() {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [error, setError] = useState('');

  const load = () => api('/account/addresses').then(setItems).catch(() => setItems([]));

  useEffect(() => {
    load();
  }, []);

  const startAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY_ADDRESS, receiver: user?.name || '', phone: user?.phone || '' });
    setError('');
    setOpen(true);
  };

  const startEdit = (address) => {
    setEditing(address);
    setForm({ ...EMPTY_ADDRESS, ...address });
    setError('');
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) await api(`/account/addresses/${editing.id}`, { method: 'PATCH', body: form });
      else await api('/account/addresses', { method: 'POST', body: form });
      setOpen(false);
      load();
      toast.push('آدرس ذخیره شد.');
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (id) => {
    await api(`/account/addresses/${id}`, { method: 'DELETE' });
    load();
    toast.push('آدرس حذف شد.');
  };

  const setDefault = async (id) => {
    await api(`/account/addresses/${id}/default`, { method: 'POST' });
    load();
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-extrabold">آدرس‌های من</h1>
        <button type="button" onClick={startAdd} className="btn-primary gap-1.5 text-xs">
          <Plus size={15} /> افزودن آدرس
        </button>
      </div>

      {items === null ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="هنوز آدرسی ثبت نکرده‌اید"
          description="برای تسویه حساب سریع‌تر، آدرس خود را ذخیره کنید."
          action={<button type="button" onClick={startAdd} className="btn-primary text-xs">افزودن آدرس</button>}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((a) => (
            <div key={a.id} className="card p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[13px] font-bold">
                  {a.title}
                  {a.is_default && (
                    <span className="flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] text-emerald-700">
                      <Check size={11} /> پیش‌فرض
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => startEdit(a)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-brand" aria-label="ویرایش">
                    <Pencil size={14} />
                  </button>
                  <button type="button" onClick={() => remove(a.id)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-rose-600" aria-label="حذف">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-[12px] leading-6 text-ink/75">{a.province}، {a.city}، {a.address}</p>
              <p className="mt-1 text-[11.5px] text-muted">گیرنده: {a.receiver} — {faNum(a.phone)}</p>
              {!a.is_default && (
                <button type="button" onClick={() => setDefault(a.id)} className="mt-2 text-[11px] text-brand hover:underline">
                  تنظیم به‌عنوان آدرس پیش‌فرض
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'ویرایش آدرس' : 'افزودن آدرس'}>
        <form onSubmit={save} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">عنوان آدرس</label>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="field" />
            </div>
            <div>
              <label className="label">نام گیرنده</label>
              <input value={form.receiver} onChange={(e) => setForm((f) => ({ ...f, receiver: e.target.value }))} className="field" />
            </div>
            <div>
              <label className="label">شماره موبایل</label>
              <input dir="ltr" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="field" />
            </div>
            <div>
              <label className="label">استان</label>
              <select value={form.province} onChange={(e) => setForm((f) => ({ ...f, province: e.target.value }))} className="field">
                <option value="">انتخاب کنید</option>
                {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">شهر</label>
              <input value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} className="field" />
            </div>
            <div>
              <label className="label">کد پستی</label>
              <input dir="ltr" value={form.postal_code || ''} onChange={(e) => setForm((f) => ({ ...f, postal_code: e.target.value }))} className="field" />
            </div>
          </div>
          <div>
            <label className="label">نشانی کامل</label>
            <textarea rows={3} value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} className="field resize-none" />
          </div>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{error}</p>}
          <button type="submit" className="btn-primary w-full text-xs">ذخیره آدرس</button>
        </form>
      </Modal>
    </div>
  );
}
