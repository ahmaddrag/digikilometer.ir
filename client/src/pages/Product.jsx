import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  ShoppingCart,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  CheckCircle2,
  Minus,
  Plus,
  MessageCircleQuestion,
} from 'lucide-react';
import { api } from '../lib/api';
import { faDate, faNum, priceLabel, toman } from '../lib/format';
import { usePageMeta } from '../lib/seo';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageLoader, Price, SectionHeading, Stars } from '../components/ui';
import ProductGrid from '../components/product/ProductGrid';

const TABS = [
  { key: 'desc', label: 'توضیحات محصول' },
  { key: 'specs', label: 'مشخصات فنی' },
  { key: 'compat', label: 'خودروهای سازگار' },
  { key: 'reviews', label: 'نظرات کاربران' },
  { key: 'qa', label: 'پرسش و پاسخ' },
];

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('desc');
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [question, setQuestion] = useState('');
  const [feedback, setFeedback] = useState(null);

  usePageMeta(
    product ? `${product.name} | دیجی کیلومتر` : 'جزئیات محصول | دیجی کیلومتر',
    product?.short_description || undefined,
  );

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    api(`/products/${slug}`)
      .then((data) => {
        setProduct(data);
        setActiveImage(0);
        setQty(1);
        setTab('desc');
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!product) return undefined;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: product.images,
      description: product.short_description,
      sku: product.sku,
      brand: { '@type': 'Brand', name: 'دیجی کیلومتر' },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating,
        reviewCount: product.review_count,
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'IRR',
        price: product.final_price,
        availability:
          product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, [product]);

  if (loading) return <PageLoader label="در حال بارگذاری محصول..." />;
  if (notFound || !product) {
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-xl font-bold">محصول مورد نظر یافت نشد</h1>
        <p className="mt-2 text-sm text-muted">ممکن است این محصول حذف شده باشد.</p>
        <Link to="/shop" className="btn-primary mt-5 text-sm">
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(Math.min(product.stock, 10), 1);
  const images = product.images?.length ? product.images : [product.image];
  const wishlisted = has(product.id);

  const handleAdd = () => {
    if (outOfStock) return;
    add(product, qty);
    toast.push('محصول به سبد خرید اضافه شد.');
  };

  const handleBuy = () => {
    if (outOfStock) return;
    add(product, qty);
    navigate('/checkout');
  };

  const handleWish = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const res = await toggle(product.id);
    if (res.active) toast.push('به علاقه‌مندی‌ها اضافه شد.');
    else if (res.active === false) toast.push('از علاقه‌مندی‌ها حذف شد.');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await api(`/products/${product.slug}/reviews`, {
        method: 'POST',
        body: review,
      });
      setFeedback({ type: 'success', text: res.message });
      setReview({ rating: 5, comment: '' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const submitQuestion = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await api(`/products/${product.slug}/questions`, {
        method: 'POST',
        body: { question },
      });
      setProduct((prev) => ({ ...prev, questions: [res.question, ...prev.questions] }));
      setQuestion('');
      setFeedback({ type: 'success', text: res.message });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="container-x py-6">
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted" aria-label="مسیر صفحه">
        <Link to="/" className="hover:text-brand">صفحه اصلی</Link>
        <ChevronLeft size={12} />
        <Link to="/shop" className="hover:text-brand">فروشگاه</Link>
        <ChevronLeft size={12} />
        <Link to={`/category/${product.category_slug}`} className="hover:text-brand">
          {product.category_name}
        </Link>
        <ChevronLeft size={12} />
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,440px)_1fr]">
        {/* Gallery */}
        <div className="card h-fit p-3 lg:sticky lg:top-[170px]">
          <div
            className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F6F7F9]"
            onMouseEnter={() => setZoom(true)}
            onMouseLeave={() => setZoom(false)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setOrigin(`${x}% ${y}%`);
            }}
          >
            <img
              src={images[activeImage]}
              alt={product.name}
              className="h-full w-full object-contain p-4 transition-transform duration-300"
              style={{
                transform: zoom ? 'scale(1.9)' : 'scale(1)',
                transformOrigin: origin,
              }}
            />
            {product.discount_percent > 0 && (
              <span className="absolute right-3 top-3 rounded-md bg-brand px-2 py-1 text-xs font-bold text-white">
                ٪{faNum(product.discount_percent)} تخفیف
              </span>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            {images.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setActiveImage(i)}
                className={`h-16 w-20 overflow-hidden rounded-lg border-2 bg-[#F6F7F9] p-1 transition ${
                  i === activeImage ? 'border-brand' : 'border-transparent hover:border-line'
                }`}
                aria-label={`تصویر ${i + 1}`}
              >
                <img src={img} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
            <Link to={`/category/${product.category_slug}`} className="chip bg-white text-ink/60 hover:text-brand">
              {product.category_name}
            </Link>
            {product.cluster_type && <span className="chip bg-white text-ink/60">{product.cluster_type}</span>}
            {product.stock > 0 ? (
              <span className="flex items-center gap-1 text-emerald-600">
                <CheckCircle2 size={14} /> موجود در انبار
              </span>
            ) : (
              <span className="text-rose-600">ناموجود</span>
            )}
          </div>

          <h1 className="mt-2.5 text-[22px] font-extrabold leading-snug md:text-[26px]">{product.name}</h1>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Stars rating={product.rating} size={14} />
              <span className="text-ink/70">{faNum(product.rating)}</span>
            </span>
            <button type="button" onClick={() => setTab('reviews')} className="hover:text-brand">
              ({faNum(product.review_count)} نظر)
            </button>
            <span>کد کالا: {product.sku}</span>
          </div>

          <p className="mt-3 text-[13px] leading-6 text-ink/70">{product.short_description}</p>

          <div className="mt-4 rounded-xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                {product.discount_price ? (
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span className="line-through">{toman(product.price)} تومان</span>
                    <span className="rounded bg-brand-soft px-1.5 py-0.5 font-semibold text-brand">
                      ٪{faNum(product.discount_percent)}
                    </span>
                  </div>
                ) : null}
                <div className="mt-1">
                  <Price value={product.final_price} size="lg" />
                </div>
              </div>
              <span className={`text-[11.5px] ${outOfStock ? 'text-rose-600' : 'text-emerald-600'}`}>
                {outOfStock ? 'این محصول فعلاً موجود نیست' : `${faNum(product.stock)} عدد در انبار`}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center rounded-xl border border-line bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(q + 1, maxQty))}
                  disabled={qty >= maxQty}
                  className="flex h-10 w-10 items-center justify-center text-ink/70 hover:text-brand disabled:opacity-40"
                  aria-label="افزایش تعداد"
                >
                  <Plus size={15} />
                </button>
                <span className="w-9 text-center text-sm font-semibold">{faNum(qty)}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(q - 1, 1))}
                  disabled={qty <= 1}
                  className="flex h-10 w-10 items-center justify-center text-ink/70 hover:text-brand disabled:opacity-40"
                  aria-label="کاهش تعداد"
                >
                  <Minus size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={outOfStock}
                className="btn-primary h-10 flex-1 gap-2 px-5 text-[13px] sm:flex-none"
              >
                <ShoppingCart size={16} />
                افزودن به سبد خرید
              </button>
              <button
                type="button"
                onClick={handleBuy}
                disabled={outOfStock}
                className="btn-dark h-10 px-5 text-[13px]"
              >
                خرید سریع
              </button>
              <button
                type="button"
                onClick={handleWish}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                  wishlisted ? 'border-brand/30 bg-brand-soft text-brand' : 'border-line bg-white text-ink/50 hover:text-brand'
                }`}
                aria-label="افزودن به علاقه‌مندی‌ها"
              >
                <Heart size={17} className={wishlisted ? 'fill-brand' : ''} />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: 'ضمانت اصالت کالا', text: 'تأیید کیفیت توسط کارشناسان' },
              { icon: Truck, title: 'ارسال سریع', text: 'پست پیشتاز و تیپاکس' },
              { icon: RotateCcw, title: '۷ روز بازگشت', text: 'در صورت مغایرت کالا' },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5">
                <item.icon size={18} className="shrink-0 text-brand" />
                <div>
                  <p className="text-[11.5px] font-semibold">{item.title}</p>
                  <p className="text-[10.5px] text-muted">{item.text}</p>
                </div>
              </div>
            ))}
          </div>

          {product.compatibility?.length > 0 && (
            <div className="mt-4 rounded-xl border border-line bg-white p-3.5">
              <p className="text-[12px] font-semibold">سازگار با:</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {product.compatibility.map((c) => (
                  <span key={c.id} className="chip bg-surface text-[11px]">
                    {c.brand_name} {c.model_name}
                    {c.year_from && ` (${faNum(c.year_from)}–${faNum(c.year_to)})`}
                  </span>
                ))}
              </div>
            </div>
          )}

          {product.features?.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-ink/70">
              {product.features.map((f) => (
                <li key={f} className="flex items-center gap-1">
                  <CheckCircle2 size={13} className="text-emerald-500" /> {f}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-7 overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex overflow-x-auto border-b border-line no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`whitespace-nowrap px-4 py-3 text-[12.5px] font-medium transition ${
                tab === t.key ? 'border-b-2 border-brand text-brand' : 'text-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {tab === 'desc' && (
            <div className="max-w-3xl text-[13.5px] leading-7 text-ink/75">
              <p>{product.description}</p>
              {product.features?.length > 0 && (
                <ul className="mt-3 list-inside list-disc space-y-1 text-[13px]">
                  {product.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'specs' && (
            <div className="max-w-3xl overflow-hidden rounded-xl border border-line">
              <table className="w-full text-[12.5px]">
                <tbody>
                  {(product.specs || []).map((s, i) => (
                    <tr key={s.label} className={i % 2 ? 'bg-surface/60' : 'bg-white'}>
                      <th className="w-44 border-b border-line px-4 py-2.5 text-right font-medium text-muted">
                        {s.label}
                      </th>
                      <td className="border-b border-line px-4 py-2.5 text-ink">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'compat' && (
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-[12.5px]">
                <thead className="bg-surface text-muted">
                  <tr>
                    <th className="px-4 py-2.5 text-right font-medium">برند</th>
                    <th className="px-4 py-2.5 text-right font-medium">مدل</th>
                    <th className="px-4 py-2.5 text-right font-medium">سال تولید</th>
                    <th className="px-4 py-2.5 text-right font-medium">تیپ</th>
                    <th className="px-4 py-2.5 text-right font-medium">توضیحات</th>
                  </tr>
                </thead>
                <tbody>
                  {product.compatibility.map((c) => (
                    <tr key={c.id} className="border-t border-line">
                      <td className="px-4 py-2.5">{c.brand_name}</td>
                      <td className="px-4 py-2.5">{c.model_name}</td>
                      <td className="px-4 py-2.5">
                        {c.year_from ? `${faNum(c.year_from)} تا ${faNum(c.year_to)}` : '—'}
                      </td>
                      <td className="px-4 py-2.5">{c.trim || '—'}</td>
                      <td className="px-4 py-2.5 text-muted">{c.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'reviews' && (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <div className="space-y-3">
                {product.reviews.length === 0 && (
                  <p className="rounded-xl bg-surface p-4 text-[13px] text-muted">
                    هنوز نظری برای این محصول ثبت نشده است. اولین نفر باشید!
                  </p>
                )}
                {product.reviews.map((r) => (
                  <div key={r.id} className="rounded-xl border border-line p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-semibold">{r.author_name || 'کاربر دیجی کیلومتر'}</span>
                      <span className="text-[11px] text-muted">{faDate(r.created_at)}</span>
                    </div>
                    <Stars rating={r.rating} className="mt-1" />
                    <p className="mt-2 text-[12.5px] leading-6 text-ink/75">{r.comment}</p>
                  </div>
                ))}
              </div>

              <div className="h-fit rounded-xl border border-line bg-surface/60 p-4">
                <h3 className="text-[13px] font-bold">ثبت نظر شما</h3>
                {user ? (
                  <form onSubmit={submitReview} className="mt-3 space-y-3">
                    <div>
                      <label className="label">امتیاز</label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setReview((r) => ({ ...r, rating: n }))}
                            aria-label={`${n} ستاره`}
                            className={`text-lg ${n <= review.rating ? 'text-amber-400' : 'text-line'}`}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="label" htmlFor="review-comment">متن نظر</label>
                      <textarea
                        id="review-comment"
                        rows={4}
                        required
                        value={review.comment}
                        onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))}
                        className="field resize-none"
                        placeholder="تجربه خود از این محصول را بنویسید..."
                      />
                    </div>
                    <button type="submit" className="btn-primary w-full text-xs">ثبت نظر</button>
                  </form>
                ) : (
                  <p className="mt-2 text-[12.5px] text-muted">
                    برای ثبت نظر ابتدا{' '}
                    <Link to="/login" className="text-brand hover:underline">وارد حساب</Link> شوید.
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === 'qa' && (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <div className="space-y-3">
                {product.questions?.length === 0 && (
                  <p className="rounded-xl bg-surface p-4 text-[13px] text-muted">
                    هنوز پرسشی ثبت نشده است.
                  </p>
                )}
                {product.questions?.map((q) => (
                  <div key={q.id} className="rounded-xl border border-line p-3.5">
                    <p className="flex items-start gap-2 text-[12.5px] font-semibold text-ink">
                      <MessageCircleQuestion size={16} className="mt-0.5 shrink-0 text-brand" />
                      {q.question}
                    </p>
                    {q.answer ? (
                      <p className="mt-2 border-r-2 border-line pr-3 text-[12.5px] leading-6 text-ink/70">
                        {q.answer}
                      </p>
                    ) : (
                      <p className="mt-2 text-[11.5px] text-muted">در انتظار پاسخ پشتیبانی</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="h-fit rounded-xl border border-line bg-surface/60 p-4">
                <h3 className="text-[13px] font-bold">پرسش خود را بپرسید</h3>
                {user ? (
                  <form onSubmit={submitQuestion} className="mt-3 space-y-3">
                    <textarea
                      rows={4}
                      required
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      className="field resize-none"
                      placeholder="سوال خود درباره سازگاری یا نصب این محصول را بنویسید..."
                    />
                    <button type="submit" className="btn-primary w-full text-xs">ارسال پرسش</button>
                  </form>
                ) : (
                  <p className="mt-2 text-[12.5px] text-muted">
                    برای ارسال پرسش ابتدا{' '}
                    <Link to="/login" className="text-brand hover:underline">وارد حساب</Link> شوید.
                  </p>
                )}
              </div>
            </div>
          )}

          {feedback && (
            <p
              className={`mt-4 rounded-lg px-3 py-2 text-[12px] ${
                feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>
      </div>

      {product.related?.length > 0 && (
        <section className="mt-8">
          <SectionHeading title="محصولات مرتبط" href="/shop" linkLabel="مشاهده همه" />
          <ProductGrid products={product.related} />
        </section>
      )}
    </div>
  );
}
