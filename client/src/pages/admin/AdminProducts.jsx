import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, X, ImagePlus, Upload } from 'lucide-react';
import { api } from '../../lib/api';
import { faNum, toman } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import { Modal, PageLoader } from '../../components/ui';

const GALLERY = Array.from({ length: 12 }, (_, i) => `/images/product-${i + 1}.jpg`);

const EMPTY = {
  name: '',
  slug: '',
  category_id: '',
  sku: '',
  price: '',
  discount_price: '',
  stock: '',
  cluster_type: '',
  short_description: '',
  description: '',
  is_featured: false,
  is_bestseller: false,
  is_published: true,
  images: [],
  specs: [],
  featuresText: '',
  compatibility: [],
};

export default function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = () =>
    api('/admin/products').then(setProducts).catch(() => setProducts([]));

  useEffect(() => {
    load();
    api('/admin/categories').then(setCategories).catch(() => {});
    api('/vehicles').then(setVehicles).catch(() => {});
  }, []);

  const modelOptions = useMemo(
    () =>
      vehicles.flatMap((b) =>
        b.models.map((m) => ({ id: m.id, label: `${b.name} — ${m.name}` })),
      ),
    [vehicles],
  );

  const filtered = (products || []).filter(
    (p) =>
      !search ||
      p.name.includes(search) ||
      (p.sku || '').toLowerCase().includes(search.toLowerCase()),
  );

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const startAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setError('');
    setOpen(true);
  };

  const startEdit = async (product) => {
    setError('');
    try {
      const data = await api(`/admin/products/${product.id}`);
      setForm({
        ...EMPTY,
        ...data,
        category_id: data.category_id || '',
        price: String(data.price ?? ''),
        discount_price: data.discount_price ? String(data.discount_price) : '',
        stock: String(data.stock ?? ''),
        images: data.images || [],
        specs: data.specs?.length ? data.specs : [],
        featuresText: (data.features || []).join('\n'),
        compatibility: (data.compatibility || []).map((c) => ({
          model_id: c.model_id || '',
          year_from: c.year_from || '',
          year_to: c.year_to || '',
          trim: c.trim || '',
          notes: c.notes || '',
        })),
      });
      setEditingId(product.id);
      setOpen(true);
    } catch (err) {
      toast.push(err.message, 'error');
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      ...form,
      price: Number(form.price),
      discount_price: form.discount_price ? Number(form.discount_price) : null,
      stock: Number(form.stock) || 0,
      category_id: form.category_id || null,
      specs: form.specs.filter((s) => s.label && s.value),
      features: form.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      compatibility: form.compatibility.filter((c) => c.model_id),
    };
    delete payload.featuresText;
    try {
      if (editingId) await api(`/admin/products/${editingId}`, { method: 'PUT', body: payload });
      else await api('/admin/products', { method: 'POST', body: payload });
      setOpen(false);
      load();
      toast.push(editingId ? 'محصول ویرایش شد.' : 'محصول جدید ثبت شد.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        if (file.size > 4 * 1024 * 1024) {
          toast.push(`حجم «${file.name}» بیش از ۴ مگابایت است.`, 'error');
          continue;
        }
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const res = await api('/admin/upload', { method: 'POST', body: { filename: file.name, data } });
        setForm((f) => ({ ...f, images: [...f.images, res.url] }));
      }
      toast.push('تصاویر بارگذاری شد.');
    } catch (err) {
      toast.push(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
    await api(`/admin/products/${product.id}`, { method: 'DELETE' });
    load();
    toast.push('محصول حذف شد.');
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold">مدیریت محصولات</h1>
          <p className="mt-0.5 text-[12px] text-muted">{faNum(products?.length || 0)} محصول ثبت شده</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی نام یا SKU"
              className="field w-52 py-2 pr-8 text-xs"
            />
          </div>
          <button type="button" onClick={startAdd} className="btn-primary gap-1.5 text-xs">
            <Plus size={15} /> محصول جدید
          </button>
        </div>
      </div>

      {products === null ? (
        <PageLoader />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead className="bg-surface/60">
              <tr>
                <th className="th">محصول</th>
                <th className="th">SKU</th>
                <th className="th">دسته‌بندی</th>
                <th className="th">قیمت</th>
                <th className="th">موجودی</th>
                <th className="th">وضعیت</th>
                <th className="th"> </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="td">
                    <div className="flex items-center gap-2">
                      <img src={p.images?.[0]} alt="" className="h-9 w-11 rounded bg-[#F6F7F9] object-contain" />
                      <span className="max-w-[220px] truncate text-[12px] font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="td text-[11.5px] text-muted" dir="ltr">{p.sku || '—'}</td>
                  <td className="td text-[11.5px]">{p.category_name || '—'}</td>
                  <td className="td text-[11.5px]">{toman(p.discount_price || p.price)}</td>
                  <td className="td text-[11.5px]">{faNum(p.stock)}</td>
                  <td className="td">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10.5px] ${
                        p.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-surface text-muted'
                      }`}
                    >
                      {p.is_published ? 'منتشر شده' : 'پیش‌نویس'}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => startEdit(p)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-brand" aria-label="ویرایش">
                        <Pencil size={14} />
                      </button>
                      <button type="button" onClick={() => remove(p)} className="flex h-7 w-7 items-center justify-center rounded text-muted hover:text-rose-600" aria-label="حذف">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'ویرایش محصول' : 'افزودن محصول'} size="lg">
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">نام محصول *</label>
              <input value={form.name} onChange={(e) => update('name', e.target.value)} className="field" required />
            </div>
            <div>
              <label className="label">نامک (slug)</label>
              <input value={form.slug || ''} onChange={(e) => update('slug', e.target.value)} className="field" dir="ltr" placeholder="digital-cluster-dena" />
            </div>
            <div>
              <label className="label">دسته‌بندی</label>
              <select value={form.category_id} onChange={(e) => update('category_id', e.target.value)} className="field">
                <option value="">انتخاب کنید</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">کد کالا (SKU)</label>
              <input value={form.sku || ''} onChange={(e) => update('sku', e.target.value)} className="field" dir="ltr" />
            </div>
            <div>
              <label className="label">قیمت (تومان) *</label>
              <input type="number" value={form.price} onChange={(e) => update('price', e.target.value)} className="field" required dir="ltr" />
            </div>
            <div>
              <label className="label">قیمت با تخفیف</label>
              <input type="number" value={form.discount_price} onChange={(e) => update('discount_price', e.target.value)} className="field" dir="ltr" />
            </div>
            <div>
              <label className="label">موجودی انبار</label>
              <input type="number" value={form.stock} onChange={(e) => update('stock', e.target.value)} className="field" dir="ltr" />
            </div>
            <div>
              <label className="label">نوع کلاستر</label>
              <input value={form.cluster_type || ''} onChange={(e) => update('cluster_type', e.target.value)} className="field" placeholder="تمام دیجیتال" />
            </div>
          </div>

          <div>
            <label className="label">توضیح کوتاه</label>
            <input value={form.short_description || ''} onChange={(e) => update('short_description', e.target.value)} className="field" />
          </div>
          <div>
            <label className="label">توضیحات کامل</label>
            <textarea rows={4} value={form.description || ''} onChange={(e) => update('description', e.target.value)} className="field resize-none" />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label mb-0 flex items-center gap-1"><ImagePlus size={14} /> تصاویر محصول (برای انتخاب کلیک کنید)</label>
              <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-ink/70 hover:border-brand hover:text-brand">
                <Upload size={13} />
                {uploading ? 'در حال بارگذاری...' : 'بارگذاری تصویر'}
                <input type="file" accept="image/*" multiple className="hidden" onChange={uploadFiles} disabled={uploading} />
              </label>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {GALLERY.map((img) => {
                const active = form.images.includes(img);
                return (
                  <button
                    type="button"
                    key={img}
                    onClick={() =>
                      update(
                        'images',
                        active ? form.images.filter((i) => i !== img) : [...form.images, img],
                      )
                    }
                    className={`overflow-hidden rounded-lg border-2 bg-[#F6F7F9] p-1 ${active ? 'border-brand' : 'border-transparent hover:border-line'}`}
                  >
                    <img src={img} alt="" className="h-12 w-full object-contain" />
                  </button>
                );
              })}
            </div>
            <input
              value={form.images.join(', ')}
              onChange={(e) => update('images', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
              className="field mt-2 text-[11px]"
              dir="ltr"
              placeholder="/images/product-1.jpg, https://..."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="label mb-0">مشخصات فنی</label>
                <button type="button" onClick={() => update('specs', [...form.specs, { label: '', value: '' }])} className="text-[11px] text-brand">
                  + افزودن
                </button>
              </div>
              <div className="space-y-1.5">
                {form.specs.map((s, i) => (
                  <div key={i} className="flex gap-1.5">
                    <input
                      value={s.label}
                      onChange={(e) => {
                        const next = [...form.specs];
                        next[i] = { ...next[i], label: e.target.value };
                        update('specs', next);
                      }}
                      placeholder="عنوان"
                      className="field px-2 py-1.5 text-xs"
                    />
                    <input
                      value={s.value}
                      onChange={(e) => {
                        const next = [...form.specs];
                        next[i] = { ...next[i], value: e.target.value };
                        update('specs', next);
                      }}
                      placeholder="مقدار"
                      className="field px-2 py-1.5 text-xs"
                    />
                    <button type="button" onClick={() => update('specs', form.specs.filter((_, idx) => idx !== i))} className="px-1 text-muted hover:text-rose-600" aria-label="حذف مشخصه">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="label">ویژگی‌ها (هر خط یک ویژگی)</label>
              <textarea rows={6} value={form.featuresText} onChange={(e) => update('featuresText', e.target.value)} className="field resize-none text-xs" />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label mb-0">خودروهای سازگار</label>
              <button
                type="button"
                onClick={() => update('compatibility', [...form.compatibility, { model_id: '', year_from: '', year_to: '', trim: '', notes: '' }])}
                className="text-[11px] text-brand"
              >
                + افزودن خودرو
              </button>
            </div>
            <div className="space-y-1.5">
              {form.compatibility.map((c, i) => (
                <div key={i} className="grid grid-cols-[1.4fr_0.7fr_0.7fr_0.9fr_auto] gap-1.5">
                  <select
                    value={c.model_id}
                    onChange={(e) => {
                      const next = [...form.compatibility];
                      next[i] = { ...next[i], model_id: e.target.value };
                      update('compatibility', next);
                    }}
                    className="field px-2 py-1.5 text-xs"
                  >
                    <option value="">انتخاب مدل</option>
                    {modelOptions.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                  </select>
                  <input
                    value={c.year_from}
                    onChange={(e) => {
                      const next = [...form.compatibility];
                      next[i] = { ...next[i], year_from: e.target.value };
                      update('compatibility', next);
                    }}
                    placeholder="از سال"
                    className="field px-2 py-1.5 text-xs"
                    dir="ltr"
                  />
                  <input
                    value={c.year_to}
                    onChange={(e) => {
                      const next = [...form.compatibility];
                      next[i] = { ...next[i], year_to: e.target.value };
                      update('compatibility', next);
                    }}
                    placeholder="تا سال"
                    className="field px-2 py-1.5 text-xs"
                    dir="ltr"
                  />
                  <input
                    value={c.trim}
                    onChange={(e) => {
                      const next = [...form.compatibility];
                      next[i] = { ...next[i], trim: e.target.value };
                      update('compatibility', next);
                    }}
                    placeholder="تیپ"
                    className="field px-2 py-1.5 text-xs"
                  />
                  <button type="button" onClick={() => update('compatibility', form.compatibility.filter((_, idx) => idx !== i))} className="px-1 text-muted hover:text-rose-600" aria-label="حذف">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-[12px]">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => update('is_featured', e.target.checked)} />
              محصول ویژه
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={form.is_bestseller} onChange={(e) => update('is_bestseller', e.target.checked)} />
              پرفروش
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={form.is_published} onChange={(e) => update('is_published', e.target.checked)} />
              منتشر شده
            </label>
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1 text-xs">
              {saving ? 'در حال ذخیره...' : 'ذخیره محصول'}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-outline text-xs">انصراف</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
