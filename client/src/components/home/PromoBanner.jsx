import { Link } from 'react-router-dom';
import { ChevronLeft, ShieldCheck } from 'lucide-react';

export default function PromoBanner({ banner }) {
  if (!banner) return null;
  return (
    <section className="container-x py-5">
      <div className="relative overflow-hidden rounded-2xl bg-night">
        <img
          src={banner.image_url}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-night via-night/85 to-night/25" />
        <div className="relative z-10 flex min-h-[230px] items-center px-6 py-8 md:min-h-[260px] md:px-10">
          <div className="max-w-xl">
            {banner.badge_text && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1 text-[11.5px] font-semibold text-white">
                <ShieldCheck size={14} />
                {banner.badge_text}
              </span>
            )}
            <h2 className="mt-3 text-[22px] font-extrabold leading-snug text-white md:text-[30px]">
              {banner.title}
            </h2>
            <p className="mt-2 text-[13px] text-white/60 md:text-sm">{banner.description}</p>
            <Link
              to={banner.cta_link || '/shop'}
              className="btn-primary mt-5 px-5 py-2.5 text-[12.5px]"
            >
              {banner.cta_text || 'اطلاعات بیشتر'}
              <ChevronLeft size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
