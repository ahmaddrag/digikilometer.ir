import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { faNum } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { Modal, PageLoader } from '../../components/ui';

const EMPTY = { name: '', slug: '', description: '', image_url: '', sort_order: 0 };

export default function AdminCategories() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => api('/admin/categories').then(setItems).catch(() => setItems([]));
  useEffect(() => {
    load();
  }, []);

  const startAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setError('');
    setOpen(true);
  };

  const startEdit = (category) => {
    setEditing(category);
    setForm({ ...EMPTY, ...category });
    setError('');
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) await api(`/admin/categories/${editing.id}`, { method: 'PUT', body: form });
      else await api('/admin/categories', { method: 'POST', body: form });
      setOpen(false);
      load();
      toast.push('دسته‌بندی ذخیره شد.');
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`دسته‌بندی «${category.name}» حذف شود؟`)) return;
    await api(`/admin/categories/${category.id}`, { method: 'DELETE' });
    load();
    toast.push('دسته‌بندی حذف شد.');
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold">دسته‌بندی‌ها</h1>
          <p className="mt-0.5 text-[12px] text-muted">{faNum(items?.length || 0)} دسته‌بندی</p>
        </div>
        <button type="button" onClick={startAdd} className="btn-primary gap-1.5 text-xs">
          <Plus size={15} /> دسته‌بندی جدید
        </button>
      </div>

      {items === null ? (
        <PageLoader />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((c) => (
            <div key={c.id} className="card flex items-center gap-3 p-3">
              <img src={c.image_url} alt="" className="h-14 w-16 rounded-lg bg-[#F6F7F9] object-contain p-1" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold">{c.name}</p>
                <p className="mt-0.5 text-[11px] text-muted" dir="ltr">{c.slug}</p>
                <p className="mt-0.5 text-[11px] text-muted">{faNum(c.product_count)} محصول</p>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => startEdit(c)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-brand" aria-label="ویرایش">
                  <Pencil size={14} />
                </button>
                <button type="button" onClick={() => remove(c)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-rose-600" aria-label="حذف">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید'}>
        <form onSubmit={save} className="space-y-3">
          <div>
            <label className="label">نام دسته‌بندی *</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="field" required />
          </div>
          <div>
            <label className="label">نامک (slug)</label>
            <input value={form.slug || ''} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className="field" dir="ltr" />
          </div>
          <div>
            <label className="label">تصویر دسته‌بندی</label>
            <input value={form.image_url || ''} onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))} className="field" dir="ltr" placeholder="/images/product-1.jpg" />
            {form.image_url && <img src={form.image_url} alt="" className="mt-2 h-16 rounded-lg bg-[#F6F7F9] object-contain p-1" />}
          </div>
          <div>
            <label className="label">توضیحات</label>
            <textarea rows={2} value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="field resize-none" />
          </div>
          <div>
            <label className="label">ترتیب نمایش</label>
            <input type="number" value={form.sort_order || 0} onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))} className="field" dir="ltr" />
          </div>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{error}</p>}
          <button type="submit" className="btn-primary w-full text-xs">ذخیره</button>
        </form>
      </Modal>
    </div>
  );
}
