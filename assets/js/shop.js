/* ==========================================================================
   صفحه فروشگاه — فیلتر، مرتب‌سازی و نمایش تدریجی محصولات (کاملاً سمت مرورگر)
   ========================================================================== */

const SHOP_PAGE_SIZE = 9;

const shopState = {
    q: '',
    categories: [],
    brands: [],
    model: '',
    type: '',
    min: '',
    max: '',
    stock: false,
    sale: false,
    sort: 'newest',
    visible: SHOP_PAGE_SIZE,
};

function readShopState() {
    const params = new URLSearchParams(window.location.search);
    const asList = (key) => (params.get(key) || '').split(',').filter(Boolean);

    shopState.q = params.get('q') || '';
    shopState.categories = asList('category');
    shopState.brands = asList('brand');
    shopState.model = params.get('model') || '';
    shopState.type = params.get('type') || '';
    shopState.min = params.get('min') || '';
    shopState.max = params.get('max') || '';
    shopState.stock = params.get('stock') === '1';
    shopState.sale = params.get('onSale') === '1';
    shopState.sort = params.get('sort') || 'newest';
    shopState.visible = SHOP_PAGE_SIZE;
}

function shopProductHaystack(product) {
    const category = CATEGORIES.find((c) => c.slug === product.category);
    const vehicles = COMPATIBILITY.filter((entry) => entry.product === product.slug).map(
        (entry) => `${entry.brand} ${entry.model}`
    );
    return normalizeFa([product.name, product.short, product.type, category ? category.name : '', ...vehicles].join(' '));
}

function shopFilteredProducts() {
    const query = normalizeFa(shopState.q);

    return PRODUCTS.filter((product) => {
        if (query && !shopProductHaystack(product).includes(query)) return false;
        if (shopState.categories.length && !shopState.categories.includes(product.category)) return false;
        if (shopState.brands.length) {
            const brands = productBrands(product.slug);
            if (!shopState.brands.some((brand) => brands.includes(brand))) return false;
        }
        if (shopState.model && !productMatchesVehicle(product, { model: shopState.model })) return false;
        if (shopState.type && product.type !== shopState.type) return false;
        if (shopState.min && product.price < Number(toLatinDigits(shopState.min))) return false;
        if (shopState.max && product.price > Number(toLatinDigits(shopState.max))) return false;
        if (shopState.stock && product.stock === 0) return false;
        if (shopState.sale && !(product.oldPrice && product.oldPrice > product.price)) return false;
        return true;
    });
}

function shopSortedProducts(list) {
    const sorted = [...list];
    switch (shopState.sort) {
        case 'best-selling':
            return sorted.sort((a, b) => b.sold - a.sold);
        case 'cheapest':
            return sorted.sort((a, b) => a.price - b.price);
        case 'expensive':
            return sorted.sort((a, b) => b.price - a.price);
        case 'popular':
            return sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        case 'newest':
        default:
            return sorted.sort((a, b) => b.added - a.added);
    }
}

function shopActiveFilterCount() {
    return (
        shopState.categories.length +
        shopState.brands.length +
        (shopState.model ? 1 : 0) +
        (shopState.type ? 1 : 0) +
        (shopState.min ? 1 : 0) +
        (shopState.max ? 1 : 0) +
        (shopState.stock ? 1 : 0) +
        (shopState.sale ? 1 : 0)
    );
}

function syncShopUrl() {
    const params = {};
    if (shopState.q) params.q = shopState.q;
    if (shopState.categories.length) params.category = shopState.categories.join(',');
    if (shopState.brands.length) params.brand = shopState.brands.join(',');
    if (shopState.model) params.model = shopState.model;
    if (shopState.type) params.type = shopState.type;
    if (shopState.min) params.min = shopState.min;
    if (shopState.max) params.max = shopState.max;
    if (shopState.stock) params.stock = '1';
    if (shopState.sale) params.onSale = '1';
    if (shopState.sort !== 'newest') params.sort = shopState.sort;

    const query = new URLSearchParams(params).toString();
    try {
        window.history.replaceState(null, '', query ? `shop.html?${query}` : 'shop.html');
    } catch (error) {
        /* در حالت file:// برخی مرورگرها اجازه تغییر آدرس را نمی‌دهند */
    }
}

function renderShopChips() {
    const host = document.getElementById('active-filters');
    if (!host) return;

    const chips = [];
    const addChip = (key, value, label) =>
        chips.push(
            `<span class="chip">${label}<button type="button" data-remove-filter="${key}" data-value="${escapeHtml(
                value
            )}" aria-label="حذف فیلتر ${label}">×</button></span>`
        );

    if (shopState.q) addChip('q', '', `جستجو: ${escapeHtml(shopState.q)}`);

    shopState.categories.forEach((slug) => {
        const category = CATEGORIES.find((c) => c.slug === slug);
        addChip('category', slug, category ? category.name : slug);
    });

    shopState.brands.forEach((brand) => addChip('brand', brand, brand));
    if (shopState.model) addChip('model', '', `مدل: ${shopState.model}`);
    if (shopState.type) addChip('type', '', `نوع: ${shopState.type}`);
    if (shopState.min) addChip('min', '', `از ${toman(shopState.min)}`);
    if (shopState.max) addChip('max', '', `تا ${toman(shopState.max)}`);
    if (shopState.stock) addChip('stock', '', 'فقط موجود');
    if (shopState.sale) addChip('sale', '', 'فقط تخفیف‌دار');

    if (chips.length > 1) {
        chips.push('<button class="chip chip--clear" type="button" data-clear-all>حذف همه فیلترها</button>');
    }

    host.innerHTML = chips.join('');
    host.hidden = chips.length === 0;
}

