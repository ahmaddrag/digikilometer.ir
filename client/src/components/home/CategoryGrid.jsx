import { Link } from 'react-router-dom';
import { SectionHeading } from '../ui';

export default function CategoryGrid({ categories = [] }) {
  return (
    <section className="container-x py-9">
      <SectionHeading
        title="دسته‌بندی محصولات"
        href="/shop"
        linkLabel="مشاهده همه دسته‌بندی‌ها"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.slug}`}
            className="group overflow-hidden rounded-xl border border-line bg-white transition duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-card"
          >
            <div className="flex h-[92px] items-center justify-center bg-[#F3F4F7] p-2.5 md:h-[104px]">
              <img
                src={category.image_url}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.06]"
              />
            </div>
            <div className="px-2 py-2.5 text-center">
              <span className="text-[12px] font-medium text-ink transition group-hover:text-brand md:text-[12.5px]">
                {category.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
