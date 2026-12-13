import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, Headphones, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LogoMark } from '../../components/ui';
import { usePageMeta } from '../../lib/seo';
import { api } from '../../lib/api';

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="container-x py-8 md:py-12">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl border border-line bg-white shadow-card md:grid-cols-[1fr_0.9fr]">
        <div className="p-6 md:p-8">
          <Link to="/" className="mb-6 inline-flex items-center gap-2">
            <LogoMark size={34} />
            <span className="text-[17px] font-extrabold">
              دیجی <span className="text-brand">کیلومتر</span>
            </span>
          </Link>
          <h1 className="text-xl font-extrabold">{title}</h1>
          <p className="mt-1.5 text-[12.5px] text-muted">{subtitle}</p>
          <div className="mt-5">{children}</div>
          {footer && <div className="mt-4 text-[12px] text-muted">{footer}</div>}
        </div>

        <div className="relative hidden flex-col justify-end overflow-hidden bg-night p-7 text-white md:flex">
          <img src="/images/hero-2.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/80 to-night/30" />
          <div className="relative">
            <p className="text-[13px] leading-6 text-white/80">
              مرجع تخصصی خرید صفحه کیلومتر و کلاستر دیجیتال با ضمانت اصالت کالا و ارسال سریع.
            </p>
            <ul className="mt-4 space-y-2.5 text-[12px] text-white/70">
              <li className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-brand" /> ضمانت اصالت کالا
              </li>
              <li className="flex items-center gap-2">
                <Truck size={15} className="text-brand" /> ارسال به سراسر کشور
              </li>
              <li className="flex items-center gap-2">
                <Headphones size={15} className="text-brand" /> پشتیبانی تخصصی
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  usePageMeta('ورود به حساب | دیجی کیلومتر', 'ورود به حساب کاربری دیجی کیلومتر.');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(location.state?.from || '/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="ورود به حساب کاربری"
      subtitle="برای پیگیری سفارش‌ها و مدیریت حساب وارد شوید."
      footer={
        <>
          حساب کاربری ندارید؟{' '}
          <Link to="/register" className="font-medium text-brand hover:underline">
            ثبت‌نام کنید
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label className="label" htmlFor="email">ایمیل</label>
          <input
            id="email"
            type="email"
            required
            dir="ltr"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="field"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="label mb-0" htmlFor="password">رمز عبور</label>
            <Link to="/forgot-password" className="text-[11px] text-brand hover:underline">
              فراموشی رمز عبور
            </Link>
          </div>
          <input
            id="password"
            type="password"
            required
            dir="ltr"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="field"
            placeholder="••••••••"
          />
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'در حال ورود...' : 'ورود به حساب'}
        </button>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  usePageMeta('ثبت‌نام | دیجی کیلومتر', 'ساخت حساب کاربری در دیجی کیلومتر.');

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="ساخت حساب کاربری"
      subtitle="با ثبت‌نام، سفارش‌ها و علاقه‌مندی‌های خود را مدیریت کنید."
      footer={
        <>
          قبلاً ثبت‌نام کرده‌اید؟{' '}
          <Link to="/login" className="font-medium text-brand hover:underline">
            وارد شوید
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label className="label" htmlFor="name">نام و نام خانوادگی</label>
          <input id="name" required value={form.name} onChange={update('name')} className="field" placeholder="مثال: علی محمدی" />
        </div>
        <div>
          <label className="label" htmlFor="email">ایمیل</label>
          <input id="email" type="email" required dir="ltr" value={form.email} onChange={update('email')} className="field" placeholder="you@example.com" />
        </div>
        <div>
          <label className="label" htmlFor="phone">شماره موبایل</label>
          <input id="phone" required dir="ltr" inputMode="numeric" value={form.phone} onChange={update('phone')} className="field" placeholder="۰۹۱۲۳۴۵۶۷۸۹" />
        </div>
        <div>
          <label className="label" htmlFor="password">رمز عبور</label>
          <input id="password" type="password" required minLength={8} dir="ltr" value={form.password} onChange={update('password')} className="field" placeholder="حداقل ۸ کاراکتر" />
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11.5px] text-rose-700">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'در حال ثبت‌نام...' : 'ثبت‌نام'}
        </button>
      </form>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  usePageMeta('بازیابی رمز عبور | دیجی کیلومتر', 'بازیابی رمز عبور حساب دیجی کیلومتر.');

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setMessage(res.message);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="بازیابی رمز عبور"
      subtitle="ایمیل حساب خود را وارد کنید تا لینک بازیابی ارسال شود."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
          <ArrowRight size={13} /> بازگشت به صفحه ورود
        </Link>
      }
    >
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label className="label" htmlFor="email">ایمیل</label>
          <input id="email" type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="you@example.com" />
        </div>
        {message && <p className="rounded-lg bg-surface px-3 py-2 text-[11.5px] leading-5 text-ink/70">{message}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'در حال ارسال...' : 'ارسال لینک بازیابی'}
        </button>
      </form>
    </AuthShell>
  );
}