function renderShopResults() {
    const grid = document.getElementById('shop-grid');
    if (!grid) return;

    const list = shopSortedProducts(shopFilteredProducts());
    const countEl = document.getElementById('shop-result-count');
    const loadMoreWrap = document.getElementById('load-more-wrap');
    const loadMoreBtn = document.getElementById('load-more');
    const filtersToggleCount = document.getElementById('active-filter-count');

    if (countEl) {
        countEl.innerHTML = `${faDigits(list.length)} محصول یافت شد`;
    }

    if (filtersToggleCount) {
        const count = shopActiveFilterCount();
        filtersToggleCount.textContent = count ? `(${faDigits(count)} فیلتر فعال)` : '';
    }

    if (!list.length) {
        grid.innerHTML = emptyState({
            title: 'محصولی با این مشخصات پیدا نشد',
            text: 'فیلترها را تغییر دهید یا همه فیلترها را پاک کنید تا همه محصولات نمایش داده شوند.',
            actionLabel: 'مشاهده همه محصولات',
            actionHref: 'shop.html',
        });
    } else {
        grid.innerHTML = list.slice(0, shopState.visible).map(productCard).join('');
    }

    if (loadMoreWrap) {
        const remaining = list.length - shopState.visible;
        loadMoreWrap.hidden = remaining <= 0;
        if (loadMoreBtn && remaining > 0) {
            loadMoreBtn.textContent = `نمایش ${faDigits(Math.min(SHOP_PAGE_SIZE, remaining))} محصول بیشتر`;
        }
    }

    if (typeof Wishlist !== 'undefined') Wishlist.syncButtons();
    renderShopChips();
}

function renderShopControls() {
    const categoriesHost = document.getElementById('filter-categories');
    const brandsHost = document.getElementById('filter-brands');
    const modelSelect = document.getElementById('filter-model');
    const typeSelect = document.getElementById('filter-type');

    if (categoriesHost) {
        categoriesHost.innerHTML = CATEGORIES.map((category) => {
            const count = PRODUCTS.filter((p) => p.category === category.slug).length;
            return `<label class="check">
                <input type="checkbox" value="${category.slug}" ${shopState.categories.includes(category.slug) ? 'checked' : ''}>
                <span>${category.name}</span>
                <span class="filter-count">${faDigits(count)}</span>
              </label>`;
        }).join('');
    }

    if (brandsHost) {
        brandsHost.innerHTML = VEHICLES.map((vehicle) => {
            const count = PRODUCTS.filter((p) => productBrands(p.slug).includes(vehicle.brand)).length;
            return `<label class="check">
                <input type="checkbox" value="${vehicle.brand}" ${shopState.brands.includes(vehicle.brand) ? 'checked' : ''}>
                <span>${vehicle.brand}</span>
                <span class="filter-count">${faDigits(count)}</span>
              </label>`;
        }).join('');
    }

    if (modelSelect) {
        modelSelect.innerHTML =
            '<option value="">همه مدل‌ها</option>' +
            VEHICLES.map(
                (vehicle) =>
                    `<optgroup label="${vehicle.brand}">${vehicle.models
                        .map(
                            (model) =>
                                `<option value="${model.name}" ${shopState.model === model.name ? 'selected' : ''}>${model.name}</option>`
                        )
                        .join('')}</optgroup>`
            ).join('');
    }

    if (typeSelect) {
        const types = Array.from(new Set(PRODUCTS.map((p) => p.type)));
        typeSelect.innerHTML =
            '<option value="">همه انواع</option>' +
            types
                .map((type) => `<option value="${type}" ${shopState.type === type ? 'selected' : ''}>${type}</option>`)
                .join('');
    }

    const minInput = document.getElementById('filter-min');
    const maxInput = document.getElementById('filter-max');
    if (minInput) minInput.value = shopState.min ? toLatinDigits(shopState.min) : '';
    if (maxInput) maxInput.value = shopState.max ? toLatinDigits(shopState.max) : '';

    const stockInput = document.getElementById('filter-stock');
    const saleInput = document.getElementById('filter-sale');
    if (stockInput) stockInput.checked = shopState.stock;
    if (saleInput) saleInput.checked = shopState.sale;

    const sortSelect = document.getElementById('shop-sort');
    if (sortSelect) sortSelect.value = shopState.sort;
}

