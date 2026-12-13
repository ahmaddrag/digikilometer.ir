import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { SectionHeading, SkeletonCard } from '../components/ui';
import HeroSlider from '../components/home/HeroSlider';
import CategoryGrid from '../components/home/CategoryGrid';
import PromoBanner from '../components/home/PromoBanner';
import Benefits from '../components/home/Benefits';
import ProductGrid from '../components/product/ProductGrid';
import { usePageMeta } from '../lib/seo';

export default function Home() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  usePageMeta(
    'دیجی کیلومتر | مرجع تخصصی صفحه کیلومتر و کلاستر خودرو',
    'خرید صفحه کیلومتر، کلاستر دیجیتال و نمایشگر LCD خودرو با ضمانت اصالت کالا، قیمت مناسب و ارسال سریع به سراسر کشور.',
  );

  useEffect(() => {
    api('/home')
      .then(setData)
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <div className="container-x py-20 text-center">
        <p className="text-sm text-muted">
          بارگذاری صفحه با خطا مواجه شد. لطفاً صفحه را دوباره باز کنید.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <>
        <div className="h-[400px] w-full animate-pulse bg-night/90 sm:h-[440px] lg:h-[470px]" />
        <div className="container-x py-9">
          <div className="skeleton mb-5 h-6 w-48" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-[150px] rounded-xl" />
            ))}
          </div>
        </div>
        <div className="container-x pb-8">
          <div className="skeleton mb-5 h-6 w-52" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <HeroSlider slides={data.slides} />
      <CategoryGrid categories={data.categories} />

      <section className="container-x pb-8">
        <SectionHeading
          title="پرفروش‌ترین محصولات"
          href="/shop?sort=bestselling"
          linkLabel="مشاهده همه محصولات"
        />
        <ProductGrid products={data.bestsellers} />
      </section>

      <PromoBanner banner={data.banners?.[0]} />
      <Benefits />
    </>
  );
}
