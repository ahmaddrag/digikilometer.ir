/* ==========================================================================
   علاقه‌مندی‌ها — فقط سمت مرورگر و در localStorage
   ========================================================================== */

const Wishlist = {
    key: 'digikilometer_wishlist_v1',

    ids() {
        const ids = storageGet(this.key, []);
        return Array.isArray(ids) ? ids.filter((id) => PRODUCTS.some((p) => p.slug === id)) : [];
    },

    save(ids) {
        storageSet(this.key, ids);
        if (typeof updateBadges === 'function') updateBadges();
    },

    has(id) {
        return this.ids().includes(id);
    },

    toggle(id) {
        const ids = this.ids();
        if (ids.includes(id)) {
            this.save(ids.filter((entry) => entry !== id));
            return false;
        }
        ids.push(id);
        this.save(ids);
        return true;
    },

    remove(id) {
        this.save(this.ids().filter((entry) => entry !== id));
    },

    count() {
        return this.ids().length;
    },

    products() {
        return this.ids()
            .map((id) => PRODUCTS.find((p) => p.slug === id))
            .filter(Boolean);
    },

    /** هم‌زمان‌سازی ظاهر همه دکمه‌های قلب با وضعیت فعلی */
    syncButtons() {
        document.querySelectorAll('[data-wishlist]').forEach((button) => {
            const active = this.has(button.dataset.wishlist);
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    },
};

/* ------------------------------------------------ صفحه علاقه‌مندی‌ها */
function renderWishlistPage() {
    const root = document.getElementById('wishlist-root');
    if (!root) return;

    const products = Wishlist.products();

    if (!products.length) {
        root.innerHTML = emptyState({
            title: 'فهرست علاقه‌مندی‌ها خالی است',
            text: 'با زدن آیکون قلب روی هر محصول، آن را برای بررسی بعدی در این فهرست ذخیره کنید.',
            actionLabel: 'مشاهده محصولات',
            actionHref: 'shop.html',
            iconName: 'heart',
        });
        return;
    }

    root.innerHTML = `
      <div class="shop-head-row">
        <h2 class="section-title" style="font-size:18px">${faDigits(products.length)} محصول ذخیره‌شده</h2>
        <button class="chip chip--clear" type="button" data-clear-wishlist>حذف همه</button>
      </div>
      <div class="product-grid">${products.map(productCard).join('')}</div>`;
}

function initWishlistPage() {
    const root = document.getElementById('wishlist-root');
    if (!root) return;

    renderWishlistPage();

    document.addEventListener('wishlist:change', renderWishlistPage);

    root.addEventListener('click', (event) => {
        const clearButton = event.target.closest('[data-clear-wishlist]');
        if (!clearButton) return;
        Wishlist.save([]);
        renderWishlistPage();
        if (typeof showToast === 'function') showToast('فهرست علاقه‌مندی‌ها پاک شد', 'warn');
    });
}

document.addEventListener('DOMContentLoaded', initWishlistPage);