function renderShopHeading() {
    const title = document.getElementById('shop-title');
    const lead = document.getElementById('shop-lead');
    if (!title) return;

    if (shopState.q) {
        title.textContent = `نتایج جستجو برای «${shopState.q}»`;
        if (lead) lead.textContent = 'محصولات، دسته‌بندی‌ها و خودروهای مطابق با عبارت جستجوی شما.';
        document.title = `جستجو: ${shopState.q} | ${SITE.name}`;
    } else if (shopState.categories.length === 1) {
        const category = CATEGORIES.find((c) => c.slug === shopState.categories[0]);
        if (category) {
            title.textContent = category.name;
            if (lead) lead.textContent = category.description;
            document.title = `${category.name} | ${SITE.name}`;
        }
    }
}

function resetShopFilters() {
    shopState.q = '';
    shopState.categories = [];
    shopState.brands = [];
    shopState.model = '';
    shopState.type = '';
    shopState.min = '';
    shopState.max = '';
    shopState.stock = false;
    shopState.sale = false;
    shopState.sort = 'newest';
    shopState.visible = SHOP_PAGE_SIZE;

    renderShopControls();
    renderShopResults();
    syncShopUrl();
}

function initShopPage() {
    const grid = document.getElementById('shop-grid');
    if (!grid) return;

    renderBreadcrumb([{ label: 'خانه', href: 'index.html' }, { label: 'فروشگاه' }]);
    readShopState();
    renderShopHeading();
    renderShopControls();
    renderShopResults();

    const categoriesHost = document.getElementById('filter-categories');
    const brandsHost = document.getElementById('filter-brands');
    const modelSelect = document.getElementById('filter-model');
    const typeSelect = document.getElementById('filter-type');
    const stockInput = document.getElementById('filter-stock');
    const saleInput = document.getElementById('filter-sale');
    const sortSelect = document.getElementById('shop-sort');
    const minInput = document.getElementById('filter-min');
    const maxInput = document.getElementById('filter-max');
    const loadMoreBtn = document.getElementById('load-more');
    const filters = document.getElementById('shop-filters');
    const filtersToggle = document.querySelector('[data-filters-toggle]');

    const update = () => {
        shopState.visible = SHOP_PAGE_SIZE;
        renderShopResults();
        syncShopUrl();
    };

    if (categoriesHost) {
        categoriesHost.addEventListener('change', () => {
            shopState.categories = Array.from(categoriesHost.querySelectorAll('input:checked')).map((input) => input.value);
            update();
        });
    }

    if (brandsHost) {
        brandsHost.addEventListener('change', () => {
            shopState.brands = Array.from(brandsHost.querySelectorAll('input:checked')).map((input) => input.value);
            update();
        });
    }

    if (modelSelect) {
        modelSelect.addEventListener('change', () => {
            shopState.model = modelSelect.value;
            update();
        });
    }

    if (typeSelect) {
        typeSelect.addEventListener('change', () => {
            shopState.type = typeSelect.value;
            update();
        });
    }

    if (stockInput) {
        stockInput.addEventListener('change', () => {
            shopState.stock = stockInput.checked;
            update();
        });
    }

    if (saleInput) {
        saleInput.addEventListener('change', () => {
            shopState.sale = saleInput.checked;
            update();
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            shopState.sort = sortSelect.value;
            update();
        });
    }

    const onPriceChange = debounce(() => {
        shopState.min = minInput && minInput.value ? String(Number(toLatinDigits(minInput.value))) : '';
        shopState.max = maxInput && maxInput.value ? String(Number(toLatinDigits(maxInput.value))) : '';
        update();
    }, 300);

    if (minInput) minInput.addEventListener('input', onPriceChange);
    if (maxInput) maxInput.addEventListener('input', onPriceChange);

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            shopState.visible += SHOP_PAGE_SIZE;
            renderShopResults();
        });
    }

    document.addEventListener('click', (event) => {
        const clearButton = event.target.closest('[data-clear-all]');
        if (clearButton) {
            event.preventDefault();
            resetShopFilters();
            return;
        }

        const removeButton = event.target.closest('[data-remove-filter]');
        if (removeButton) {
            event.preventDefault();
            const key = removeButton.dataset.removeFilter;
            const value = removeButton.dataset.value;

            if (key === 'category') shopState.categories = shopState.categories.filter((item) => item !== value);
            if (key === 'brand') shopState.brands = shopState.brands.filter((item) => item !== value);
            if (key === 'model') shopState.model = '';
            if (key === 'type') shopState.type = '';
            if (key === 'min') shopState.min = '';
            if (key === 'max') shopState.max = '';
            if (key === 'stock') shopState.stock = false;
            if (key === 'sale') shopState.sale = false;
            if (key === 'q') shopState.q = '';

            renderShopControls();
            renderShopHeading();
            update();
        }
    });

    if (filtersToggle && filters) {
        filtersToggle.addEventListener('click', () => {
            const isOpen = filters.classList.toggle('is-open');
            filtersToggle.setAttribute('aria-expanded', String(isOpen));
        });
    }
}

document.addEventListener('DOMContentLoaded', initShopPage);
