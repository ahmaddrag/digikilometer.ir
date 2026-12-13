/* ==========================================================================
   صفحه دسته‌بندی — خواندن ?slug= و نمایش محصولات همان دسته
   ========================================================================== */

function initCategoryPage() {
    const root = document.getElementById('category-root');
    if (!root) return;

    const slug = getParam('slug');
    const category = CATEGORIES.find((item) => item.slug === slug);

    if (!category) {
        document.title = `دسته‌بندی یافت نشد | ${SITE.name}`;
        renderBreadcrumb([{ label: 'خانه', href: 'index.html' }, { label: 'فروشگاه', href: 'shop.html' }, { label: 'دسته‌بندی یافت نشد' }]);
        root.innerHTML = emptyState({
            title: 'این دسته‌بندی پیدا نشد',
            text: 'نشانی صفحه معتبر نیست. از فروشگاه یک دسته‌بندی را انتخاب کنید.',
            actionLabel: 'رفتن به فروشگاه',
            actionHref: 'shop.html',
            iconName: 'filter',
        });
        return;
    }

    const products = PRODUCTS.filter((product) => product.category === category.slug).sort((a, b) => b.added - a.added);

    document.title = `${category.name} | ${SITE.name}`;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.setAttribute('content', category.description);

    renderBreadcrumb([
        { label: 'خانه', href: 'index.html' },
        { label: 'فروشگاه', href: 'shop.html' },
        { label: category.name },
    ]);

    const hero = document.getElementById('category-hero');
    if (hero) {
        hero.innerHTML = `
          <div class="category-hero">
            <img src="${category.image}" alt="" width="1376" height="768">
            <div class="category-hero-content">
              <h1>${category.name}</h1>
              <p>${category.description}</p>
            </div>
          </div>`;
    }

    root.innerHTML = `
      <div class="shop-head-row" style="margin-bottom:14px">
        <h2 class="section-title" style="font-size:18px">${faDigits(products.length)} محصول در این دسته</h2>
        <a class="link-arrow" href="shop.html?category=${category.slug}">فیلتر و مرتب‌سازی در فروشگاه ${icon('arrowLeft')}</a>
      </div>
      ${
          products.length
              ? `<div class="product-grid">${products.map(productCard).join('')}</div>`
              : emptyState({
                    title: 'محصولی در این دسته‌بندی نیست',
                    text: 'به‌زودی محصولات جدید این دسته اضافه می‌شود. فعلاً همه محصولات فروشگاه را ببینید.',
                    actionLabel: 'مشاهده همه محصولات',
                    actionHref: 'shop.html',
                    iconName: 'filter',
                })
      }`;

    if (typeof Wishlist !== 'undefined') Wishlist.syncButtons();
}

document.addEventListener('DOMContentLoaded', initCategoryPage);
