/* ==========================================================================
   کامپوننت‌های مشترک: هدر، منوی موبایل، فوتر، کارت محصول، دسته‌بندی، امتیاز
   ========================================================================== */

const ICONS = {
    gauge: '<path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="m13.4 12.6 3.6-3.6"/><path d="M4.2 18a9 9 0 1 1 15.6 0"/><path d="M4 21h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    heart: '<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 1 0-7.4 7.4l1.4 1.4L12 21l7.4-6.6 1.4-1.4a5.2 5.2 0 0 0 0-7.4Z"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.2l2.2 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.3L21.5 7H6"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
    close: '<path d="m6 6 12 12"/><path d="m18 6-12 12"/>',
    phone: '<path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 12l4 1.5v3A2.5 2.5 0 0 1 17.5 19 15.5 15.5 0 0 1 5 6.5 2.5 2.5 0 0 1 6.5 3Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.6 7.5 9 4.3-1.4 7.5-4.5 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    truck: '<path d="M2.5 6h10v10h-10z"/><path d="M12.5 9H17l3 3v4h-7.5"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.2L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8 8 0 0 0 14.6 4.2L21 15"/><path d="M21 20v-5h-5"/>',
    headset: '<path d="M4 13v-1a8 8 0 0 1 16 0v1"/><path d="M4 13h2.5v5H5.5A1.5 1.5 0 0 1 4 16.5Z"/><path d="M20 13h-2.5v5h1A1.5 1.5 0 0 0 20 16.5Z"/><path d="M17.5 18v.5A2.5 2.5 0 0 1 15 21h-3"/>',
    star: '<path fill="currentColor" stroke="none" d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8L12 3.5Z"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5"/><path d="M14 11v5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    chevronLeft: '<path d="m14 6-6 6 6 6"/>',
    chevronRight: '<path d="m10 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    filter: '<path d="M4 6h16"/><path d="M7 12h10"/><path d="M10 18h4"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    telegram: '<path d="m21 4-3 16-5.5-4.5L9 19l-.5-5L3 11l18-7Z"/><path d="m9.5 14.5 8-7"/>',
    sparkle: '<path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/><path d="m6 6 2.5 2.5"/><path d="m15.5 15.5 2.5 2.5"/><path d="m18 6-2.5 2.5"/><path d="m8.5 15.5-2.5 2.5"/>',
};

