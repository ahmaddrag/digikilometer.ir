/* ==========================================================================
   جستجوی سازگاری خودرو — انتخاب‌های زنجیره‌ای برند → مدل → سال → تیپ
   ========================================================================== */

function initCompatibilityPage() {
    const brandSelect = document.getElementById('compat-brand');
    if (!brandSelect) return;

    const modelSelect = document.getElementById('compat-model');
    const yearSelect = document.getElementById('compat-year');
    const trimSelect = document.getElementById('compat-trim');
    const resultsHost = document.getElementById('compat-results');
    const form = document.getElementById('compat-form');
    const resetButton = document.getElementById('compat-reset');

    const selectedVehicle = () => VEHICLES.find((vehicle) => vehicle.brand === brandSelect.value) || null;
    const selectedModel = () => {
        const vehicle = selectedVehicle();
        return vehicle ? vehicle.models.find((model) => model.name === modelSelect.value) || null : null;
    };

    function fillBrands(preselect = '') {
        brandSelect.innerHTML =
            '<option value="">انتخاب برند خودرو</option>' +
            VEHICLES.map((vehicle) => `<option value="${vehicle.brand}">${vehicle.brand}</option>`).join('');
        brandSelect.value = preselect;
    }

    function fillModels(preselect = '') {
        const vehicle = selectedVehicle();
        if (!vehicle) {
            modelSelect.innerHTML = '<option value="">ابتدا برند را انتخاب کنید</option>';
            modelSelect.disabled = true;
            return;
        }
        modelSelect.disabled = false;
        modelSelect.innerHTML =
            '<option value="">همه مدل‌ها</option>' +
            vehicle.models.map((model) => `<option value="${model.name}">${model.name}</option>`).join('');
        modelSelect.value = preselect;
    }

    function fillYears(preselect = '') {
        const model = selectedModel();
        if (!model) {
            yearSelect.innerHTML = '<option value="">ابتدا مدل را انتخاب کنید</option>';
            yearSelect.disabled = true;
            return;
        }
        yearSelect.disabled = false;
        yearSelect.innerHTML =
            '<option value="">همه سال‌ها</option>' +
            [...model.years].sort((a, b) => b - a).map((year) => `<option value="${year}">${faDigits(year)}</option>`).join('');
        yearSelect.value = preselect;
    }

    function fillTrims(preselect = '') {
        const model = selectedModel();
        if (!model) {
            trimSelect.innerHTML = '<option value="">ابتدا مدل را انتخاب کنید</option>';
            trimSelect.disabled = true;
            return;
        }
        trimSelect.disabled = false;
        trimSelect.innerHTML =
            '<option value="">همه تیپ‌ها</option>' +
            model.trims.map((trim) => `<option value="${trim}">${trim}</option>`).join('');
        trimSelect.value = preselect;
    }

    function renderResults(list, summary) {
        if (!resultsHost) return;
        if (!list.length) {
            resultsHost.innerHTML = `
              <div class="shop-head-row">
                <h2 class="section-title" style="font-size:18px">نتیجه جستجو</h2>
              </div>
              ${emptyState({
                  title: 'محصولی برای این خودرو پیدا نشد',
                  text: 'برای این مدل و سال ساخت محصولی ثبت نشده است. با کارشناسان ما تماس بگیرید تا گزینه سفارشی بررسی شود.',
                  actionLabel: 'تماس با کارشناس',
                  actionHref: 'contact.html',
                  iconName: 'gauge',
              })}`;
            return;
        }

        resultsHost.innerHTML = `
          <div class="shop-head-row">
            <h2 class="section-title" style="font-size:18px">${faDigits(list.length)} محصول سازگار</h2>
            <span class="text-muted" style="font-size:12.5px">${summary}</span>
          </div>
          <div class="product-grid">${list.map(productCard).join('')}</div>`;
        if (typeof Wishlist !== 'undefined') Wishlist.syncButtons();
    }

    function runSearch() {
        const brand = brandSelect.value;
        if (!brand) {
            showToast('ابتدا برند خودرو را انتخاب کنید', 'warn');
            brandSelect.focus();
            return;
        }

        const model = modelSelect.value;
        const year = yearSelect.value;
        const trim = trimSelect.value;
        const list = PRODUCTS.filter((product) => productMatchesVehicle(product, { brand, model, year, trim }));

        const summaryParts = [brand, model || 'همه مدل‌ها', year ? `سال ${faDigits(year)}` : 'همه سال‌ها', trim || 'همه تیپ‌ها'];
        renderResults(list, summaryParts.join(' • '));

        const params = {};
        params.brand = brand;
        if (model) params.model = model;
        if (year) params.year = year;
        if (trim) params.trim = trim;
        const query = new URLSearchParams(params).toString();
        try {
            window.history.replaceState(null, '', `compatibility.html?${query}`);
        } catch (error) {
            /* در حالت file:// تغییر آدرس ممکن است مجاز نباشد */
        }

        if (resultsHost) resultsHost.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    brandSelect.addEventListener('change', () => {
        fillModels();
        fillYears();
        fillTrims();
    });

    modelSelect.addEventListener('change', () => {
        fillYears();
        fillTrims();
    });

    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            runSearch();
        });
    }

    if (resetButton) {
        resetButton.addEventListener('click', () => {
            fillBrands();
            fillModels();
            fillYears();
            fillTrims();
            if (resultsHost) resultsHost.innerHTML = '';
            try {
                window.history.replaceState(null, '', 'compatibility.html');
            } catch (error) {
                /* نادیده گرفته می‌شود */
            }
            brandSelect.focus();
        });
    }

    renderBreadcrumb([{ label: 'خانه', href: 'index.html' }, { label: 'تطبیق با خودرو' }]);

    fillBrands(getParam('brand'));
    fillModels(getParam('model'));
    fillYears(getParam('year'));
    fillTrims(getParam('trim'));

    if (brandSelect.value) runSearch();
}

document.addEventListener('DOMContentLoaded', initCompatibilityPage);
