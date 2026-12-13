/* ==========================================================================
   سبد خرید — فقط سمت مرورگر و در localStorage
   ========================================================================== */

const Cart = {
    key: 'digikilometer_cart_v1',

    items() {
        const items = storageGet(this.key, []);
        if (!Array.isArray(items)) return [];
        return items.filter((item) => item && typeof item.id === 'string' && Number(item.qty) > 0);
    },

    save(items) {
        storageSet(this.key, items);
        if (typeof updateBadges === 'function') updateBadges();
    },

    add(id, qty = 1) {
        const product = PRODUCTS.find((p) => p.slug === id);
        if (!product || product.stock === 0) return false;
        const items = this.items();
        const existing = items.find((item) => item.id === id);
        const max = Math.max(1, product.stock);
        if (existing) {
            existing.qty = Math.min(max, Number(existing.qty) + Number(qty || 1));
        } else {
            items.push({ id, qty: Math.min(max, Math.max(1, Number(qty) || 1)) });
        }
        this.save(items);
        return true;
    },

    setQty(id, qty) {
        const product = PRODUCTS.find((p) => p.slug === id);
        const items = this.items();
        const item = items.find((entry) => entry.id === id);
        if (!item) return;
        const nextQty = Math.max(1, Math.min(product ? product.stock : 99, Number(qty) || 1));
        item.qty = nextQty;
        this.save(items);
    },

    remove(id) {
        this.save(this.items().filter((item) => item.id !== id));
    },

    clear() {
        this.save([]);
    },

    count() {
        return this.items().reduce((sum, item) => sum + Number(item.qty), 0);
    },

    detailed() {
        return this.items()
            .map((item) => {
                const product = PRODUCTS.find((p) => p.slug === item.id);
                if (!product) return null;
                return { product, qty: Number(item.qty) };
            })
            .filter(Boolean);
    },

    subtotal() {
        return this.detailed().reduce((sum, entry) => sum + entry.product.price * entry.qty, 0);
    },

    discount() {
        return this.detailed().reduce((sum, entry) => {
            const old = entry.product.oldPrice || entry.product.price;
            return sum + (old - entry.product.price) * entry.qty;
        }, 0);
    },

    shipping() {
        const subtotal = this.subtotal();
        if (!subtotal) return 0;
        return subtotal >= 5000000 ? 0 : 45000;
    },

    total() {
        return this.subtotal() + this.shipping();
    },
};

/* ---------------------------------------------------- صفحه سبد خرید */
function renderCartPage() {
    const root = document.getElementById('cart-root');
    if (!root) return;

    const entries = Cart.detailed();

    if (!entries.length) {
        root.innerHTML = emptyState({
            title: 'سبد خرید شما خالی است',
            text: 'هنوز محصولی به سبد اضافه نکرده‌اید. از فروشگاه کلاستر مناسب خودروی خود را انتخاب کنید.',
            actionLabel: 'رفتن به فروشگاه',
            actionHref: 'shop.html',
            iconName: 'cart',
        });
        return;
    }

    const itemCount = Cart.count();

    root.innerHTML = `
    <div class="cart-layout">
      <div class="cart-list">
        ${entries
            .map(({ product, qty }) => {
                const category = CATEGORIES.find((c) => c.slug === product.category);
                return `<article class="cart-item" data-cart-item="${product.slug}">
                  <a href="product.html?id=${product.slug}" aria-label="${product.name}">
                    <img src="${product.image}" alt="${product.name}" width="88" height="88" loading="lazy">
                  </a>
                  <div>
                    <a class="cart-item-title" href="product.html?id=${product.slug}">${product.name}</a>
                    <span class="cart-item-meta">${category ? category.name : ''} — قیمت واحد: ${toman(product.price)}</span>
                    <div class="cart-item-actions">
                      <div class="qty" role="group" aria-label="تعداد ${product.name}">
                        <button type="button" data-cart-dec="${product.slug}" aria-label="کاهش تعداد">−</button>
                        <input type="number" min="1" max="${Math.max(1, product.stock)}" value="${qty}" inputmode="numeric" data-cart-input="${product.slug}" aria-label="تعداد ${product.name}">
                        <button type="button" data-cart-inc="${product.slug}" aria-label="افزایش تعداد">+</button>
                      </div>
                      <button class="remove-btn" type="button" data-cart-remove="${product.slug}">
                        ${icon('trash')} حذف از سبد
                      </button>
                    </div>
                  </div>
                  <span class="cart-item-price">${faNumber(product.price * qty)} <span class="unit">تومان</span></span>
                </article>`;
            })
            .join('')}
      </div>

      <aside class="summary-card" aria-label="خلاصه سفارش">
        <h2>خلاصه سفارش</h2>
        <div class="summary-row"><span>تعداد اقلام</span><span>${faDigits(itemCount)} عدد</span></div>
        <div class="summary-row"><span>مبلغ کالاها</span><span>${toman(Cart.subtotal())}</span></div>
        <div class="summary-row"><span>سود شما از تخفیف</span><span>${Cart.discount() ? toman(Cart.discount()) : '۰ تومان'}</span></div>
        <div class="summary-row"><span>هزینه ارسال</span><span>${Cart.shipping() ? toman(Cart.shipping()) : 'رایگان'}</span></div>
        <div class="summary-total"><span>مبلغ قابل پرداخت</span><strong>${toman(Cart.total())}</strong></div>
        <p class="summary-note">این سبد خرید یک نمایش است؛ پرداخت و ثبت سفارش در این نسخه فعال نیست.</p>
        <button class="btn btn--primary btn--block" type="button" disabled title="این قابلیت در نسخه نمایشی فعال نیست">ادامه فرآیند خرید</button>
        <a class="btn btn--ghost btn--block" href="shop.html">ادامه خرید</a>
        <span class="demo-tag">${icon('info')} نسخه نمایشی</span>
      </aside>
    </div>`;
}

function initCartPage() {
    const root = document.getElementById('cart-root');
    if (!root) return;

    renderCartPage();

    document.addEventListener('click', (event) => {
        const inc = event.target.closest('[data-cart-inc]');
        const dec = event.target.closest('[data-cart-dec]');
        const remove = event.target.closest('[data-cart-remove]');

        if (inc) {
            const id = inc.dataset.cartInc;
            const item = Cart.items().find((entry) => entry.id === id);
            Cart.setQty(id, (item ? Number(item.qty) : 1) + 1);
            renderCartPage();
            return;
        }

        if (dec) {
            const id = dec.dataset.cartDec;
            const item = Cart.items().find((entry) => entry.id === id);
            Cart.setQty(id, (item ? Number(item.qty) : 1) - 1);
            renderCartPage();
            return;
        }

        if (remove) {
            Cart.remove(remove.dataset.cartRemove);
            renderCartPage();
            showToast('محصول از سبد خرید حذف شد', 'warn');
        }
    });

    root.addEventListener('change', (event) => {
        const input = event.target.closest('[data-cart-input]');
        if (!input) return;
        Cart.setQty(input.dataset.cartInput, input.value);
        renderCartPage();
    });
}

document.addEventListener('DOMContentLoaded', initCartPage);
