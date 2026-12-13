import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';
import { priceLabel } from '../../lib/format';

export default function SearchBox({ autoFocus = false, onNavigate }) {
  const [term, setTerm] = useState('');
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (term.trim().length < 2) {
      setData(null);
      return undefined;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api(`/search?q=${encodeURIComponent(term.trim())}`);
        setData(res);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [term]);

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const value = term.trim();
    if (!value) return;
    setOpen(false);
    onNavigate?.();
    navigate(`/shop?q=${encodeURIComponent(value)}`);
  };

  const hasResults = data && (data.products.length || data.categories.length);

  return (
    <div ref={wrapRef} className="relative w-full">
      <form onSubmit={submit} role="search">
        <div className="relative flex items-center">
          <Search size={18} className="pointer-events-none absolute left-4 text-white/45" />
          <input
            type="search"
            value={term}
            autoFocus={autoFocus}
            onChange={(e) => {
              setTerm(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="جستجوی صفحه کیلومتر، کلاستر و مدل خودرو..."
            aria-label="جستجوی محصولات"
            className="h-11 w-full rounded-xl border border-white/10 bg-night-700 pr-4 pl-11 text-[13px] text-white outline-none transition placeholder:text-white/40 focus:border-brand/60 focus:bg-night-700/80 focus:ring-2 focus:ring-brand/20"
          />
          {term && (
            <button
              type="button"
              onClick={() => {
                setTerm('');
                setData(null);
              }}
              className="absolute left-10 text-white/40 hover:text-white"
              aria-label="پاک کردن جستجو"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </form>

      {open && term.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-[60] mt-2 overflow-hidden rounded-xl border border-line bg-white shadow-lift animate-slide-down">
          {loading && !hasResults ? (
            <div className="px-4 py-6 text-center text-sm text-muted">در حال جستجو...</div>
          ) : !hasResults ? (
            <div className="px-4 py-6 text-center text-sm text-muted">
              نتیجه‌ای برای «{term}» پیدا نشد.
            </div>
          ) : (
            <>
              {data.categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 border-b border-line px-3 py-2.5">
                  {data.categories.map((c) => (
                    <Link
                      key={c.id}
                      to={`/category/${c.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="chip bg-surface hover:bg-brand-soft hover:text-brand"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
              <ul className="max-h-[320px] overflow-y-auto">
                {data.products.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/product/${p.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-surface"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-11 w-14 rounded-lg object-cover"
                        loading="lazy"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink">{p.name}</span>
                        <span className="mt-0.5 block text-xs text-brand">{priceLabel(p.final_price)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={submit}
                className="flex w-full items-center justify-center gap-1.5 border-t border-line bg-surface px-4 py-2.5 text-[13px] font-medium text-ink hover:text-brand"
              >
                مشاهده همه نتایج
                <ArrowLeft size={14} />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
