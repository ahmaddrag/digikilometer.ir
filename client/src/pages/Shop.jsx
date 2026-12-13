import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search, ChevronLeft } from 'lucide-react';
import { api } from '../lib/api';
import { faNum, toman } from '../lib/format';
import { usePageMeta } from '../lib/seo';
import { SORT_OPTIONS } from '../lib/constants';
import ProductGrid from '../components/product/ProductGrid';
import { EmptyState, Pagination } from '../components/ui';

function FilterGroup({ title, children }) {
  return (
    <div className="border-t border-line py-4 first:border-t-0 first:pt-0">
      <h3 className="mb-2.5 text-[13px] font-bold text-ink">{title}</h3>
      {children}
    </div>
  );
}

function CheckRow({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 py-1 text-[12.5px] text-ink/80">
      <span
        className={`flex h-4 w-4 items-center justify-center rounded border transition ${
          checked ? 'border-brand bg-brand text-white' : 'border-line bg-white'
        }`}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none">
            <path d="M2 6l2.5 2.5L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      {label}
    </label>
  );
}

export default function Shop() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [facets, setFacets] = useState(null);
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceDraft, setPriceDraft] = useState({ min: params.get('min') || '', max: params.get('max') || '' });

  const activeCategory = slug || params.get('category') || '';
  const categoryName = categories.find((c) => c.slug === activeCategory)?.name;

  usePageMeta(
    categoryName ? `${categoryName} | دیجی کیلومتر` : 'فروشگاه | دیجی کیلومتر',
    'خرید صفحه کیلومتر، کلاستر دیجیتال و لوازم جانبی خودرو با فیلتر بر اساس برند، مدل و قیمت.',
  );

  useEffect(() => {
    api('/categories').then(setCategories).catch(() => {});
    api('/products/facets').then(setFacets).catch(() => {});
  }, []);

  const query = useMemo(() => {
    const next = new URLSearchParams(params);
    if (slug) next.set('category', slug);
    if (!next.get('limit')) next.set('limit', '12');
    return next;
  }, [params, slug]);

  useEffect(() => {
    setLoading(true);
    api(`/products?${query.toString()}`)
      .then(setData)
      .catch(() => setData({ items: [], total: 0, pages: 1, page: 1 }))
      .finally(() => setLoading(false));
  }, [query]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === null || value === undefined) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  const toggleBool = (key) => setParam(key, params.get(key) === '1' ? '' : '1');

  const clearAll = () => {
    const next = new URLSearchParams();
    const sort = params.get('sort');
    if (sort && sort !== 'newest') next.set('sort', sort);
    setParams(next, { replace: true });
    setPriceDraft({ min: '', max: '' });
  };

  const applyPrice = () => {
    const next = new URLSearchParams(params);
    if (priceDraft.min) next.set('min', priceDraft.min);
    else next.delete('min');
    if (priceDraft.max) next.set('max', priceDraft.max);
    else next.delete('max');
    next.delete('page');
    setParams(next, { replace: true });
  };

  const selectedBrand = facets?.brands.find((b) => b.slug === params.get('brand'));
  const selectedModel = selectedBrand?.models.find((m) => String(m.id) === params.get('model'));

  const chips = [];
  if (activeCategory && categoryName) chips.push({ key: 'category', label: categoryName, onRemove: () => (slug ? setParams(new URLSearchParams()) : setParam('category', '')) });
  if (selectedBrand) chips.push({ key: 'brand', label: selectedBrand.name, onRemove: () => setParam('brand', '') });
  if (selectedModel) chips.push({ key: 'model', label: selectedModel.name, onRemove: () => setParam('model', '') });
  if (params.get('q')) chips.push({ key: 'q', label: `جستجو: ${params.get('q')}`, onRemove: () => setParam('q', '') });
  if (params.get('min') || params.get('max'))
    chips.push({
      key: 'price',
      label: `قیمت ${params.get('min') ? `از ${toman(params.get('min'))}` : ''} ${
        params.get('max') ? `تا ${toman(params.get('max'))}` : ''
      } تومان`,
      onRemove: () => {
        const next = new URLSearchParams(params);
        next.delete('min');
        next.delete('max');
        next.delete('page');
        setParams(next, { replace: true });
        setPriceDraft({ min: '', max: '' });
      },
    });
  if (params.get('inStock') === '1') chips.push({ key: 'inStock', label: 'فقط کالاهای موجود', onRemove: () => setParam('inStock', '') });
  if (params.get('discounted') === '1') chips.push({ key: 'discounted', label: 'محصولات تخفیف‌دار', onRemove: () => setParam('discounted', '') });
  if (params.get('clusterType')) chips.push({ key: 'clusterType', label: params.get('clusterType'), onRemove: () => setParam('clusterType', '') });

  const filterPanel = (
    <div className="card p-4">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-bold">
          <SlidersHorizontal size={16} className="text-brand" /> فیلترها
        </h2>
        <button type="button" onClick={clearAll} className="text-[11.5px] text-muted hover:text-brand">
          حذف همه
        </button>
      </div>

      <FilterGroup title="دسته‌بندی محصولات">
        <div className="space-y-0.5">
          <Link
            to="/shop"
            className={`block rounded-md px-2 py-1.5 text-[12.5px] transition hover:bg-surface ${
              !activeCategory ? 'bg-brand-soft font-medium text-brand' : 'text-ink/75'
            }`}
          >
            همه محصولات
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/category/${c.slug}`}
              className={`block rounded-md px-2 py-1.5 text-[12.5px] transition hover:bg-surface ${
                activeCategory === c.slug ? 'bg-brand-soft font-medium text-brand' : 'text-ink/75'
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="برند خودرو">
        <div className="space-y-0.5">
          {facets?.brands.map((b) => (
            <CheckRow
              key={b.id}
              checked={params.get('brand') === b.slug}
              onChange={() => {
                if (params.get('brand') === b.slug) {
                  const next = new URLSearchParams(params);
                  next.delete('brand');
                  next.delete('model');
                  next.delete('page');
                  setParams(next, { replace: true });
                } else {
                  const next = new URLSearchParams(params);
                  next.set('brand', b.slug);
                  next.delete('model');
                  next.delete('page');
                  setParams(next, { replace: true });
                }
              }}
              label={b.name}
            />
          ))}
        </div>
      </FilterGroup>

      {selectedBrand && (
        <FilterGroup title="مدل خودرو">
          <div className="space-y-0.5">
            {selectedBrand.models.map((m) => (
              <CheckRow
                key={m.id}
                checked={String(m.id) === params.get('model')}
                onChange={() => setParam('model', String(m.id) === params.get('model') ? '' : String(m.id))}
                label={m.name}
              />
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="محدوده قیمت (تومان)">
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            inputMode="numeric"
            value={priceDraft.min}
            onChange={(e) => setPriceDraft((d) => ({ ...d, min: e.target.value }))}
            placeholder="از"
            aria-label="حداقل قیمت"
            className="field px-2 py-1.5 text-xs"
          />
          <span className="text-muted">—</span>
          <input
            type="number"
            inputMode="numeric"
            value={priceDraft.max}
            onChange={(e) => setPriceDraft((d) => ({ ...d, max: e.target.value }))}
            placeholder="تا"
            aria-label="حداکثر قیمت"
            className="field px-2 py-1.5 text-xs"
          />
        </div>
        <button type="button" onClick={applyPrice} className="btn-outline mt-2 w-full py-1.5 text-xs">
          اعمال قیمت
        </button>
      </FilterGroup>

      <FilterGroup title="نوع کلاستر">
        <div className="space-y-0.5">
          {facets?.clusterTypes.map((type) => (
            <label key={type} className="flex cursor-pointer items-center gap-2 py-1 text-[12.5px] text-ink/80">
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                  params.get('clusterType') === type ? 'border-brand' : 'border-line'
                }`}
              >
                {params.get('clusterType') === type && <span className="h-2 w-2 rounded-full bg-brand" />}
              </span>
              <input
                type="radio"
                name="clusterType"
                checked={params.get('clusterType') === type}
                onChange={() => setParam('clusterType', type)}
                className="sr-only"
              />
              {type}
            </label>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="سایر فیلترها">
        <CheckRow
          checked={params.get('inStock') === '1'}
          onChange={() => toggleBool('inStock')}
          label="فقط کالاهای موجود"
        />
        <CheckRow
          checked={params.get('discounted') === '1'}
          onChange={() => toggleBool('discounted')}
          label="محصولات تخفیف‌دار"
        />
      </FilterGroup>
    </div>
  );

  return (
    <div className="container-x py-6">
      <nav className="mb-4 flex items-center gap-1.5 text-[11.5px] text-muted" aria-label="مسیر صفحه">
        <Link to="/" className="hover:text-brand">
          صفحه اصلی
        </Link>
        <ChevronLeft size={12} />
        <Link to="/shop" className="hover:text-brand">
          فروشگاه
        </Link>
        {categoryName && (
          <>
            <ChevronLeft size={12} />
            <span className="text-ink">{categoryName}</span>
          </>
        )}
      </nav>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold">{categoryName || 'فروشگاه محصولات'}</h1>
          <p className="mt-1 text-[12.5px] text-muted">
            {loading ? 'در حال بارگذاری...' : `${faNum(data?.total ?? 0)} محصول یافت شد`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="btn-outline gap-1.5 px-3 py-2 text-xs lg:hidden"
          >
            <SlidersHorizontal size={15} />
            فیلترها
          </button>
          <select
            value={params.get('sort') || 'newest'}
            onChange={(e) => setParam('sort', e.target.value)}
            className="field w-auto py-2 text-xs"
            aria-label="مرتب‌سازی"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-[170px]">{filterPanel}</div>
        </aside>

        <div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const value = new FormData(e.currentTarget).get('q');
              setParam('q', value);
            }}
            className="mb-4 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                name="q"
                defaultValue={params.get('q') || ''}
                placeholder="جستجو در محصولات..."
                aria-label="جستجو در محصولات"
                className="field pr-9"
              />
            </div>
            <button type="submit" className="btn-dark px-4 py-2.5 text-xs">
              جستجو
            </button>
          </form>

          {chips.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-1.5">
              {chips.map((chip) => (
                <span key={chip.key} className="chip bg-white text-ink/70">
                  {chip.label}
                  <button type="button" onClick={chip.onRemove} aria-label="حذف فیلتر">
                    <X size={12} />
                  </button>
                </span>
              ))}
              <button type="button" onClick={clearAll} className="text-[11.5px] text-brand hover:underline">
                حذف همه فیلترها
              </button>
            </div>
          )}

          {!loading && data?.items.length === 0 ? (
            <EmptyState
              title="محصولی با این مشخصات پیدا نشد"
              description="فیلترها را تغییر دهید یا از جستجوی سازگاری خودرو استفاده کنید."
              action={
                <div className="flex gap-2">
                  <button type="button" onClick={clearAll} className="btn-outline text-xs">
                    حذف فیلترها
                  </button>
                  <Link to="/compatibility" className="btn-primary text-xs">
                    جستجوی سازگاری خودرو
                  </Link>
                </div>
              }
            />
          ) : (
            <ProductGrid products={data?.items || []} loading={loading} />
          )}

          {data && data.pages > 1 && (
            <Pagination page={data.page} pages={data.pages} onChange={(p) => setParam('page', String(p))} />
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-night/60" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-[88%] max-w-sm overflow-y-auto bg-surface p-3">
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-ink/60"
                aria-label="بستن فیلترها"
              >
                <X size={18} />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
