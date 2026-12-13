import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Search, Headphones, CheckCircle2 } from 'lucide-react';
import { api } from '../lib/api';
import { faNum } from '../lib/format';
import { usePageMeta } from '../lib/seo';
import ProductGrid from '../components/product/ProductGrid';
import { EmptyState } from '../components/ui';

export default function Compatibility() {
  const [vehicles, setVehicles] = useState([]);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [trim, setTrim] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  usePageMeta(
    'جستجوی سازگاری خودرو | دیجی کیلومتر',
    'با انتخاب برند، مدل، سال تولید و تیپ خودرو، کلاستر و صفحه کیلومتر سازگار با خودروی خود را پیدا کنید.',
  );

  useEffect(() => {
    api('/vehicles').then(setVehicles).catch(() => {});
  }, []);

  const brandObj = vehicles.find((b) => b.slug === brand);
  const modelObj = brandObj?.models.find((m) => String(m.id) === model);

  useEffect(() => {
    if (!brand) {
      setResults(null);
      return undefined;
    }
    setLoading(true);
    const params = new URLSearchParams();
    params.set('brand', brand);
    if (model) params.set('model', model);
    if (year) params.set('year', year);
    if (trim) params.set('trim', trim);
    const timer = setTimeout(() => {
      api(`/compatibility?${params.toString()}`)
        .then((data) => setResults(data.items))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timer);
  }, [brand, model, year, trim]);

  const reset = () => {
    setBrand('');
    setModel('');
    setYear('');
    setTrim('');
    setResults(null);
  };

  return (
    <div>
      <section className="relative overflow-hidden bg-night">
        <img
          src="/images/hero-2.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-night via-night/90 to-night/60" />
        <div className="container-x relative py-10 text-center md:py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[11.5px] text-white/70">
            <Car size={14} className="text-brand" />
            راهنمای انتخاب کلاستر مناسب
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-white md:text-[32px]">
            جستجوی سازگاری خودرو
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-[13px] leading-6 text-white/60">
            برند، مدل، سال تولید و تیپ خودروی خود را انتخاب کنید تا فقط محصولات سازگار با
            خودروی شما نمایش داده شود.
          </p>
        </div>
      </section>

      <div className="container-x">
        <div className="-mt-6 rounded-2xl border border-line bg-white p-4 shadow-card md:p-5">
          <div className="grid gap-3 md:grid-cols-4">
            <div>
              <label className="label" htmlFor="brand">انتخاب برند خودرو</label>
              <select
                id="brand"
                value={brand}
                onChange={(e) => {
                  setBrand(e.target.value);
                  setModel('');
                  setYear('');
                  setTrim('');
                }}
                className="field"
              >
                <option value="">انتخاب کنید</option>
                {vehicles.map((b) => (
                  <option key={b.id} value={b.slug}>{b.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="model">انتخاب مدل خودرو</label>
              <select
                id="model"
                value={model}
                disabled={!brand}
                onChange={(e) => {
                  setModel(e.target.value);
                  setYear('');
                  setTrim('');
                }}
                className="field disabled:bg-surface disabled:text-muted"
              >
                <option value="">انتخاب کنید</option>
                {brandObj?.models.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="year">سال تولید</label>
              <select
                id="year"
                value={year}
                disabled={!model}
                onChange={(e) => setYear(e.target.value)}
                className="field disabled:bg-surface disabled:text-muted"
              >
                <option value="">انتخاب کنید</option>
                {(modelObj?.years || []).map((y) => (
                  <option key={y} value={y}>{faNum(y)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="trim">تیپ خودرو</label>
              <select
                id="trim"
                value={trim}
                disabled={!model}
                onChange={(e) => setTrim(e.target.value)}
                className="field disabled:bg-surface disabled:text-muted"
              >
                <option value="">انتخاب کنید</option>
                {(modelObj?.trims || []).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[11.5px] text-muted">
              <CheckCircle2 size={14} className="text-emerald-500" />
              نتایج بر اساس جدول سازگاری محصولات به‌روزرسانی می‌شود.
            </p>
            <button type="button" onClick={reset} className="text-[11.5px] text-muted hover:text-brand">
              پاک کردن انتخاب‌ها
            </button>
          </div>
        </div>
      </div>

      <div className="container-x py-8">
        {!brand ? (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
            <Search size={30} className="mx-auto text-line" />
            <h2 className="mt-3 text-base font-bold">خودروی خود را انتخاب کنید</h2>
            <p className="mx-auto mt-1.5 max-w-md text-[12.5px] text-muted">
              با انتخاب برند خودرو، مدل‌های سازگار و محصولات مناسب نمایش داده می‌شود.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-extrabold">
                محصولات سازگار با {brandObj?.name} {modelObj?.name || ''}{' '}
                {year ? `(${faNum(year)})` : ''}
              </h2>
              {results && (
                <span className="text-[12px] text-muted">{faNum(results.length)} محصول</span>
              )}
            </div>

            {loading ? (
              <ProductGrid products={[]} loading skeletonCount={4} />
            ) : results?.length ? (
              <ProductGrid products={results} />
            ) : (
              <EmptyState
                icon={Headphones}
                title="محصولی برای این خودرو پیدا نشد"
                description="برای این ترکیب خودرو محصولی ثبت نشده است. کارشناسان ما می‌توانند کلاستر مناسب را به شما معرفی کنند."
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link to="/contact" className="btn-primary text-xs">
                      تماس با پشتیبانی
                    </Link>
                    <button type="button" onClick={reset} className="btn-outline text-xs">
                      انتخاب خودروی دیگر
                    </button>
                  </div>
                }
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
