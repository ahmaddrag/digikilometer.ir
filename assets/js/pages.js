/* ==========================================================================
   صفحات ثابت (درباره ما، تماس، سبد خرید، علاقه‌مندی‌ها) — مسیر راهنما
   ========================================================================== */

function initStaticPageChrome() {
    const labels = {
        about: 'درباره ما',
        contact: 'تماس با ما',
        cart: 'سبد خرید',
        wishlist: 'علاقه‌مندی‌ها',
    };
    const page = document.body.dataset.page;
    const host = document.getElementById('breadcrumb');
    if (labels[page] && host) {
        renderBreadcrumb([{ label: 'خانه', href: 'index.html' }, { label: labels[page] }]);
    }
}

document.addEventListener('DOMContentLoaded', initStaticPageChrome);
