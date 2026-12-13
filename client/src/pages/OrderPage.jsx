import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, PackageCheck, Truck, Home, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import { faDate, faNum, priceLabel, toman } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/ui';
import { usePageMeta } from '../lib/seo';

const STEPS = [
  { key: 'awaiting_payment', label: 'ثبت سفارش' },
  { key: 'paid', label: 'پرداخت' },
  { key: 'processing', label: 'پردازش' },
  { key: 'shipped', label: 'ارسال' },
  { key: 'completed', label: 'تحویل' },
];

export default function OrderPage() {
  const { code } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [order, setOrder] = useState(location.state?.order || null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const fresh = Boolean(location.state?.fresh);

  usePageMeta(`سفارش ${code} | دیجی کیلومتر`, 'جزئیات و پیگیری سفارش دیجی کیلومتر.');

  useEffect(() => {
    api(`/orders/${code}`)
      .then(setOrder)
      .catch((err) => {
        if (!location.state?.order) setError(err.message);
      });
  }, [code]);

  const pay = async () => {
    setPaying(true);
    try {
      const updated = await api(`/orders/${code}/test-pay`, { method: 'POST' });
      setOrder(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setPaying(false);
    }
  };

  if (error && !order) {
    return (
      <div className="container-x py-16 text-center">
        <AlertTriangle size={32} className="mx-auto text-amber-500" />
        <h1 className="mt-3 text-lg font-bold">دسترسی به این سفارش ممکن نیست</h1>
        <p className="mx-auto mt-2 max-w-md text-[12.5px] text-muted">{error}</p>
        <div className="mt-5 flex justify-center gap-2">
          {!user && (
            <Link to="/login" className="btn-primary text-xs">
              ورود به حساب
            </Link>
          )}
          <Link to="/account/orders" className="btn-outline text-xs">
            سفارش‌های من
          </Link>
        </div>
      </div>
    );
  }

  if (!order) return <div className="container-x py-16 text-center text-sm text-muted">در حال بارگذاری سفارش...</div>;

  const stepIndex = STEPS.findIndex((s) => s.key === order.status);
  const cancelled = order.status === 'cancelled';
  const shipping = Number(order.shipping_cost || 0);
  const total = Number(order.total || 0);

  return (
    <div className="container-x py-7">
      {fresh && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-[13px] font-semibold">سفارش شما با موفقیت ثبت شد.</p>
            <p className="mt-0.5 text-[11.5px]">
              کد سفارش: <b dir="ltr">{order.code}</b> — برای پیگیری، این کد را نگه دارید.
            </p>
          </div>
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold">سفارش {order.code}</h1>
          <p className="mt-1 text-[12px] text-muted">تاریخ ثبت: {faDate(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.payment_status} kind="payment" />
        </div>
      </div>

      {!cancelled && (
        <div className="card mb-5 p-4">
          <div className="flex items-center justify-between gap-1">
            {STEPS.map((step, i) => (
              <div key={step.key} className="flex flex-1 flex-col items-center gap-1.5 text-center">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] ${
                    i <= stepIndex ? 'bg-brand text-white' : 'bg-surface text-muted'
                  }`}
                >
                  {i < stepIndex ? <CheckCircle2 size={15} /> : faNum(i + 1)}
                </span>
                <span className={`text-[10.5px] ${i <= stepIndex ? 'text-ink' : 'text-muted'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="mb-3 text-sm font-bold">اقلام سفارش</h2>
            <ul className="divide-y divide-line">
              {order.items?.map((item, i) => (
                <li key={`${item.product_id}-${i}`} className="flex items-center gap-3 py-2.5">
                  <img src={item.image_url} alt="" className="h-14 w-16 rounded-lg bg-[#F6F7F9] object-contain p-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium">{item.name}</p>
                    <p className="text-[11px] text-muted">{faNum(item.quantity)} عدد</p>
                  </div>
                  <span className="text-[12px] font-semibold">{priceLabel(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-4">
            <h2 className="mb-2.5 text-sm font-bold">اطلاعات گیرنده</h2>
            <div className="grid gap-2 text-[12.5px] sm:grid-cols-2">
              <p><span className="text-muted">نام: </span>{order.customer_name}</p>
              <p><span className="text-muted">موبایل: </span><span dir="ltr">{faNum(order.phone)}</span></p>
              <p><span className="text-muted">استان / شهر: </span>{order.province} / {order.city}</p>
              <p><span className="text-muted">کد پستی: </span>{faNum(order.postal_code)}</p>
              <p className="sm:col-span-2"><span className="text-muted">نشانی: </span>{order.address}</p>
              {order.note && <p className="sm:col-span-2"><span className="text-muted">توضیحات: </span>{order.note}</p>}
              {order.tracking_code && (
                <p className="sm:col-span-2 flex items-center gap-1.5 text-emerald-700">
                  <Truck size={15} /> کد رهگیری: <b dir="ltr">{order.tracking_code}</b>
                </p>
              )}
            </div>
          </section>
        </div>

        <aside className="h-fit">
          <div className="card p-4">
            <h2 className="mb-3 text-sm font-bold">خلاصه پرداخت</h2>
            <dl className="space-y-2 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-muted">جمع کالاها</dt>
                <dd>{toman(order.subtotal)} تومان</dd>
              </div>
              {Number(order.discount_total) > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <dt>تخفیف</dt>
                  <dd>{toman(order.discount_total)} تومان</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">ارسال</dt>
                <dd>{shipping === 0 ? 'رایگان' : `${toman(shipping)} تومان`}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2.5 text-sm font-bold">
                <dt>مبلغ کل</dt>
                <dd className="text-brand">{toman(total)} تومان</dd>
              </div>
            </dl>

            {order.payment_status !== 'paid' && order.status !== 'cancelled' && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11.5px] text-amber-800">
                <p className="flex items-center gap-1.5 font-semibold">
                  <CreditCard size={14} /> پرداخت در حالت آزمایشی
                </p>
                <p className="mt-1 leading-5">
                  درگاه پرداخت واقعی متصل نیست. با کلیک زیر سفارش به‌صورت آزمایشی پرداخت‌شده
                  علامت می‌خورد.
                </p>
                <button type="button" onClick={pay} disabled={paying} className="btn-primary mt-2.5 w-full text-xs">
                  {paying ? 'در حال پردازش...' : 'پرداخت آزمایشی'}
                </button>
              </div>
            )}

            {order.payment_status === 'paid' && (
              <p className="mt-4 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-[11.5px] text-emerald-700">
                <PackageCheck size={15} /> پرداخت این سفارش تأیید شده است.
              </p>
            )}

            <div className="mt-3 flex gap-2">
              <Link to="/account/orders" className="btn-outline flex-1 text-xs">
                سفارش‌های من
              </Link>
              <Link to="/" className="btn-ghost flex-1 text-xs">
                <Home size={14} /> صفحه اصلی
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
