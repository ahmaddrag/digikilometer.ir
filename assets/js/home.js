/* ==========================================================================
   صفحه اصلی — دسته‌بندی‌ها، پرفروش‌ها و مزیت‌های فروشگاه
   ========================================================================== */

function initHomePage() {
    const categoriesHost = document.getElementById('home-categories');
    const productsHost = document.getElementById('home-products');
    const benefitsHost = document.getElementById('home-benefits');

    if (categoriesHost) {
        categoriesHost.innerHTML = CATEGORIES.map(categoryCard).join('');
    }

    if (productsHost) {
        const bestSellers = [...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 8);
        productsHost.innerHTML = bestSellers.map(productCard).join('');
    }

    if (benefitsHost) {
        benefitsHost.innerHTML = BENEFITS.map(
            (benefit) => `<div class="benefit">
              <span class="benefit-icon" aria-hidden="true">${icon(benefit.icon)}</span>
              <span>
                <span class="benefit-title">${benefit.title}</span>
                <span class="benefit-text">${benefit.text}</span>
              </span>
            </div>`
        ).join('');
    }

    if (typeof Wishlist !== 'undefined') Wishlist.syncButtons();
}

document.addEventListener('DOMContentLoaded', initHomePage);
