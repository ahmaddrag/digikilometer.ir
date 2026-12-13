import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { faDateTime } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { PageLoader, Stars } from '../../components/ui';
import { REVIEW_STATUS } from '../../lib/constants';

const FILTERS = [
  { key: '', label: 'همه' },
  { key: 'pending', label: 'در انتظار تأیید' },
  { key: 'approved', label: 'تأیید شده' },
  { key: 'rejected', label: 'رد شده' },
];

export default function AdminReviews() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState('pending');

  const load = () => {
    const params = status ? `?status=${status}` : '';
    api(`/admin/reviews${params}`).then(setItems).catch(() => setItems([]));
  };

  useEffect(() => {
    load();
  }, [status]);

  const moderate = async (id, next) => {
    await api(`/admin/reviews/${id}`, { method: 'PATCH', body: { status: next } });
    load();
    toast.push(next === 'approved' ? 'نظر تأیید شد.' : 'نظر رد شد.');
  };

  const remove = async (id) => {
    if (!window.confirm('این نظر حذف شود؟')) return;
    await api(`/admin/reviews/${id}`, { method: 'DELETE' });
    load();
    toast.push('نظر حذف شد.');
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-lg font-extrabold">مدیریت نظرات</h1>
        <p className="mt-0.5 text-[12px] text-muted">بررسی، تأیید یا حذف نظرات کاربران</p>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setStatus(f.key)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11.5px] ${
              status === f.key ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-muted'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {items === null ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <div className="card p-8 text-center text-[12px] text-muted">نظری در این وضعیت وجود ندارد.</div>
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-semibold">{r.author_name || 'کاربر'}</span>
                  <Stars rating={r.rating} />
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] ${REVIEW_STATUS[r.status]?.className}`}
                  >
                    {REVIEW_STATUS[r.status]?.label}
                  </span>
                </div>
                <span className="text-[11px] text-muted">{faDateTime(r.created_at)}</span>
              </div>
              <Link to={`/product/${r.product_slug}`} className="mt-1 block text-[11.5px] text-brand hover:underline">
                {r.product_name}
              </Link>
              <p className="mt-2 text-[12.5px] leading-6 text-ink/75">{r.comment}</p>
              <div className="mt-3 flex gap-2">
                {r.status !== 'approved' && (
                  <button type="button" onClick={() => moderate(r.id, 'approved')} className="btn-primary gap-1 px-3 py-1.5 text-[11px]">
                    <Check size={13} /> تأیید
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button type="button" onClick={() => moderate(r.id, 'rejected')} className="btn-outline gap-1 px-3 py-1.5 text-[11px]">
                    <X size={13} /> رد
                  </button>
                )}
                <button type="button" onClick={() => remove(r.id)} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] text-rose-600 hover:bg-rose-50">
                  <Trash2 size={13} /> حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
