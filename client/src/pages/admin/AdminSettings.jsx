import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { setSettingsCache } from '../../lib/settings';
import { PageLoader } from '../../components/ui';

const FIELDS = [
  { key: 'storeName', label: 'نام فروشگاه' },
  { key: 'slogan', label: 'شعار فروشگاه' },
  { key: 'phone', label: 'تلفن ثابت' },
  { key: 'mobile', label: 'موبایل' },
  { key: 'email', label: 'ایمیل', dir: 'ltr' },
  { key: 'address', label: 'نشانی' },
  { key: 'instagram', label: 'لینک اینستاگرام', dir: 'ltr' },
  { key: 'telegram', label: 'لینک تلگرام', dir: 'ltr' },
  { key: 'whatsapp', label: 'لینک واتساپ', dir: 'ltr' },
  { key: 'shippingCost', label: 'هزینه ارسال (تومان)', type: 'number' },
  { key: 'freeShippingThreshold', label: 'حد ارسال رایگان (تومان)', type: 'number' },
  { key: 'seoTitle', label: 'عنوان سئو' },
];

export default function AdminSettings() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/admin/settings').then(setForm).catch(() => setForm({}));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        shippingCost: Number(form.shippingCost) || 0,
        freeShippingThreshold: Number(form.freeShippingThreshold) || 0,
      };
      const next = await api('/admin/settings', { method: 'PUT', body: payload });
      setForm(next);
      setSettingsCache(next);
      toast.push('تنظیمات ذخیره شد.');
    } catch (err) {
      toast.push(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <PageLoader />;

  return (
    <div className="max-w-3xl">
      <h1 className="text-lg font-extrabold">تنظیمات فروشگاه</h1>
      <p className="mb-4 mt-0.5 text-[12px] text-muted">اطلاعات تماس، ارسال و سئو</p>

      <form onSubmit={save} className="card space-y-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <div key={field.key}>
              <label className="label">{field.label}</label>
              <input
                type={field.type || 'text'}
                dir={field.dir}
                value={form[field.key] ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                className="field"
              />
            </div>
          ))}
        </div>
        <div>
          <label className="label">درباره فروشگاه</label>
          <textarea rows={3} value={form.about || ''} onChange={(e) => setForm((f) => ({ ...f, about: e.target.value }))} className="field resize-none" />
        </div>
        <div>
          <label className="label">توضیحات سئو</label>
          <textarea rows={2} value={form.seoDescription || ''} onChange={(e) => setForm((f) => ({ ...f, seoDescription: e.target.value }))} className="field resize-none" />
        </div>
        <button type="submit" disabled={saving} className="btn-primary text-xs">
          {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
        </button>
      </form>
    </div>
  );
}
