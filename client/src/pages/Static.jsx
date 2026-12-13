import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram, Send, Clock, ShieldCheck, Truck, Headphones, Search } from 'lucide-react';
import { getSettingsCached } from '../lib/settings';
import { usePageMeta } from '../lib/seo';
import Benefits from '../components/home/Benefits';

function PageHeader({ title, subtitle }) {
  return (
    <section className="relative overflow-hidden bg-night">
      <img src="/images/hero-3.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-l from-night via-night/90 to-night/60" />
      <div className="container-x relative py-10 md:py-12">
        <h1 className="text-2xl font-extrabold text-white md:text-[30px]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[13px] leading-6 text-white/60">{subtitle}</p>}
      </div>
    </section>
  );
}

export function About() {
  const [settings, setSettings] = useState({});
  usePageMeta('درباره ما | دیجی کیلومتر', 'درباره فروشگاه تخصصی دیجی کیلومتر و خدمات آن.');
  useEffect(() => {
    getSettingsCached().then(setSettings);
  }, []);

  return (
    <>
      <PageHeader
        title="درباره دیجی کیلومتر"
        subtitle="مرجع تخصصی خرید صفحه کیلومتر، کلاستر دیجیتال و نمایشگرهای خودرویی"
      />
      <div className="container-x py-8">
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="card p-5">
            <h2 className="text-base font-bold">ما چه می‌کنیم؟</h2>
            <p className="mt-2 text-[13px] leading-7 text-ink/75">{settings.about}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: 'ضمانت اصالت', text: 'تأیید کارشناسی همه کالاها' },
                { icon: Truck, title: 'ارسال سراسری', text: 'پست پیشتاز و تیپاکس' },
                { icon: Headphones, title: 'مشاوره تخصصی', text: 'راهنمای انتخاب کلاستر' },
              ].map((item) => (
                <div key={item.title} className="rounded-xl bg-surface p-3">
                  <item.icon size={20} className="text-brand" />
                  <p className="mt-2 text-[12.5px] font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-night p-5 text-white">
            <h2 className="text-base font-bold">شعار ما</h2>
            <p className="mt-2 text-[26px] font-extrabold text-brand">{settings.slogan || 'انتخاب حرفه‌ای‌ها'}</p>
            <p className="mt-3 text-[12.5px] leading-6 text-white/60">
              ما با تکیه بر دانش فنی و تجربه چندساله، قطعات اورجینال و باکیفیت را همراه با
              مشاوره تخصصی و گارانتی معتبر ارائه می‌دهیم.
            </p>
            <Link to="/shop" className="btn-primary mt-5 text-xs">مشاهده محصولات</Link>
          </div>
        </div>
      </div>
      <Benefits />
    </>
  );
}

