import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Send, Phone, Mail, MapPin, Headphones, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api';
import { getSettingsCached } from '../../lib/settings';
import { LogoMark } from '../ui';

const QUICK_LINKS = [
  { to: '/', label: 'صفحه اصلی' },
  { to: '/shop', label: 'فروشگاه' },
  { to: '/shop', label: 'دسته‌بندی محصولات' },
  { to: '/contact', label: 'تماس با ما' },
  { to: '/about', label: 'درباره ما' },
  { to: '/terms', label: 'قوانین و مقررات' },
  { to: '/privacy', label: 'حریم خصوصی' },
];

export default function Footer() {
  const [settings, setSettings] = useState({});
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    getSettingsCached().then(setSettings);
  }, []);

  const subscribe = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setMessage(null);
    try {
      const res = await api('/newsletter', { method: 'POST', body: { email } });
      setMessage({ type: 'success', text: res.message });
      setEmail('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setStatus('idle');
    }
  };

  return (
    <footer className="mt-16 bg-night text-white">
      <div className="container-x py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Newsletter */}
          <div>
            <h3 className="flex items-center gap-2 text-[15px] font-bold">
              <span className="h-5 w-[3px] rounded-full bg-brand" />
              عضویت در خبرنامه
            </h3>
            <p className="mt-3 text-[13px] leading-6 text-white/55">
              با عضویت در خبرنامه از جدیدترین تخفیف‌ها باخبر شوید.
            </p>
            <form onSubmit={subscribe} className="mt-4 flex overflow-hidden rounded-xl border border-white/10 bg-night-700">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ایمیل خود را وارد کنید"
                aria-label="ایمیل خبرنامه"
                className="h-11 flex-1 bg-transparent px-3 text-[13px] text-white outline-none placeholder:text-white/35"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="m-1 rounded-lg bg-brand px-4 text-[13px] font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
              >
                عضویت
              </button>
            </form>
            {message && (
              <p
                className={`mt-2 flex items-start gap-1.5 text-[12px] ${
                  message.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {message.type === 'success' && <CheckCircle2 size={14} className="mt-0.5 shrink-0" />}
                {message.text}
              </p>
            )}
          </div>

          {/* Quick links */}
          <div>
            <h3 className="flex items-center gap-2 text-[15px] font-bold">
              <span className="h-5 w-[3px] rounded-full bg-brand" />
              دسترسی سریع
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px] text-white/60">
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="flex items-center gap-2 text-[15px] font-bold">
              <span className="h-5 w-[3px] rounded-full bg-brand" />
              راهنمای ارتباطی
            </h3>
            <ul className="mt-3 space-y-2.5 text-[13px] text-white/60">
              <li className="flex items-center gap-2">
                <Phone size={15} className="text-brand" />
                <a href="tel:02191345678" className="hover:text-white">
                  {settings.phone || '۰۲۱-۹۱۳۴۵۶۷۸'}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={15} className="text-brand" />
                <a href={`mailto:${settings.email || 'info@digikilometer.ir'}`} className="hover:text-white">
                  {settings.email || 'info@digikilometer.ir'}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={15} className="mt-0.5 shrink-0 text-brand" />
                <span>{settings.address || 'تهران، خیابان ولیعصر'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Headphones size={15} className="text-brand" />
                <span>پشتیبانی تخصصی: شنبه تا پنجشنبه ۹ تا ۱۸</span>
              </li>
            </ul>
            <div className="mt-4 flex gap-2">
              <a
                href={settings.telegram || '#'}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[12px] text-white/70 transition hover:border-brand hover:text-white"
              >
                <Send size={13} /> کانال تلگرام
              </a>
              <a
                href={settings.instagram || '#'}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[12px] text-white/70 transition hover:border-brand hover:text-white"
              >
                <Instagram size={13} /> اینستاگرام
              </a>
            </div>
          </div>

          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-3">
              <LogoMark size={54} />
              <span className="text-[22px] font-extrabold tracking-tight">
                دیجی <span className="text-brand">کیلومتر</span>
              </span>
            </Link>
            <p className="mt-3 text-[13px] text-white/55">{settings.slogan || 'انتخاب حرفه‌ای‌ها'}</p>
            <p className="mt-3 text-[12px] leading-6 text-white/40">
              مرجع تخصصی خرید صفحه کیلومتر، کلاستر دیجیتال و نمایشگرهای خودرویی با ضمانت
              اصالت کالا و ارسال سریع به سراسر کشور.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-4 text-[11.5px] text-white/40 sm:flex-row">
          <span>© ۱۴۰۳ دیجی کیلومتر. تمامی حقوق این وب‌سایت محفوظ است.</span>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-white/70">
              حریم خصوصی
            </Link>
            <Link to="/terms" className="hover:text-white/70">
              قوانین و مقررات
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
