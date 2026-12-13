/* ==========================================================================
   ابزارهای عمومی — اعداد فارسی، قیمت تومانی، پارامترهای URL و…
   ========================================================================== */

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** تبدیل ارقام لاتین به فارسی */
function faDigits(value) {
    return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** تبدیل ارقام فارسی/عربی به لاتین (برای ورودی‌های عددی) */
function toLatinDigits(value) {
    return String(value)
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

/** عدد با جداکننده هزارگان فارسی (بدون واحد) */
function faNumber(value) {
    const n = Math.round(Number(value) || 0);
    return faDigits(String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '٬')) + (n < 0 ? '−' : '');
}

/** قیمت تومانی: ۱٬۲۵۰٬۰۰۰ تومان */
function toman(value) {
    return faNumber(value) + ' تومان';
}

/** درصد تخفیف */
function discountPercent(price, oldPrice) {
    if (!oldPrice || oldPrice <= price) return 0;
    return Math.round(((oldPrice - price) / oldPrice) * 100);
}

/** خواندن پارامتر آدرس */
function getParam(name) {
    return new URLSearchParams(window.location.search).get(name) || '';
}

/** ساخت آدرس با پارامترها */
function buildUrl(page, params) {
    const search = new URLSearchParams();
    Object.entries(params || {}).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined && !(Array.isArray(value) && !value.length)) {
            search.set(key, Array.isArray(value) ? value.join(',') : value);
        }
    });
    const query = search.toString();
    return query ? `${page}?${query}` : page;
}

/** تأخیر در اجرا (برای جستجو) */
function debounce(fn, wait) {
    let timer;
    return function debounced(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), wait);
    };
}

/** نرمال‌سازی متن فارسی برای جستجو */
function normalizeFa(value) {
    return String(value || '')
        .replace(/[يى]/g, 'ی')
        .replace(/ك/g, 'ک')
        .replace(/[ۀة]/g, 'ه')
        .replace(/[\u200c\u200f\u200e]/g, ' ')
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
}

/** فرار دادن متن برای درج در HTML */
function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/** ذخیره/خواندن امن localStorage (در حالت file:// هم کار می‌کند) */
function storageGet(key, fallback) {
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
        return fallback;
    }
}

function storageSet(key, value) {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        /* ذخیره‌سازی در دسترس نیست؛ نسخه نمایشی بدون آن هم کار می‌کند */
    }
}
