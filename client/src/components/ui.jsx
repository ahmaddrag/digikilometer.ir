import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  X,
  Minus,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { faNum, priceLabel } from '../lib/format';
import { ORDER_STATUS, PAYMENT_STATUS } from '../lib/constants';

export function LogoMark({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#1B212B" />
      <path
        d="M13 41a20 20 0 1 1 38 0"
        fill="none"
        stroke="#E51B2B"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path d="M32 41 43 27" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="32" cy="41" r="3.6" fill="#E51B2B" />
      <path d="M19 33l3 1M45 33l-3 1M32 22v3" stroke="#6B7280" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Stars({ rating = 5, size = 13, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} dir="ltr" aria-label={`امتیاز ${rating} از ۵`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={1.5}
          className={
            i <= Math.round(rating)
              ? 'fill-amber-400 text-amber-400'
              : 'fill-line text-line'
          }
        />
      ))}
    </span>
  );
}

export function SectionHeading({ title, href, linkLabel = 'مشاهده همه', dark = false }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2
        className={`flex items-center gap-2.5 text-[19px] font-extrabold md:text-[22px] ${
          dark ? 'text-white' : 'text-ink'
        }`}
      >
        <span className="h-6 w-[4px] rounded-full bg-brand" />
        {title}
      </h2>
      {href && (
        <Link
          to={href}
          className={`flex items-center gap-1 text-[13px] transition hover:text-brand ${
            dark ? 'text-white/60' : 'text-muted'
          }`}
        >
          {linkLabel}
          <ArrowLeft size={15} />
        </Link>
      )}
    </div>
  );
}

export function Spinner({ className = '' }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      role="status"
      aria-label="در حال بارگذاری"
    />
  );
}

export function PageLoader({ label = 'در حال بارگذاری...' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted">
      <Spinner className="text-brand" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon = ShoppingBag, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted">
        <Icon size={26} />
      </span>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Price({ value, old, size = 'md' }) {
  const sizes = {
    sm: 'text-sm',
    md: 'text-[17px]',
    lg: 'text-2xl',
  };
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      {old && Number(old) > Number(value) && (
        <span className="text-xs text-muted line-through">{faNum(Number(old).toLocaleString('en-US'))}</span>
      )}
      <span className={`font-extrabold text-brand ${sizes[size]}`}>
        {priceLabel(value)}
      </span>
    </div>
  );
}

export function QuantityStepper({ value, onChange, max = 10, min = 1 }) {
  return (
    <div className="inline-flex items-center rounded-xl border border-line bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.min(value + 1, max))}
        disabled={value >= max}
        className="flex h-9 w-9 items-center justify-center text-ink/70 transition hover:text-brand disabled:opacity-40"
        aria-label="افزایش تعداد"
      >
        <Plus size={15} />
      </button>
      <span className="w-9 text-center text-sm font-semibold">{faNum(value)}</span>
      <button
        type="button"
        onClick={() => onChange(Math.max(value - 1, min))}
        disabled={value <= min}
        className="flex h-9 w-9 items-center justify-center text-ink/70 transition hover:text-brand disabled:opacity-40"
        aria-label="کاهش تعداد"
      >
        <Minus size={15} />
      </button>
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const numbers = [];
  for (let i = 1; i <= pages; i += 1) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) numbers.push(i);
    else if (numbers[numbers.length - 1] !== '…') numbers.push('…');
  }
  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink/70 transition hover:border-brand hover:text-brand disabled:opacity-40"
        aria-label="صفحه قبل"
      >
        <ChevronRight size={16} />
      </button>
      {numbers.map((n, idx) =>
        n === '…' ? (
          <span key={`gap-${idx}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`h-9 min-w-9 rounded-lg border px-2 text-sm transition ${
              n === page
                ? 'border-brand bg-brand text-white'
                : 'border-line bg-white text-ink hover:border-brand hover:text-brand'
            }`}
          >
            {faNum(n)}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-ink/70 transition hover:border-brand hover:text-brand disabled:opacity-40"
        aria-label="صفحه بعد"
      >
        <ChevronLeft size={16} />
      </button>
    </nav>
  );
}

export function Modal({ open, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-night/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${widths[size]} animate-fade-up rounded-2xl bg-white shadow-lift`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="text-base font-bold">{title}</h3>
          <button onClick={onClose} aria-label="بستن" className="text-muted hover:text-brand">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function StatusBadge({ status, kind = 'order' }) {
  const map = kind === 'payment' ? PAYMENT_STATUS : ORDER_STATUS;
  const item = map[status] || { label: status, className: 'bg-surface text-muted border-line' };
  return (
    <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium ${item.className}`}>
      {item.label}
    </span>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-line bg-white p-3">
      <div className="skeleton h-[150px] w-full" />
      <div className="skeleton mt-4 h-3 w-3/4" />
      <div className="skeleton mt-2 h-3 w-1/2" />
      <div className="skeleton mt-4 h-9 w-full" />
    </div>
  );
}
