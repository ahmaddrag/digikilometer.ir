/* ==========================================================================
   صفحه جزئیات محصول — خواندن ?id= یا ?slug= و ساخت صفحه از داده‌های data.js
   ========================================================================== */

function productBySlug(slug) {
    return PRODUCTS.find((product) => product.slug === slug);
}

function productRelated(product) {
    const sameCategory = PRODUCTS.filter((p) => p.slug !== product.slug && p.category === product.category);
    if (sameCategory.length >= 4) return sameCategory.slice(0, 4);

    const rest = PRODUCTS.filter((p) => p.slug !== product.slug && p.category !== product.category).sort(
        (a, b) => b.sold - a.sold
    );
    return [...sameCategory, ...rest].slice(0, 4);
}

function initProductPage() {
    const root = document.getElementById('product-root');
    if (!root) return;

    const id = getParam('id') || getParam('slug');
    const product = PRODUCTS.find((p) => p.slug === id || String(p.id) === id);

    if (!product) {
        document.title = `محصول یافت نشد | ${SITE.name}`;
        renderBreadcrumb([{ label: 'خانه', href: 'index.html' }, { label: 'فروشگاه', href: 'shop.html' }, { label: 'محصول یافت نشد' }]);
        root.innerHTML = emptyState({
            title: 'محصولی انتخاب نشده است',
            text: 'نشانی این صفحه معتبر نیست یا محصول حذف شده است. از فروشگاه یک محصول انتخاب کنید.',
            actionLabel: 'رفتن به فروشگاه',
            actionHref: 'shop.html',
            iconName: 'gauge',
        });
        return;
    }

    const category = CATEGORIES.find((c) => c.slug === product.category);
    const off = discountPercent(product.price, product.oldPrice);
    const compatibility = compatibilityFor(product.slug);
    const reviews = REVIEWS.filter((review) => review.product === product.slug);
    const inWishlist = typeof Wishlist !== 'undefined' && Wishlist.has(product.slug);
    const outOfStock = product.stock === 0;

    document.title = `${product.name} | ${SITE.name}`;
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.setAttribute('content', product.short);

    renderBreadcrumb([
        { label: 'خانه', href: 'index.html' },
        { label: 'فروشگاه', href: 'shop.html' },
        ...(category ? [{ label: category.name, href: `category.html?slug=${category.slug}` }] : []),
        { label: product.name },
    ]);

    root.innerHTML = `
    <div class="product-detail">
      <div class="gallery">
        <div class="gallery-main">
          <img id="gallery-main-image" src="${product.gallery[0]}" alt="${product.name}" width="900" height="900">
        </div>
        <div class="gallery-thumbs" role="group" aria-label="تصاویر محصول">
          ${product.gallery
              .map(
                  (src, index) => `<button class="gallery-thumb${index === 0 ? ' is-active' : ''}" type="button" data-gallery-thumb="${index}" aria-label="تصویر ${faDigits(
                      index + 1
                  )}">
                    <img src="${src}" alt="" loading="lazy" width="200" height="200">
                  </button>`
              )
              .join('')}
        </div>
      </div>

      <div class="product-info">
        <div class="pd-meta">
          ${category ? `<a href="category.html?slug=${category.slug}">${category.name}</a><span class="dot" aria-hidden="true"></span>` : ''}
          ${ratingStars(product.rating, product.reviewCount)}
          <span class="dot" aria-hidden="true"></span>
          <span>${faDigits(product.sold)} فروش</span>
          <span class="dot" aria-hidden="true"></span>
          <span>کد محصول: ${faDigits(1000 + product.id)}</span>
        </div>

        <h1 class="pd-title">${product.name}</h1>
        <p class="pd-lead">${product.short}</p>

        <div class="feature-chips">
          ${product.features.map((feature) => `<span class="feature-chip">${icon('check')} ${feature}</span>`).join('')}
        </div>

        <div class="buy-box">
          <div class="price-row">
            <span class="price-main">${faNumber(product.price)} <span class="unit">تومان</span></span>
            ${product.oldPrice ? `<span class="price-old-lg">${faNumber(product.oldPrice)}</span>` : ''}
            ${off ? `<span class="badge badge--sale">${faDigits(off)}٪ تخفیف</span>` : ''}
          </div>

          <div class="stock-line">
            ${
                outOfStock
                    ? '<span class="badge badge--out">ناموجود</span><span>برای اطلاع از موجودی با پشتیبانی تماس بگیرید.</span>'
                    : `<span class="badge badge--stock">موجود در انبار</span><span>${faDigits(product.stock)} عدد در انبار</span>`
            }
          </div>

          <div class="buy-actions">
            <div class="qty" role="group" aria-label="تعداد">
              <button type="button" data-qty-minus aria-label="کاهش تعداد">−</button>
              <input id="pd-qty" type="number" min="1" max="${Math.max(1, product.stock)}" value="1" inputmode="numeric" aria-label="تعداد">
              <button type="button" data-qty-plus aria-label="افزایش تعداد">+</button>
            </div>
            <button class="btn btn--primary btn--lg" type="button" data-pd-add ${outOfStock ? 'disabled title="این محصول فعلاً ناموجود است"' : ''}>
              ${icon('cart')} ${outOfStock ? 'ناموجود' : 'افزودن به سبد خرید'}
            </button>
            <button class="btn btn--ghost" type="button" data-wishlist="${product.slug}" aria-pressed="${inWishlist}" aria-label="افزودن ${product.name} به علاقه‌مندی‌ها">
              ${icon('heart')} علاقه‌مندی
            </button>
          </div>

          <p class="buy-note">${icon('check')} ارسال رایگان برای خرید بالای ۵ میلیون تومان — ضمانت ۷ روز بازگشت کالا</p>
        </div>
      </div>
    </div>

    <div class="pd-sections">
      <div class="tabs" role="tablist" aria-label="اطلاعات محصول">
        <button class="tab-btn is-active" type="button" role="tab" id="tabbtn-desc" aria-controls="tab-desc" aria-selected="true" data-tab="desc">توضیحات</button>
        <button class="tab-btn" type="button" role="tab" id="tabbtn-specs" aria-controls="tab-specs" aria-selected="false" data-tab="specs">مشخصات فنی</button>
        <button class="tab-btn" type="button" role="tab" id="tabbtn-compat" aria-controls="tab-compat" aria-selected="false" data-tab="compat">سازگاری خودرو</button>
        <button class="tab-btn" type="button" role="tab" id="tabbtn-reviews" aria-controls="tab-reviews" aria-selected="false" data-tab="reviews">نظرات (${faDigits(
            product.reviewCount
        )})</button>
      </div>

      <section class="panel tab-panel" id="tab-desc" role="tabpanel" aria-labelledby="tabbtn-desc" tabindex="0">
        <h2>درباره ${product.name}</h2>
        <div class="prose">
          ${product.description.map((paragraph) => `<p>${paragraph}</p>`).join('')}
          <ul>
            ${product.features.map((feature) => `<li>${feature}</li>`).join('')}
          </ul>
        </div>
      </section>

      <section class="panel tab-panel" id="tab-specs" role="tabpanel" aria-labelledby="tabbtn-specs" tabindex="0" hidden>
        <h2>مشخصات فنی</h2>
        <dl class="spec-list">
          ${product.specs
              .map(
                  ([label, value]) => `<div class="spec-row"><dt>${label}</dt><dd>${value}</dd></div>`
              )
              .join('')}
        </dl>
      </section>

      <section class="panel tab-panel" id="tab-compat" role="tabpanel" aria-labelledby="tabbtn-compat" tabindex="0" hidden>
        <h2>سازگاری با خودروها</h2>
        ${
            compatibility.length
                ? `<div class="table-wrap">
                    <table class="data-table">
                      <caption class="sr-only">فهرست خودروهای سازگار با ${product.name}</caption>
                      <thead><tr><th scope="col">برند</th><th scope="col">مدل</th><th scope="col">سال ساخت</th><th scope="col">تیپ</th></tr></thead>
                      <tbody>
                        ${compatibility
                            .map(
                                (entry) => `<tr>
                                  <td>${entry.brand}</td>
                                  <td>${entry.model}</td>
                                  <td>${entry.years.map((year) => faDigits(year)).join('، ')}</td>
                                  <td>${entry.trims.length ? entry.trims.join('، ') : 'همه تیپ‌ها'}</td>
                                </tr>`
                            )
                            .join('')}
                      </tbody>
                    </table>
                  </div>
                  <p class="form-note" style="margin-top:10px">برای اطمینان از سازگاری، <a class="text-brand" href="compatibility.html">جستجوی سازگاری</a> را بر اساس خودروی خود انجام دهید.</p>`
                : '<p class="text-muted">برای این محصول فهرست سازگاری ثبت نشده است. برای مشاوره با پشتیبانی تماس بگیرید.</p>'
        }
      </section>

      <section class="panel tab-panel" id="tab-reviews" role="tabpanel" aria-labelledby="tabbtn-reviews" tabindex="0" hidden>
        <h2>نظرات مشتریان</h2>
        <div class="review-summary">
          <div class="review-score">
            <strong>${faDigits(Number(product.rating).toFixed(1)).replace('.', '٫')}</strong>
            ${ratingStars(product.rating)}
            <span>از ${faDigits(product.reviewCount)} نظر</span>
          </div>
          <p class="form-note" style="margin:0;max-width:52ch">
            این صفحه فقط نظرات ثبت‌شده را نمایش می‌دهد. در نسخه نمایشی امکان ثبت نظر یا امتیاز وجود ندارد.
          </p>
        </div>
        <div class="review-list">
          ${
              reviews.length
                  ? reviews
                        .map(
                            (review) => `<article class="review-card">
                              <div class="review-head">
                                <div class="review-author">
                                  <span class="review-avatar" aria-hidden="true">${review.name.charAt(0)}</span>
                                  <span>
                                    <span class="review-name">${review.name}</span>
                                    ${review.verified ? '<span class="badge badge--stock" style="margin-inline-start:6px">خرید تأییدشده</span>' : ''}
                                  </span>
                                </div>
                                ${ratingStars(review.rating)}
                              </div>
                              <p class="review-text">${review.text}</p>
                            </article>`
                        )
                        .join('')
                  : '<p class="text-muted">هنوز نظری برای این محصول ثبت نشده است.</p>'
          }
        </div>
      </section>
    </div>

    <section class="section" aria-labelledby="related-title">
      <div class="section-head">
        <div>
          <h2 class="section-title" id="related-title">محصولات مرتبط</h2>
          <p class="section-sub">پیشنهادهایی از همین دسته‌بندی و پرفروش‌های فروشگاه</p>
        </div>
        <a class="link-arrow" href="${category ? `category.html?slug=${category.slug}` : 'shop.html'}">
          مشاهده همه ${icon('arrowLeft')}
        </a>
      </div>
      <div class="product-grid">${productRelated(product).map(productCard).join('')}</div>
    </section>`;

    /* گالری */
    const mainImage = document.getElementById('gallery-main-image');
    root.querySelectorAll('[data-gallery-thumb]').forEach((thumb) => {
        thumb.addEventListener('click', () => {
            const index = Number(thumb.dataset.galleryThumb);
            mainImage.src = product.gallery[index];
            root.querySelectorAll('[data-gallery-thumb]').forEach((item) => item.classList.toggle('is-active', item === thumb));
        });
    });

    /* تعداد */
    const qtyInput = document.getElementById('pd-qty');
    const maxQty = Math.max(1, product.stock);
    const clampQty = (value) => Math.min(maxQty, Math.max(1, Number(toLatinDigits(value)) || 1));

    root.querySelector('[data-qty-minus]')?.addEventListener('click', () => {
        qtyInput.value = clampQty(Number(qtyInput.value) - 1);
    });
    root.querySelector('[data-qty-plus]')?.addEventListener('click', () => {
        qtyInput.value = clampQty(Number(qtyInput.value) + 1);
    });
    qtyInput?.addEventListener('change', () => {
        qtyInput.value = clampQty(qtyInput.value);
    });

    /* افزودن به سبد */
    root.querySelector('[data-pd-add]')?.addEventListener('click', () => {
        if (typeof Cart === 'undefined') return;
        Cart.add(product.slug, clampQty(qtyInput ? qtyInput.value : 1));
        if (typeof updateBadges === 'function') updateBadges();
        showToast('محصول به سبد خرید اضافه شد');
    });

    /* تب‌ها */
    const tabs = Array.from(root.querySelectorAll('[data-tab]'));
    const activateTab = (tab) => {
        tabs.forEach((item) => {
            const isActive = item === tab;
            item.classList.toggle('is-active', isActive);
            item.setAttribute('aria-selected', String(isActive));
            const panel = document.getElementById(item.getAttribute('aria-controls'));
            if (panel) panel.hidden = !isActive;
        });
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activateTab(tab));
        tab.addEventListener('keydown', (event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            const nextIndex = event.key === 'ArrowLeft' ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
            tabs[nextIndex].focus();
            activateTab(tabs[nextIndex]);
        });
    });

    if (typeof Wishlist !== 'undefined') Wishlist.syncButtons();
}

document.addEventListener('DOMContentLoaded', initProductPage);
