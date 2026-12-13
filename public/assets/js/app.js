/* دیجی کیلومتر — جاوااسکریپت ساده بدون فریم‌ورک */
(function () {
    'use strict';

    const $ = (selector, scope) => (scope || document).querySelector(selector);
    const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
    const toFa = (value) => String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

    /* ------------------------------------------------------------ پیام‌ها */
    function showToast(message, type) {
        const container = $('[data-toasts]');
        if (!container || !message) return;
        const toast = document.createElement('div');
        toast.className = 'toast toast--' + (type || 'success');
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('is-hiding');
            setTimeout(() => toast.remove(), 350);
        }, 4200);
    }

    $$('[data-toast]').forEach((toast) => {
        setTimeout(() => {
            toast.classList.add('is-hiding');
            setTimeout(() => toast.remove(), 350);
        }, 4500);
    });

    /* -------------------------------------------------------- منوی موبایل */
    const menuToggle = $('[data-menu-toggle]');
    const mobileNav = $('[data-mobile-nav]');
    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            const open = mobileNav.classList.toggle('is-open');
            menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    const adminMenuToggle = $('[data-admin-menu]');
    const adminSidebar = $('[data-admin-sidebar]');
    if (adminMenuToggle && adminSidebar) {
        adminMenuToggle.addEventListener('click', () => adminSidebar.classList.toggle('is-open'));
    }

    /* ------------------------------------------------------------- اسلایدر */
    $$('[data-slider]').forEach((slider) => {
        const slides = $$('[data-slide]', slider);
        if (slides.length < 2) return;
        const dotsWrap = $('[data-slider-dots]', slider);
        let index = slides.findIndex((slide) => slide.classList.contains('is-active'));
        if (index < 0) index = 0;
        let timer = null;

        const dots = slides.map((_, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'hero-dot' + (i === index ? ' is-active' : '');
            dot.setAttribute('aria-label', 'اسلاید ' + toFa(i + 1));
            dot.addEventListener('click', () => go(i, true));
            if (dotsWrap) dotsWrap.appendChild(dot);
            return dot;
        });

        function go(next, manual) {
            index = (next + slides.length) % slides.length;
            slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
            dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
            if (manual) restart();
        }

        function restart() {
            clearInterval(timer);
            timer = setInterval(() => go(index + 1), 6500);
        }

        const prev = $('[data-slider-prev]', slider);
        const next = $('[data-slider-next]', slider);
        if (prev) prev.addEventListener('click', () => go(index - 1, true));
        if (next) next.addEventListener('click', () => go(index + 1, true));
        slider.addEventListener('mouseenter', () => clearInterval(timer));
        slider.addEventListener('mouseleave', restart);
        restart();
    });

    /* ------------------------------------------------------ پیشنهاد جستجو */
    const searchForm = $('[data-search]');
    if (searchForm) {
        const input = $('[data-search-input]', searchForm);
        const box = $('[data-suggest]', searchForm);
        let controller = null;

        const close = () => {
            if (box) {
                box.hidden = true;
                box.innerHTML = '';
            }
        };

        const render = (data) => {
            if (!box) return;
            const parts = [];
            if (data.products && data.products.length) {
                parts.push('<div class="suggest-group"><span class="suggest-title">محصولات</span>' +
                    data.products.map((product) =>
                        '<a class="suggest-item" href="' + product.url + '">' +
                        '<img src="' + product.image + '" alt="" loading="lazy">' +
                        '<strong>' + product.name + '</strong>' +
                        '<span class="suggest-price">' + product.price + '</span></a>'
                    ).join('') + '</div>');
            }
            if (data.categories && data.categories.length) {
                parts.push('<div class="suggest-group"><span class="suggest-title">دسته‌بندی‌ها</span>' +
                    data.categories.map((category) =>
                        '<a class="suggest-item" href="' + category.url + '"><strong>' + category.name + '</strong></a>'
                    ).join('') + '</div>');
            }
            if (data.vehicles && data.vehicles.length) {
                parts.push('<div class="suggest-group"><span class="suggest-title">خودروها</span>' +
                    data.vehicles.map((vehicle) =>
                        '<a class="suggest-item" href="' + vehicle.url + '"><strong>' + vehicle.name + '</strong></a>'
                    ).join('') + '</div>');
            }
            if (!parts.length) {
                parts.push('<div class="suggest-empty">نتیجه‌ای پیدا نشد. عبارت دیگری را امتحان کنید.</div>');
            }
            box.innerHTML = parts.join('');
            box.hidden = false;
        };

        if (input) {
            input.addEventListener('input', () => {
                const query = input.value.trim();
                clearTimeout(input._timer);
                if (query.length < 2) {
                    close();
                    return;
                }
                input._timer = setTimeout(() => {
                    if (controller) controller.abort();
                    controller = new AbortController();
                    fetch('/search/suggest?q=' + encodeURIComponent(query), { signal: controller.signal })
                        .then((response) => response.json())
                        .then(render)
                        .catch(() => {});
                }, 250);
            });
            document.addEventListener('click', (event) => {
                if (!searchForm.contains(event.target)) close();
            });
            input.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') close();
            });
        }
    }

    /* ------------------------------------------------------- افزودن به سبد */
    const updateCartBadge = (count) => {
        $$('[data-cart-count]').forEach((badge) => {
            badge.textContent = toFa(count);
        });
    };

    document.addEventListener('submit', (event) => {
        const form = event.target.closest('[data-add-to-cart]');
        if (!form) return;
        event.preventDefault();
        const button = form.querySelector('button[type="submit"]');
        if (button) button.disabled = true;

        fetch(form.action, {
            method: 'POST',
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
        })
            .then((response) => response.json())
            .then((data) => {
                showToast(data.message, data.ok ? 'success' : 'error');
                if (data.ok) updateCartBadge(data.count);
            })
            .catch(() => showToast('ارتباط با سرور برقرار نشد.', 'error'))
            .finally(() => {
                if (button) button.disabled = false;
            });
    });

    /* ------------------------------------------------------- سبد خرید AJAX */
    document.addEventListener('submit', (event) => {
        const form = event.target.closest('[data-cart-form]');
        if (!form) return;
        event.preventDefault();

        fetch(form.action, {
            method: 'POST',
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
            body: new FormData(form),
        })
            .then((response) => response.json())
            .then((data) => {
                showToast(data.message, data.ok ? 'success' : 'error');
                updateCartBadge(data.count);
                if (form.dataset.removeRow) {
                    const row = form.closest('[data-cart-row]');
                    if (row) row.remove();
                }
                const subtotal = $('[data-cart-subtotal]');
                if (subtotal && data.subtotal_formatted) subtotal.textContent = data.subtotal_formatted;
                const total = $('[data-cart-total]');
                if (total && data.subtotal_formatted) total.textContent = data.subtotal_formatted;
                const empty = $('[data-cart-empty]');
                if (empty && data.count === 0) window.location.reload();
            })
            .catch(() => showToast('ارتباط با سرور برقرار نشد.', 'error'));
    });

    /* ---------------------------------------------------------- علاقه‌مندی */
    document.addEventListener('click', (event) => {
        const button = event.target.closest('[data-wishlist]');
        if (!button) return;
        event.preventDefault();

        const body = new FormData();
        body.append('product_id', button.dataset.wishlist);
        body.append('_token', document.querySelector('meta[name="csrf-token"]')?.content || $('input[name="_token"]')?.value || '');

        fetch('/wishlist/toggle', {
            method: 'POST',
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
            body,
        })
            .then((response) => response.json())
            .then((data) => {
                showToast(data.message, data.ok ? 'success' : 'error');
                button.classList.toggle('is-active', !!data.wished);
                button.setAttribute('aria-pressed', data.wished ? 'true' : 'false');
            })
            .catch(() => showToast('ابتدا وارد حساب کاربری شوید.', 'error'));
    });

    /* --------------------------------------------------------- تب‌های محصول */
    $$('[data-tabs]').forEach((tabs) => {
        const buttons = $$('[data-tab-button]', tabs);
        const panels = $$('[data-tab-panel]', tabs);
        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                buttons.forEach((b) => b.classList.toggle('is-active', b === button));
                panels.forEach((panel) => panel.classList.toggle('is-active', panel.dataset.tabPanel === button.dataset.tabButton));
            });
        });
        if (window.location.hash) {
            const target = buttons.find((button) => '#' + button.dataset.tabButton === window.location.hash);
            if (target) target.click();
        }
    });

    /* ------------------------------------------------------ گالری تصاویر */
    $$('[data-gallery]').forEach((gallery) => {
        const main = $('[data-gallery-main]', gallery);
        $$('[data-gallery-thumb]', gallery).forEach((thumb) => {
            thumb.addEventListener('click', () => {
                if (main) main.src = thumb.dataset.galleryThumb;
                $$('[data-gallery-thumb]', gallery).forEach((item) => item.classList.toggle('is-active', item === thumb));
            });
        });
    });

    /* ------------------------------------------------------ انتخاب تعداد */
    $$('[data-qty]').forEach((wrapper) => {
        const input = $('input', wrapper);
        $$('[data-qty-step]', wrapper).forEach((button) => {
            button.addEventListener('click', () => {
                const step = parseInt(button.dataset.qtyStep, 10) || 0;
                const max = parseInt(input.max || '99', 10);
                const next = Math.min(max, Math.max(1, (parseInt(input.value, 10) || 1) + step));
                input.value = next;
                input.dispatchEvent(new Event('change', { bubbles: true }));
            });
        });
    });

    /* --------------------------------------------------- فیلترهای فروشگاه */
    const filterForm = $('[data-filter-form]');
    const results = $('[data-shop-results]');
    const countLabel = $('[data-shop-count]');

    function applyFilters(url) {
        if (!results) return;
        results.classList.add('is-loading');
        fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then((response) => response.json())
            .then((data) => {
                results.innerHTML = data.html;
                if (countLabel) countLabel.textContent = toFa(data.total);
                const pageInput = $('[data-page-input]');
                if (pageInput) pageInput.value = data.page;
                history.replaceState({}, '', url.replace('/shop/filter', '/shop'));
            })
            .catch(() => showToast('بارگذاری محصولات ممکن نشد.', 'error'))
            .finally(() => results.classList.remove('is-loading'));
    }

    if (filterForm && results) {
        filterForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const sort = $('[data-sort]');
            const hiddenSort = filterForm.querySelector('input[name="sort"]');
            if (sort && hiddenSort) hiddenSort.value = sort.value;
            const params = new URLSearchParams(new FormData(filterForm));
            if (sort) params.set('sort', sort.value);
            Array.from(params.entries()).forEach(([key, value]) => {
                if (!value) params.delete(key);
            });
            applyFilters('/shop/filter?' + params.toString());
        });

        filterForm.addEventListener('change', () => {
            filterForm.requestSubmit ? filterForm.requestSubmit() : filterForm.dispatchEvent(new Event('submit'));
        });
    }

    const sortSelect = $('[data-sort]');
    if (sortSelect && filterForm && results) {
        sortSelect.addEventListener('change', () => {
            filterForm.requestSubmit ? filterForm.requestSubmit() : filterForm.dispatchEvent(new Event('submit'));
        });
    }

    if (results) {
        results.addEventListener('click', (event) => {
            const link = event.target.closest('a.pagination-link');
            if (!link) return;
            event.preventDefault();
            const params = new URLSearchParams(link.href.split('?')[1] || '');
            if (filterForm) {
                new URLSearchParams(new FormData(filterForm)).forEach((value, key) => {
                    if (value) params.set(key, value);
                });
                const sort = $('[data-sort]');
                if (sort) params.set('sort', sort.value);
            }
            applyFilters('/shop/filter?' + params.toString());
        });
    }

    const filterToggle = $('[data-filter-toggle]');
    if (filterToggle) {
        filterToggle.addEventListener('click', () => {
            const sidebar = $('[data-shop-sidebar]');
            if (sidebar) sidebar.classList.toggle('is-open');
        });
    }

    /* --------------------------------------------- جستجوی سازگاری خودرو */
    async function fetchJson(url) {
        const response = await fetch(url, { headers: { 'X-Requested-With': 'XMLHttpRequest' } });
        return response.json();
    }

    function fillSelect(select, items, placeholder) {
        const previous = select.value;
        select.innerHTML = '<option value="">' + placeholder + '</option>';
        items.forEach((item) => {
            const value = typeof item === 'object' ? item.id : item;
            const label = typeof item === 'object' ? item.name : toFa(item);
            const option = document.createElement('option');
            option.value = value;
            option.textContent = label;
            select.appendChild(option);
        });
        if (previous && Array.from(select.options).some((option) => option.value === previous)) {
            select.value = previous;
        }
    }

    $$('[data-vehicle-form]').forEach((form) => {
        const brand = $('[data-vehicle-brand]', form);
        const model = $('[data-vehicle-model]', form);
        const year = $('[data-vehicle-year]', form);
        const trim = $('[data-vehicle-trim]', form);

        if (brand && model) {
            brand.addEventListener('change', async () => {
                if (!brand.value) {
                    fillSelect(model, [], 'انتخاب مدل خودرو');
                    if (year) fillSelect(year, [], 'سال تولید');
                    return;
                }
                const data = await fetchJson('/vehicles/models?brand_id=' + encodeURIComponent(brand.value));
                fillSelect(model, data.data || [], 'انتخاب مدل خودرو');
                if (year) fillSelect(year, [], 'سال تولید');
                if (trim) fillSelect(trim, [], 'تیپ خودرو');
            });
        }

        if (model) {
            model.addEventListener('change', async () => {
                if (!model.value) return;
                if (year) {
                    const years = await fetchJson('/vehicles/years?model_id=' + encodeURIComponent(model.value));
                    fillSelect(year, years.data || [], 'سال تولید');
                }
                if (trim) {
                    const trims = await fetchJson('/vehicles/trims?model_id=' + encodeURIComponent(model.value));
                    fillSelect(trim, trims.data || [], 'تیپ خودرو');
                }
            });
        }

        if (year && trim && model) {
            year.addEventListener('change', async () => {
                const trims = await fetchJson('/vehicles/trims?model_id=' + encodeURIComponent(model.value) + '&year=' + encodeURIComponent(year.value));
                fillSelect(trim, trims.data || [], 'تیپ خودرو');
            });
        }
    });

    /* ------------------------------------------------ نشانی‌های ذخیره‌شده */
    $$('[data-use-address]').forEach((button) => {
        button.addEventListener('click', () => {
            let address = {};
            try {
                address = JSON.parse(button.dataset.useAddress || '{}');
            } catch (error) {
                return;
            }
            Object.keys(address).forEach((key) => {
                const field = document.querySelector('[name="' + key + '"]');
                if (field) field.value = address[key];
            });
            showToast('نشانی انتخاب شد.', 'success');
        });
    });

    /* ----------------------------------------------------------- خبرنامه */
    const newsletter = $('[data-newsletter]');
    if (newsletter) {
        newsletter.addEventListener('submit', (event) => {
            event.preventDefault();
            fetch(newsletter.action, {
                method: 'POST',
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                body: new FormData(newsletter),
            })
                .then((response) => response.json())
                .then((data) => {
                    showToast(data.message, data.ok ? 'success' : 'error');
                    if (data.ok) newsletter.reset();
                })
                .catch(() => showToast('ثبت ایمیل ممکن نشد.', 'error'));
        });
    }

    /* ------------------------------------------------- نمودار فروش مدیر */
    const chartCanvas = $('#salesChart');
    if (chartCanvas && typeof window.Chart !== 'undefined') {
        fetch('/admin/stats/sales', { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
            .then((response) => response.json())
            .then((data) => {
                new window.Chart(chartCanvas, {
                    type: 'line',
                    data: {
                        labels: data.labels,
                        datasets: [{
                            label: 'فروش (تومان)',
                            data: data.values,
                            borderColor: '#E51B2B',
                            backgroundColor: 'rgba(229,27,43,.12)',
                            fill: true,
                            tension: 0.35,
                            pointRadius: 3,
                        }],
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                callbacks: {
                                    label: (context) => toFa(Number(context.parsed.y).toLocaleString('en-US')) + ' تومان',
                                },
                            },
                        },
                        scales: {
                            x: { grid: { display: false }, ticks: { font: { family: 'Vazirmatn' } } },
                            y: { beginAtZero: true, grid: { color: '#f0f0f2' }, ticks: { font: { family: 'Vazirmatn' } } },
                        },
                    },
                });
            })
            .catch(() => {});
    }
})();
