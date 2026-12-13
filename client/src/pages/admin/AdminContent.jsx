import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { Modal, PageLoader } from '../../components/ui';

const EMPTY = {
  eyebrow: '',
  title: '',
  title_accent: '',
  description: '',
  cta_text: '',
  cta_link: '',
  image_url: '',
  badge_text: '',
  sort_order: 0,
  is_active: true,
};

export default function AdminContent() {
  const toast = useToast();
  const [kind, setKind] = useState('slides');
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => {
    if (kind === 'newsletter') {
      api('/admin/newsletter').then(setItems).catch(() => setItems([]));
      return;
    }
    api(`/admin/content/${kind}`).then(setItems).catch(() => setItems([]));
  };
  useEffect(() => {
    setItems(null);
    load();
  }, [kind]);

  const startAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setError('');
    setOpen(true);
  };

  const startEdit = (item) => {
    setEditing(item);
    setForm({ ...EMPTY, ...item });
    setError('');
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) await api(`/admin/content/${kind}/${editing.id}`, { method: 'PUT', body: form });
      else await api(`/admin/content/${kind}`, { method: 'POST', body: form });
      setOpen(false);
      load();
      toast.push('محتوا ذخیره شد.');
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (item) => {
    if (!window.confirm(kind === 'newsletter' ? 'این ایمیل حذف شود؟' : 'این محتوا حذف شود؟')) return;
    if (kind === 'newsletter') await api(`/admin/newsletter/${item.id}`, { method: 'DELETE' });
    else await api(`/admin/content/${kind}/${item.id}`, { method: 'DELETE' });
    load();
    toast.push('حذف شد.');
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold">مدیریت محتوای سایت</h1>
          <p className="mt-0.5 text-[12px] text-muted">اسلایدهای صفحه اصلی و بنرهای تبلیغاتی</p>
        </div>
        {kind !== 'newsletter' && (
          <button type="button" onClick={startAdd} className="btn-primary gap-1.5 text-xs">
            <Plus size={15} /> افزودن
          </button>
        )}
      </div>

      <div className="mb-4 flex gap-1.5">
        {[
          { key: 'slides', label: 'اسلایدهای هدر' },
          { key: 'banners', label: 'بنرهای تبلیغاتی' },
          { key: 'newsletter', label: 'عضوهای خبرنامه' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setKind(t.key)}
            className={`rounded-lg border px-3 py-1.5 text-[12px] ${
              kind === t.key ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {items === null ? (
        <PageLoader />
      ) : kind === 'newsletter' ? (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="bg-surface/60">
              <tr>
                <th className="th">ایمیل</th>
                <th className="th">تاریخ عضویت</th>
                <th className="th"> </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-line">
                  <td className="td text-[12px]" dir="ltr">{item.email}</td>
                  <td className="td text-[11.5px] text-muted">{new Date(item.created_at).toLocaleDateString('fa-IR')}</td>
                  <td className="td">
                    <button type="button" onClick={() => remove(item)} className="text-muted hover:text-rose-600" aria-label="حذف ایمیل">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={3} className="td text-center text-muted">هنوز عضوی در خبرنامه ثبت نشده است.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="card overflow-hidden">
              <div className="relative h-32 bg-night">
                <img src={item.image_url} alt="" className="h-full w-full object-cover opacity-80" />
                {!item.is_active && (
                  <span className="absolute right-2 top-2 rounded bg-night/80 px-1.5 py-0.5 text-[10px] text-white">
                    غیرفعال
                  </span>
                )}
              </div>
              <div className="p-3">
                <p className="line-clamp-1 text-[12.5px] font-semibold">{item.title}</p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{item.description || item.title_accent}</p>
                <div className="mt-2 flex items-center gap-1">
                  <button type="button" onClick={() => startEdit(item)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-brand" aria-label="ویرایش">
                    <Pencil size={14} />
                  </button>
                  <button type="button" onClick={() => remove(item)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-rose-600" aria-label="حذف">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'ویرایش محتوا' : 'افزودن محتوا'} size="lg">
        <form onSubmit={save} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">عنوان *</label>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="field" required />
            </div>
            <div>
              <label className="label">تصویر</label>
              <input value={form.image_url || ''} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} className="field" dir="ltr" placeholder="/images/hero-1.jpg" />
            </div>
            <div>
              <label className="label">متن برجسته (رنگ قرمز)</label>
              <input value={form.title_accent || ''} onChange={(e) => setForm((f) => ({ ...f, title_accent: e.target.value }))} className="field" />
            </div>
            <div>
              <label className="label">متن کوچک بالای عنوان</label>
              <input value={form.eyebrow || ''} onChange={(e) => setForm((f) => ({ ...f, eyebrow: e.target.value }))} className="field" />
            </div>
            <div>
              <label className="label">برچسب (فقط بنر)</label>
              <input value={form.badge_text || ''} onChange={(e) => setForm((f) => ({ ...f, badge_text: e.target.value }))} className="field" />
            </div>
            <div>
              <label className="label">متن دکمه</label>
              <input value={form.cta_text || ''} onChange={(e) => setForm((f) => ({ ...f, cta_text: e.target.value }))} className="field" />
            </div>
            <div>
              <label className="label">لینک دکمه</label>
              <input value={form.cta_link || ''} onChange={(e) => setForm((f) => ({ ...f, cta_link: e.target.value }))} className="field" dir="ltr" placeholder="/shop" />
            </div>
            <div>
              <label className="label">ترتیب نمایش</label>
              <input type="number" value={form.sort_order || 0} onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))} className="field" dir="ltr" />
            </div>
          </div>
          <div>
            <label className="label">توضیحات</label>
            <textarea rows={2} value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="field resize-none" />
          </div>
          <label className="flex items-center gap-1.5 text-[12px]">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} />
            فعال باشد
          </label>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{error}</p>}
          <button type="submit" className="btn-primary w-full text-xs">ذخیره</button>
        </form>
      </Modal>
    </div>
  );
}
