import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';
import { getSettingsCached } from '../lib/settings';
import { faNum, priceLabel, toman } from '../lib/format';
import { useCart } from '../context/CartContext';
import { EmptyState, QuantityStepper } from '../components/ui';
import { usePageMeta } from '../lib/seo';

export default function Cart() {
  const { items, setQuantity, remove, subtotal, payable, discount } = useCart();
  const [settings, setSettings] = useState({});
  usePageMeta('سبد خرید | دیجی کیلومتر', 'مشاهده و ویرایش سبد خرید دیجی کیلومتر.');

  useEffect(() => {
    getSettingsCached().then(setSettings);
  }, []);

  const threshold = Number(settings.freeShippingThreshold || 0);
  const shipping = !items.length ? 0 : threshold && payable >= threshold ? 0 : Number(settings.shippingCost || 0);
  const total = payable + shipping;
  const remainingForFree = threshold > payable ? threshold - payable : 0;

  return (
    <div className="container-x py-7">
      <h1 className="mb-5 flex items-center gap-2 text-[22px] font-extrabold">
        <ShoppingBag size={22} className="text-brand" />
        سبد خرید
        {items.length > 0 && (
          <span className="text-[13px] font-normal text-muted">({faNum(items.length)} کالا)</span>
        )}
      </h1>

      {items.length === 0 ? (
        <EmptyState
          title="سبد خرید شما خالی است"
          description="محصولات مورد نظر خود را به سبد خرید اضافه کنید."
          action={
            <Link to="/shop" className="btn-primary text-sm">
              مشاهده محصولات
              <ArrowLeft size={15} />
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.product_id}
                className="flex flex-col gap-3 rounded-xl border border-line bg-white p-3 sm:flex-row sm:items-center"
              >
                <Link to={`/product/${item.slug}`} className="shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-28 rounded-lg bg-[#F6F7F9] object-contain p-1"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/product/${item.slug}`}
                    className="line-clamp-2 text-[13.5px] font-semibold hover:text-brand"
                  >
                    {item.name}
                  </Link>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11.5px] text-muted">
                    <span>{item.stock > 0 ? `موجود (${faNum(item.stock)} عدد)` : 'ناموجود'}</span>
                    {item.final_price < item.price && (
                      <span className="line-through">{toman(item.price)} تومان</span>
                    )}
                  </div>
                  <div className="mt-1 text-[14px] font-extrabold text-brand">
                    {priceLabel(item.final_price)}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <QuantityStepper
                    value={item.quantity}
                    onChange={(q) => setQuantity(item.product_id, q)}
                    max={Math.max(Math.min(item.stock || 10, 10), 1)}
                  />
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] text-muted">
                      جمع: <b className="text-ink">{toman(item.final_price * item.quantity)}</b> تومان
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(item.product_id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label="حذف از سبد خرید"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <Link to="/shop" className="inline-flex items-center gap-1.5 text-[12.5px] text-muted hover:text-brand">
              <ArrowLeft size={14} />
              ادامه خرید
            </Link>
          </div>

          <aside className="h-fit lg:sticky lg:top-[170px]">
            <div className="card p-4">
              <h2 className="mb-3 text-sm font-bold">خلاصه سفارش</h2>
              <dl className="space-y-2 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <dt className="text-muted">مبلغ کالاها</dt>
                  <dd>{toman(subtotal)} تومان</dd>
                </div>
                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-600">
                    <dt>تخفیف</dt>
                    <dd>{toman(discount)} تومان</dd>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <dt className="text-muted">هزینه ارسال</dt>
                  <dd>{shipping === 0 ? 'رایگان' : `${toman(shipping)} تومان`}</dd>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-line pt-2.5 text-sm font-bold">
                  <dt>مبلغ قابل پرداخت</dt>
                  <dd className="text-brand">{toman(total)} تومان</dd>
                </div>
              </dl>

              {remainingForFree > 0 && (
                <p className="mt-3 rounded-lg bg-brand-soft px-3 py-2 text-[11.5px] text-brand">
                  با {toman(remainingForFree)} تومان خرید بیشتر، ارسال شما رایگان می‌شود.
                </p>
              )}

              <Link to="/checkout" className="btn-primary mt-4 w-full">
                ادامه فرآیند خرید
                <ArrowLeft size={15} />
              </Link>

              <div className="mt-4 space-y-2 border-t border-line pt-3 text-[11px] text-muted">
                <p className="flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-emerald-500" /> پرداخت امن و ضمانت اصالت کالا
                </p>
                <p className="flex items-center gap-1.5">
                  <Truck size={14} className="text-brand" /> ارسال سریع به سراسر کشور
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