export function Contact() {
  const [settings, setSettings] = useState({});
  usePageMeta('تماس با ما | دیجی کیلومتر', 'راه‌های ارتباط با پشتیبانی دیجی کیلومتر.');
  useEffect(() => {
    getSettingsCached().then(setSettings);
  }, []);

  const items = [
    { icon: Phone, title: 'تلفن پشتیبانی', value: settings.phone || '۰۲۱-۹۱۳۴۵۶۷۸', href: 'tel:02191345678' },
    { icon: Mail, title: 'ایمیل', value: settings.email || 'info@digikilometer.ir', href: `mailto:${settings.email || 'info@digikilometer.ir'}` },
    { icon: MapPin, title: 'نشانی', value: settings.address || 'تهران، خیابان ولیعصر' },
    { icon: Clock, title: 'ساعات پاسخگویی', value: 'شنبه تا پنجشنبه، ۹ تا ۱۸' },
  ];

  return (
    <>
      <PageHeader title="تماس با ما" subtitle="کارشناسان دیجی کیلومتر آماده پاسخگویی به سوالات فنی شما هستند." />
      <div className="container-x py-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.title} className="card p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <item.icon size={19} />
              </span>
              <p className="mt-3 text-[11.5px] text-muted">{item.title}</p>
              {item.href ? (
                <a href={item.href} className="mt-1 block text-[12.5px] font-semibold hover:text-brand" dir={item.icon === Mail ? 'ltr' : undefined}>
                  {item.value}
                </a>
              ) : (
                <p className="mt-1 text-[12.5px] font-semibold leading-6">{item.value}</p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="card p-5">
            <h2 className="text-base font-bold">پشتیبانی تخصصی</h2>
            <p className="mt-2 text-[13px] leading-7 text-ink/70">
              برای انتخاب کلاستر مناسب خودروی خود می‌توانید از طریق تلفن یا پیام‌رسان با
              کارشناسان ما در ارتباط باشید. پیش از خرید، سازگاری قطعه با خودروی شما بررسی
              می‌شود.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={settings.telegram || '#'} target="_blank" rel="noreferrer" className="btn-dark gap-1.5 text-xs">
                <Send size={14} /> تلگرام
              </a>
              <a href={settings.instagram || '#'} target="_blank" rel="noreferrer" className="btn-outline gap-1.5 text-xs">
                <Instagram size={14} /> اینستاگرام
              </a>
              <Link to="/compatibility" className="btn-outline gap-1.5 text-xs">
                <Search size={14} /> جستجوی سازگاری خودرو
              </Link>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="text-base font-bold">پرسش‌های پرتکرار</h2>
            <div className="mt-3 space-y-3 text-[12.5px] leading-6">
              <div>
                <p className="font-semibold">آیا امکان نصب کلاستر توسط خودم وجود دارد؟</p>
                <p className="text-muted">نصب توسط تعمیرکاران مجاز و در کوتاه‌ترین زمان انجام می‌شود.</p>
              </div>
              <div>
                <p className="font-semibold">گارانتی محصولات چگونه است؟</p>
                <p className="text-muted">بسته به محصول بین ۶ تا ۱۸ ماه گارانتی تعویض و تعمیر ارائه می‌شود.</p>
              </div>
              <div>
                <p className="font-semibold">ارسال به شهرستان چطور انجام می‌شود؟</p>
                <p className="text-muted">با پست پیشتاز یا تیپاکس، در سریع‌ترین زمان ممکن.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function Terms() {
  usePageMeta('قوانین و مقررات | دیجی کیلومتر', 'قوانین و مقررات خرید از دیجی کیلومتر.');
  return (
    <>
      <PageHeader title="قوانین و مقررات" subtitle="لطفاً پیش از خرید، قوانین فروشگاه را مطالعه کنید." />
      <div className="container-x py-8">
        <div className="card mx-auto max-w-3xl space-y-5 p-6 text-[13px] leading-7 text-ink/75">
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">۱. ثبت سفارش</h2>
            <p>ثبت سفارش به منزله پذیرش قیمت‌ها و شرایط اعلام‌شده در سایت است. قیمت‌ها به تومان و شامل مالیات بر ارزش افزوده طبق قوانین جاری است.</p>
          </section>
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">۲. ارسال کالا</h2>
            <p>سفارش‌ها پس از تأیید پرداخت، در اولین فرصت کاری آماده‌سازی و ارسال می‌شوند. زمان تحویل بسته به مقصد و شرکت حمل متفاوت است.</p>
          </section>
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">۳. بازگشت کالا</h2>
            <p>در صورت مغایرت کالا با سفارش یا وجود ایراد فنی، تا ۷ روز پس از دریافت، امکان بازگشت یا تعویض کالا وجود دارد؛ مشروط بر سالم بودن بسته‌بندی و لوازم همراه.</p>
          </section>
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">۴. گارانتی</h2>
            <p>گارانتی محصولات شامل ایرادات فنی و عملکردی قطعه است و آسیب‌های ناشی از نصب نادرست یا حوادث را پوشش نمی‌دهد.</p>
          </section>
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">۵. مسئولیت کاربر</h2>
            <p>کاربر مسئول صحت اطلاعات واردشده در سفارش است. پیش از خرید، سازگاری قطعه با خودروی خود را از طریق صفحه جستجوی سازگاری یا پشتیبانی تأیید کنید.</p>
          </section>
        </div>
      </div>
    </>
  );
}

export function Privacy() {
  usePageMeta('حریم خصوصی | دیجی کیلومتر', 'سیاست حفظ حریم خصوصی کاربران دیجی کیلومتر.');
  return (
    <>
      <PageHeader title="حریم خصوصی" subtitle="اطلاعات شما نزد ما امن است." />
      <div className="container-x py-8">
        <div className="card mx-auto max-w-3xl space-y-5 p-6 text-[13px] leading-7 text-ink/75">
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">جمع‌آوری اطلاعات</h2>
            <p>برای ثبت سفارش، تنها اطلاعات لازم شامل نام، شماره تماس، نشانی و کد پستی دریافت می‌شود. این اطلاعات صرفاً برای پردازش و ارسال سفارش استفاده می‌شود.</p>
          </section>
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">اطلاعات پرداخت</h2>
            <p>اطلاعات حساس پرداخت در فروشگاه ذخیره نمی‌شود و پرداخت‌ها از طریق درگاه‌های بانکی معتبر انجام می‌گیرد.</p>
          </section>
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">اشتراک‌گذاری اطلاعات</h2>
            <p>اطلاعات شخصی کاربران بدون رضایت آن‌ها در اختیار اشخاص ثالث قرار نمی‌گیرد؛ مگر در چارچوب الزامات قانونی یا برای انجام ارسال سفارش.</p>
          </section>
          <section>
            <h2 className="mb-1.5 text-sm font-bold text-ink">حقوق کاربران</h2>
            <p>کاربران می‌توانند در هر زمان اطلاعات حساب خود را ویرایش یا حذف کنند. برای حذف حساب با پشتیبانی در تماس باشید.</p>
          </section>
        </div>
      </div>
    </>
  );
}

export function NotFound() {
  usePageMeta('صفحه پیدا نشد | دیجی کیلومتر');
  return (
    <div className="container-x flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-[64px] font-extrabold leading-none text-brand">۴۰۴</p>
      <h1 className="mt-2 text-lg font-bold">صفحه مورد نظر پیدا نشد</h1>
      <p className="mt-1.5 text-[12.5px] text-muted">ممکن است آدرس تغییر کرده باشد.</p>
      <Link to="/" className="btn-primary mt-5 text-xs">بازگشت به صفحه اصلی</Link>
    </div>
  );
}