function icon(name, className = '') {
    return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

/* ------------------------------------------------------------------ هدر */
function renderHeader() {
    const host = document.getElementById('site-header');
    if (!host) return;

    const page = document.body.dataset.page || '';
    const navItems = [
        { key: 'home', label: 'خانه', href: 'index.html' },
        { key: 'shop', label: 'فروشگاه', href: 'shop.html' },
        { key: 'compatibility', label: 'تطبیق با خودرو', href: 'compatibility.html' },
        { key: 'about', label: 'درباره ما', href: 'about.html' },
        { key: 'contact', label: 'تماس با ما', href: 'contact.html' },
    ];

    const links = navItems
        .map(
            (item) =>
                `<li><a class="nav-link${page === item.key ? ' is-active' : ''}" href="${item.href}"${
                    page === item.key ? ' aria-current="page"' : ''
                }>${item.label}</a></li>`
        )
        .join('');

    host.innerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="index.html" aria-label="${SITE.name} — صفحه اصلی">
          <span class="brand-mark" aria-hidden="true">${icon('gauge')}</span>
          <span>
            <span class="brand-name">${SITE.name}</span>
            <span class="brand-sub">کلاستر و صفحه کیلومتر</span>
          </span>
        </a>

        <nav class="main-nav" aria-label="منوی اصلی">
          <ul class="nav-list">${links}</ul>
        </nav>

        <div class="header-search">
          <form class="search-form" role="search" action="shop.html" method="get" data-search-form>
            <label class="sr-only" for="header-search-input">جستجوی محصولات</label>
            <input class="search-input" id="header-search-input" type="search" name="q" placeholder="جستجوی محصول، دسته یا خودرو…" autocomplete="off" data-search-input>
            <button class="search-submit" type="submit" aria-label="جستجو">${icon('search')}</button>
          </form>
          <div class="search-results" data-search-results hidden></div>
        </div>

        <div class="header-actions">
          <a class="icon-btn" href="wishlist.html" aria-label="علاقه‌مندی‌ها">
            ${icon('heart')}
            <span class="icon-badge" data-wish-count hidden>۰</span>
          </a>
          <a class="icon-btn" href="cart.html" aria-label="سبد خرید">
            ${icon('cart')}
            <span class="icon-badge" data-cart-count hidden>۰</span>
          </a>
          <button class="icon-btn menu-toggle" type="button" aria-label="باز کردن منو" aria-expanded="false" aria-controls="mobile-drawer" data-drawer-open>
            ${icon('menu')}
          </button>
        </div>
      </div>
    </header>`;
}

/* ------------------------------------------------------------ منوی موبایل */
function renderDrawer() {
    const host = document.getElementById('site-drawer');
    if (!host) return;

    const page = document.body.dataset.page || '';
    const items = [
        { key: 'home', label: 'خانه', href: 'index.html' },
        { key: 'shop', label: 'فروشگاه', href: 'shop.html' },
        { key: 'compatibility', label: 'تطبیق با خودرو', href: 'compatibility.html' },
        { key: 'cart', label: 'سبد خرید', href: 'cart.html' },
        { key: 'wishlist', label: 'علاقه‌مندی‌ها', href: 'wishlist.html' },
        { key: 'about', label: 'درباره ما', href: 'about.html' },
        { key: 'contact', label: 'تماس با ما', href: 'contact.html' },
    ];

    host.innerHTML = `
      <div class="drawer-overlay" data-drawer-close></div>
      <aside class="mobile-drawer" id="mobile-drawer" aria-label="منوی موبایل" aria-hidden="true">
        <div class="drawer-head">
          <a class="brand" href="index.html">
            <span class="brand-mark" aria-hidden="true">${icon('gauge')}</span>
            <span class="brand-name">${SITE.name}</span>
          </a>
          <button class="icon-btn" type="button" aria-label="بستن منو" data-drawer-close>${icon('close')}</button>
        </div>
        <nav aria-label="منوی موبایل">
          <ul class="drawer-nav">
            ${items
                .map(
                    (item) =>
                        `<li><a href="${item.href}" class="${page === item.key ? 'is-active' : ''}"${
                            page === item.key ? ' aria-current="page"' : ''
                        }>${item.label}${icon('chevronLeft')}</a></li>`
                )
                .join('')}
          </ul>
        </nav>
        <div class="drawer-foot">
          <p style="margin:0 0 4px">${icon('phone', 'inline-icon')} ${SITE.phone}</p>
          <p style="margin:0">${SITE.hours}</p>
        </div>
      </aside>`;
}

/* ------------------------------------------------------------------ فوتر */
function renderFooter() {
    const host = document.getElementById('site-footer');
    if (!host) return;

    const quickLinks = [
        { label: 'همه محصولات', href: 'shop.html' },
        { label: 'تطبیق با خودرو', href: 'compatibility.html' },
        { label: 'درباره دیجی کیلومتر', href: 'about.html' },
        { label: 'تماس با ما', href: 'contact.html' },
        { label: 'سبد خرید', href: 'cart.html' },
    ];

    host.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-top">
          <div class="footer-about">
            <div class="footer-brand">
              <span class="brand-mark" aria-hidden="true">${icon('gauge')}</span>
              <span class="brand-name">${SITE.name}</span>
            </div>
            <p>فروشگاه تخصصی کلاستر و صفحه کیلومتر خودروهای ایرانی و خارجی؛ با مشاوره تخصصی، ضمانت اصالت کالا و ارسال به سراسر کشور.</p>
          </div>

          <div class="footer-col">
            <h3>دسترسی سریع</h3>
            <ul class="footer-links">
              ${quickLinks.map((item) => `<li><a href="${item.href}">${item.label}</a></li>`).join('')}
            </ul>
          </div>

          <div class="footer-col">
            <h3>دسته‌بندی‌ها</h3>
            <ul class="footer-links">
              ${CATEGORIES.map((cat) => `<li><a href="category.html?slug=${cat.slug}">${cat.name}</a></li>`).join('')}
            </ul>
          </div>

          <div class="footer-col">
            <h3>ارتباط با ما</h3>
            <ul class="footer-contact">
              <li>${icon('phone')}<span>${SITE.phone} — ${SITE.mobile}</span></li>
              <li>${icon('mail')}<span>${SITE.email}</span></li>
              <li>${icon('pin')}<span>${SITE.address}</span></li>
              <li>${icon('clock')}<span>${SITE.hours}</span></li>
            </ul>
            <form class="newsletter" data-newsletter novalidate>
              <label class="sr-only" for="newsletter-email">ایمیل برای خبرنامه</label>
              <input class="input" id="newsletter-email" type="email" name="email" placeholder="ایمیل شما" autocomplete="email">
              <button class="btn btn--primary" type="submit">عضویت</button>
            </form>
            <p class="newsletter-note">در نسخه نمایشی، خبرنامه فقط نمایشی است و ایمیلی ارسال نمی‌شود.</p>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© ${SITE.name} — همه حقوق محفوظ است.</span>
          <div class="trust">
            <span>${icon('shield')} ضمانت اصالت کالا</span>
            <span>${icon('truck')} ارسال به سراسر کشور</span>
          </div>
        </div>
      </div>
    </footer>`;
}

/* -------------------------------------------------- سازگاری محصول با خودرو */
function compatibilityFor(slug) {
    return COMPATIBILITY.filter((entry) => entry.product === slug);
}

function productBrands(slug) {
    return Array.from(new Set(compatibilityFor(slug).map((entry) => entry.brand)));
}

/** آیا محصول با خودروی انتخاب‌شده سازگار است؟ (مقادیر خالی نادیده گرفته می‌شوند) */
function productMatchesVehicle(product, { brand = '', model = '', year = '', trim = '' } = {}) {
    return compatibilityFor(product.slug).some((entry) => {
        if (brand && entry.brand !== brand) return false;
        if (model && entry.model !== model) return false;
        if (year && !entry.years.includes(Number(toLatinDigits(year)))) return false;
        if (trim && entry.trims.length && !entry.trims.includes(trim)) return false;
        return true;
    });
}

/* ------------------------------------------------------------- امتیاز ستاره */
function ratingStars(rating, count) {
    const rounded = Math.round(rating);
    let stars = '';
    for (let i = 1; i <= 5; i += 1) {
        stars += icon('star', i <= rounded ? '' : 'star-empty');
    }
    const ratingFa = faDigits(Number(rating).toFixed(1)).replace('.', '٫');
    return `<span class="rating" aria-label="امتیاز ${ratingFa} از ۵${count ? ` از ${faDigits(count)} نظر` : ''}">
        <span class="stars" aria-hidden="true">${stars}</span>
        <span>${ratingFa}</span>
        ${count ? `<span>(${faDigits(count)} نظر)</span>` : ''}
      </span>`;
}

/* ---------------------------------------------------------- کارت دسته‌بندی */
function categoryCard(category) {
    const count = PRODUCTS.filter((p) => p.category === category.slug).length;
    return `
    <a class="category-card" href="category.html?slug=${category.slug}">
      <span class="category-media">
        <img src="${category.image}" alt="${category.name}" loading="lazy" width="320" height="275">
      </span>
      <span class="category-body">
        <span class="category-name">${category.name}</span>
        <span class="category-count">${faDigits(count)} محصول</span>
      </span>
    </a>`;
}

/* ------------------------------------------------------------ کارت محصول */
function productCard(product) {
    const category = CATEGORIES.find((c) => c.slug === product.category);
    const off = discountPercent(product.price, product.oldPrice);
    const inWishlist = typeof Wishlist !== 'undefined' && Wishlist.has(product.slug);
    const outOfStock = product.stock === 0;

    const badges = [
        off ? `<span class="badge badge--sale">${faDigits(off)}٪ تخفیف</span>` : '',
        product.isNew ? '<span class="badge badge--new">جدید</span>' : '',
        outOfStock ? '<span class="badge badge--out">ناموجود</span>' : '',
    ]
        .filter(Boolean)
        .join('');

    return `
    <article class="product-card">
      <a class="product-media" href="product.html?id=${product.slug}" aria-label="${product.name}">
        <img src="${product.image}" alt="${product.name}" loading="lazy" width="512" height="512">
      </a>
      <div class="product-badges">${badges}</div>
      <button class="wish-btn${inWishlist ? ' is-active' : ''}" type="button" data-wishlist="${product.slug}" aria-pressed="${inWishlist}" aria-label="افزودن ${product.name} به علاقه‌مندی‌ها">
        ${icon('heart')}
      </button>
      <div class="product-body">
        <span class="product-cat">${category ? category.name : ''}</span>
        <a class="product-title" href="product.html?id=${product.slug}">${product.name}</a>
        ${ratingStars(product.rating, product.reviewCount)}
        <div class="product-price">
          <span class="price-now">${faNumber(product.price)} <span class="unit">تومان</span></span>
          ${product.oldPrice ? `<span class="price-old">${faNumber(product.oldPrice)}</span>` : ''}
        </div>
        <div class="product-foot">
          ${
              outOfStock
                  ? '<button class="btn-add" type="button" disabled title="این محصول فعلاً ناموجود است">ناموجود</button>'
                  : `<button class="btn-add" type="button" data-add-cart="${product.slug}">${icon('cart')} افزودن به سبد</button>`
          }
          <a class="btn-view" href="product.html?id=${product.slug}" aria-label="مشاهده جزئیات ${product.name}">${icon('eye')}</a>
        </div>
      </div>
    </article>`;
}

/* -------------------------------------------------------------- حالت خالی */
function emptyState({ title, text, actionLabel, actionHref, iconName = 'search' }) {
    return `
    <div class="empty-state">
      ${icon(iconName)}
      <h3>${title}</h3>
      <p>${text}</p>
      ${actionLabel && actionHref ? `<a class="btn btn--primary" href="${actionHref}">${actionLabel}</a>` : ''}
    </div>`;
}

/* ----------------------------------------------------------- مسیر راهنما */
function renderBreadcrumb(items, hostId = 'breadcrumb') {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = items
        .map((item, index) => {
            const isLast = index === items.length - 1;
            if (isLast) return `<span aria-current="page">${item.label}</span>`;
            return `<a href="${item.href}">${item.label}</a><span class="sep" aria-hidden="true">/</span>`;
        })
        .join('');
}

/* ------------------------------------------------------------------ توست */
function showToast(message, type = 'success') {
    let wrap = document.getElementById('toast-wrap');
    if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'toast-wrap';
        wrap.className = 'toast-wrap';
        wrap.setAttribute('aria-live', 'polite');
        document.body.appendChild(wrap);
    }
    const toast = document.createElement('div');
    toast.className = `toast${type === 'warn' ? ' toast--warn' : ''}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `${icon(type === 'warn' ? 'info' : 'check')}<span>${escapeHtml(message)}</span>`;
    wrap.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
}

/* --------------------------------------------------------- به‌روزرسانی شمارنده */
function updateBadges() {
    const cartCount = typeof Cart !== 'undefined' ? Cart.count() : 0;
    const wishCount = typeof Wishlist !== 'undefined' ? Wishlist.count() : 0;

    document.querySelectorAll('[data-cart-count]').forEach((el) => {
        el.textContent = faDigits(cartCount);
        el.hidden = cartCount === 0;
    });
    document.querySelectorAll('[data-wish-count]').forEach((el) => {
        el.textContent = faDigits(wishCount);
        el.hidden = wishCount === 0;
    });
}

/* ------------------------------------------------------------------ منو */
function initDrawer() {
    const toggle = document.querySelector('[data-drawer-open]');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    const open = () => {
        document.body.classList.add('drawer-open');
        toggle.setAttribute('aria-expanded', 'true');
        drawer.setAttribute('aria-hidden', 'false');
        const firstLink = drawer.querySelector('a');
        if (firstLink) firstLink.focus();
    };

    const close = () => {
        if (!document.body.classList.contains('drawer-open')) return;
        document.body.classList.remove('drawer-open');
        toggle.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
        toggle.focus();
    };

    toggle.addEventListener('click', () => {
        if (document.body.classList.contains('drawer-open')) close();
        else open();
    });

    document.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', close));

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') close();
    });

    drawer.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
        document.body.classList.remove('drawer-open');
    }));
}

/* ------------------------------------------------------- راه‌اندازی مشترک */
function initLayout() {
    renderHeader();
    renderDrawer();
    renderFooter();
    initDrawer();
    if (typeof initSearch === 'function') initSearch();
    updateBadges();

    document.addEventListener('click', (event) => {
        const wishButton = event.target.closest('[data-wishlist]');
        if (wishButton) {
            event.preventDefault();
            if (typeof Wishlist !== 'undefined') {
                const added = Wishlist.toggle(wishButton.dataset.wishlist);
                Wishlist.syncButtons();
                updateBadges();
                document.dispatchEvent(new CustomEvent('wishlist:change'));
                showToast(added ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد', added ? 'success' : 'warn');
            }
            return;
        }

        const addButton = event.target.closest('[data-add-cart]');
        if (addButton) {
            event.preventDefault();
            if (typeof Cart !== 'undefined') {
                Cart.add(addButton.dataset.addCart, Number(addButton.dataset.qty || 1));
                updateBadges();
                showToast('محصول به سبد خرید اضافه شد');
            }
        }
    });

    document.querySelectorAll('[data-newsletter]').forEach((form) => {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = form.querySelector('input[type="email"]');
            if (!input || !input.value.trim()) {
                showToast('ایمیل خود را وارد کنید', 'warn');
                return;
            }
            showToast('نسخه نمایشی: ایمیل شما ذخیره نمی‌شود', 'warn');
        });
    });
}

document.addEventListener('DOMContentLoaded', initLayout);
