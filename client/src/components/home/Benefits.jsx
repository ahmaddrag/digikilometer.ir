import { CreditCard, ShieldCheck, Truck, Headphones } from 'lucide-react';

const ITEMS = [
  { icon: CreditCard, title: 'پرداخت امن', text: 'پرداخت آسان و امن' },
  { icon: ShieldCheck, title: 'ضمانت اصالت کالا', text: 'خرید مطمئن' },
  { icon: Truck, title: 'ارسال سریع به سراسر کشور', text: 'با پست و تیپاکس' },
  { icon: Headphones, title: 'پشتیبانی تخصصی', text: 'پاسخگویی سریع' },
];

export default function Benefits() {
  return (
    <section className="bg-night text-white">
      <div className="container-x">
        <div className="grid grid-cols-2 divide-y divide-white/10 lg:grid-cols-4 lg:divide-y-0">
          {ITEMS.map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between gap-3 px-2 py-5 lg:border-l lg:border-white/10 lg:px-6 lg:first:border-l-0"
            >
              <div>
                <h3 className="text-[13px] font-bold md:text-sm">{item.title}</h3>
                <p className="mt-0.5 text-[11.5px] text-white/45">{item.text}</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white/85">
                <item.icon size={20} strokeWidth={1.6} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
