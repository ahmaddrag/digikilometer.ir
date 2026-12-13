import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function HeroSlider({ slides = [] }) {
  const [index, setIndex] = useState(0);
  const timer = useRef(null);

  const go = (next) => {
    if (!slides.length) return;
    setIndex(((next % slides.length) + slides.length) % slides.length);
  };

  useEffect(() => {
    if (slides.length < 2) return undefined;
    timer.current = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6500);
    return () => clearInterval(timer.current);
  }, [slides.length]);

  if (!slides.length) {
    return <div className="h-[420px] w-full animate-pulse bg-night" />;
  }

  return (
    <section
      className="relative h-[400px] w-full overflow-hidden bg-night sm:h-[440px] lg:h-[470px]"
      aria-roledescription="اسلایدر"
      onMouseEnter={() => clearInterval(timer.current)}
      onMouseLeave={() => {
        if (slides.length > 1) {
          timer.current = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6500);
        }
      }}
    >
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            i === index ? 'z-10 opacity-100' : 'z-0 opacity-0'
          }`}
          aria-hidden={i !== index}
        >
          <img
            src={slide.image_url}
            alt=""
            className="h-full w-full object-cover"
            loading={i === 0 ? 'eager' : 'lazy'}
          />
          <div className="absolute inset-0 hero-mask" />
          <div className="absolute inset-0">
            <div className="container-x flex h-full items-center">
              <div className="max-w-xl animate-fade-up text-right">
                <div className="flex items-center gap-2 text-[12px] text-white/75 md:text-[13px]">
                  <span className="h-px w-5 bg-brand" />
                  <span>{slide.eyebrow}</span>
                  <span className="h-px w-5 bg-brand" />
                </div>
                <h1 className="mt-3 text-[27px] font-extrabold leading-[1.35] text-white sm:text-[34px] lg:text-[42px]">
                  {slide.title}
                  <br />
                  <span className="text-brand">{slide.title_accent}</span>
                </h1>
                <p className="mt-3 text-[12.5px] text-white/70 md:text-sm">{slide.description}</p>
                <Link to={slide.cta_link || '/shop'} className="btn-primary mt-5 px-6 py-3 text-[13px]">
                  {slide.cta_text || 'مشاهده محصولات'}
                  <ChevronLeft size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => go(index + 1)}
        className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur transition hover:border-brand hover:bg-brand md:left-5"
        aria-label="اسلاید بعدی"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        onClick={() => go(index - 1)}
        className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur transition hover:border-brand hover:bg-brand md:right-5"
        aria-label="اسلاید قبلی"
      >
        <ChevronRight size={20} />
      </button>

      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`اسلاید ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? 'w-6 bg-brand' : 'w-1.5 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
