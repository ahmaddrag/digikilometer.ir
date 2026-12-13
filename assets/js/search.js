/* ==========================================================================
   جستجوی زنده هدر — محصولات، دسته‌بندی‌ها و خودروها
   ========================================================================== */

function searchIndex() {
    return PRODUCTS.map((product) => {
        const category = CATEGORIES.find((c) => c.slug === product.category);
        const vehicles = COMPATIBILITY.filter((c) => c.product === product.slug).map((c) => `${c.brand} ${c.model}`);
        return {
            product,
            haystack: normalizeFa([product.name, product.short, category ? category.name : '', ...vehicles].join(' ')),
        };
    });
}

function initSearch() {
    const form = document.querySelector('[data-search-form]');
    const input = document.querySelector('[data-search-input]');
    const results = document.querySelector('[data-search-results]');
    if (!form || !input || !results) return;

    const index = searchIndex();

    function close() {
        results.hidden = true;
        results.innerHTML = '';
        input.setAttribute('aria-expanded', 'false');
    }

    function productItem(product) {
        const category = CATEGORIES.find((c) => c.slug === product.category);
        return `<a class="search-item" href="product.html?id=${product.slug}">
            <img src="${product.image}" alt="" loading="lazy" width="38" height="38">
            <span>
              <span class="si-title">${product.name}</span>
              <span class="si-meta">${category ? category.name : ''} — ${toman(product.price)}</span>
            </span>
          </a>`;
    }

    function render() {
        const query = normalizeFa(input.value);
        if (query.length < 2) {
            close();
            return;
        }

        const products = index.filter((entry) => entry.haystack.includes(query)).slice(0, 5).map((entry) => entry.product);
        const categories = CATEGORIES.filter((cat) => normalizeFa(`${cat.name} ${cat.tagline}`).includes(query)).slice(0, 3);

        const vehicles = [];
        VEHICLES.forEach((vehicle) => {
            vehicle.models.forEach((model) => {
                if (normalizeFa(`${vehicle.brand} ${model.name}`).includes(query) && vehicles.length < 4) {
                    vehicles.push({ brand: vehicle.brand, model: model.name });
                }
            });
        });

        const parts = [];

        if (products.length) {
            parts.push('<div class="search-group">محصولات</div>');
            parts.push(products.map(productItem).join(''));
        }

        if (categories.length) {
            parts.push('<div class="search-group">دسته‌بندی‌ها</div>');
            parts.push(
                categories
                    .map(
                        (cat) => `<a class="search-item" href="category.html?slug=${cat.slug}">
                          ${icon('filter')}
                          <span>
                            <span class="si-title">${cat.name}</span>
                            <span class="si-meta">${cat.tagline}</span>
                          </span>
                        </a>`
                    )
                    .join('')
            );
        }

        if (vehicles.length) {
            parts.push('<div class="search-group">خودروها</div>');
            parts.push(
                vehicles
                    .map(
                        (vehicle) => `<a class="search-item" href="${buildUrl('compatibility.html', {
                            brand: vehicle.brand,
                            model: vehicle.model,
                        })}">
                          ${icon('gauge')}
                          <span>
                            <span class="si-title">${vehicle.brand} ${vehicle.model}</span>
                            <span class="si-meta">مشاهده کلاسترهای سازگار</span>
                          </span>
                        </a>`
                    )
                    .join('')
            );
        }

        if (!parts.length) {
            parts.push('<div class="search-empty">نتیجه‌ای برای این جستجو پیدا نشد.</div>');
        } else {
            parts.push(`<a class="search-all" href="${buildUrl('shop.html', { q: input.value.trim() })}">
                ${icon('search')} مشاهده همه نتایج برای «${escapeHtml(input.value.trim())}»
              </a>`);
        }

        results.innerHTML = parts.join('');
        results.hidden = false;
        input.setAttribute('aria-expanded', 'true');
    }

    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', 'header-search-results');
    results.id = 'header-search-results';
    results.setAttribute('role', 'listbox');

    input.addEventListener('input', debounce(render, 140));
    input.addEventListener('focus', () => {
        if (normalizeFa(input.value).length >= 2) render();
    });

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            close();
            input.blur();
        }
    });

    form.addEventListener('submit', (event) => {
        if (!input.value.trim()) {
            event.preventDefault();
            input.focus();
        }
    });

    document.addEventListener('click', (event) => {
        if (!form.contains(event.target) && !results.contains(event.target)) close();
    });
}
