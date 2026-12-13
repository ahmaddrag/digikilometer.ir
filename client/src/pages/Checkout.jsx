import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Lock, Info } from 'lucide-react';
import { api } from '../lib/api';
import { getSettingsCached } from '../lib/settings';
import { faNum, priceLabel, toman } from '../lib/format';
import { PROVINCES } from '../lib/constants';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { usePageMeta } from '../lib/seo';
import { EmptyState } from '../components/ui';

const EMPTY = {
  name: '',
  phone: '',
  email: '',
  province: '',
  city: '',
  address: '',
  postal_code: '',
  note: '',
};

export default function Checkout() {
  const { items, payable, subtotal, discount, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(EMPTY);
  const [settings, setSettings] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  usePageMeta('تسویه حساب | دیجی کیلومتر', 'ثبت اطلاعات و تکمیل خرید در دیجی کیلومتر.');

  useEffect(() => {
    getSettingsCached().then(setSettings);
  }, []);

  useEffect(() => {
    if (!user) return;
    setCustomer((c) => ({
      ...c,
      name: c.name || user.name || '',
      phone: c.phone || user.phone || '',
      email: c.email || user.email || '',
    }));
    api('/account/addresses')
      .then((rows) => {
        const addr = rows.find((a) => a.is_default) || rows[0];
        if (addr) {
          setCustomer((c) => ({
            ...c,
            name: c.name || addr.receiver,
            phone: c.phone || addr.phone,
            province: c.province || addr.province,
            city: c.city || addr.city,
            address: c.address || addr.address,
            postal_code: c.postal_code || addr.postal_code || '',
          }));
        }
      })
      .catch(() => {});
  }, [user]);

  const threshold = Number(settings.freeShippingThreshold || 0);
  const shipping = threshold && payable >= threshold ? 0 : Number(settings.shippingCost || 0);
  const total = payable + shipping;

  const update = (key) => (e) => {
    setCustomer((c) => ({ ...c, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    setErrors({});
    setSubmitting(true);
    try {
      const res = await api('/checkout', {
        method: 'POST',
        body: {
          customer,
          items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        },
      });
      clear();
      navigate(`/order/${res.order.code}`, { state: { order: res.order, fresh: true } });
    } catch (err) {
      if (err.data?.errors) setErrors(err.data.errors);
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <div className="container-x py-10">
        <EmptyState
          title="سبد خرید شما خالی است"
          description="برای تکمیل خرید ابتدا محصولی به سبد اضافه کنید."
          action={
            <Link to="/shop" className="btn-primary text-sm">
              مشاهده محصولات
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-x py-7">
      <h1 className="mb-1 text-[22px] font-extrabold">تسویه حساب</h1>
      <p className="mb-5 text-[12.5px] text-muted">اطلاعات گیرنده و آدرس ارسال را کامل کنید.</p>

      <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[1fr_350px]" noValidate>
        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] text-white">۱</span>
              اطلاعات مشتری
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="name">نام و نام خانوادگی *</label>
                <input id="name" value={customer.name} onChange={update('name')} className="field" placeholder="مثال: علی محمدی" />
                {errors.name && <p className="mt-1 text-[11px] text-rose-600">{errors.name}</p>}
              </div>
              <div>
                <label className="label" htmlFor="phone">شماره موبایل *</label>
                <input
                  id="phone"
                  value={customer.phone}
                  onChange={update('phone')}
                  className="field"
                  inputMode="numeric"
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  dir="ltr"
                />
                {errors.phone && <p className="mt-1 text-[11px] text-rose-600">{errors.phone}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="email">ایمیل (اختیاری)</label>
                <input id="email" type="email" value={customer.email} onChange={update('email')} className="field" dir="ltr" placeholder="you@example.com" />
                {errors.email && <p className="mt-1 text-[11px] text-rose-600">{errors.email}</p>}
              </div>
            </div>
          </section>

          <section className="card p-4">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] text-white">۲</span>
              آدرس تحویل
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="province">استان *</label>
                <select id="province" value={customer.province} onChange={update('province')} className="field">
                  <option value="">انتخاب کنید</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                {errors.province && <p className="mt-1 text-[11px] text-rose-600">{errors.province}</p>}
              </div>
              <div>
                <label className="label" htmlFor="city">شهر *</label>
                <input id="city" value={customer.city} onChange={update('city')} className="field" placeholder="مثال: تهران" />
                {errors.city && <p className="mt-1 text-[11px] text-rose-600">{errors.city}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="address">نشانی کامل *</label>
                <textarea
                  id="address"
                  rows={3}
                  value={customer.address}
                  onChange={update('address')}
                  className="field resize-none"
                  placeholder="خیابان، کوچه، پلاک و واحد"
                />
                {errors.address && <p className="mt-1 text-[11px] text-rose-600">{errors.address}</p>}
              </div>
              <div>
                <label className="label" htmlFor="postal">کد پستی *</label>
                <input
                  id="postal"
                  value={customer.postal_code}
                  onChange={update('postal_code')}
                  className="field"
                  inputMode="numeric"
                  dir="ltr"
                  placeholder="۱۰ رقم"
                />
                {errors.postal_code && <p className="mt-1 text-[11px] text-rose-600">{errors.postal_code}</p>}
              </div>
              <div>
                <label className="label" htmlFor="note">توضیحات سفارش (اختیاری)</label>
                <input id="note" value={customer.note} onChange={update('note')} className="field" placeholder="مثال: ساعت تحویل" />
              </div>
            </div>
          </section>

          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11.5px] leading-5 text-amber-800">
            <Info size={16} className="mt-0.5 shrink-0" />
            <p>
              درگاه پرداخت واقعی هنوز متصل نشده است. سفارش شما ثبت می‌شود و در صفحه سفارش
              می‌توانید با «پرداخت آزمایشی» آن را تکمیل کنید. این پرداخت واقعی نیست.
            </p>
          </div>
        </div>

        <aside className="h-fit lg:sticky lg:top-[170px]">
          <div className="card p-4">
            <h2 className="mb-3 text-sm font-bold">سفارش شما</h2>
            <ul className="max-h-[260px] space-y-2.5 overflow-y-auto pl-1">
              {items.map((i) => (
                <li key={i.product_id} className="flex items-center gap-2.5">
                  <img src={i.image} alt="" className="h-12 w-14 rounded-md bg-[#F6F7F9] object-contain p-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium">{i.name}</p>
                    <p className="text-[11px] text-muted">
                      {faNum(i.quantity)} × {priceLabel(i.final_price)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-3 space-y-2 border-t border-line pt-3 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-muted">مبلغ کالاها</dt>
                <dd>{toman(subtotal)} تومان</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <dt>تخفیف</dt>
                  <dd>{toman(discount)} تومان</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">هزینه ارسال</dt>
                <dd>{shipping === 0 ? 'رایگان' : `${toman(shipping)} تومان`}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2.5 text-sm font-bold">
                <dt>مبلغ قابل پرداخت</dt>
                <dd className="text-brand">{toman(total)} تومان</dd>
              </div>
            </dl>

            {formError && !Object.keys(errors).length && (
              <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{formError}</p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full">
              <Lock size={15} />
              {submitting ? 'در حال ثبت سفارش...' : 'ثبت سفارش'}
            </button>
            <Link
              to="/cart"
              className="mt-2 flex items-center justify-center gap-1 text-[11.5px] text-muted hover:text-brand"
            >
              <ChevronLeft size={13} /> بازگشت به سبد خرید
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
