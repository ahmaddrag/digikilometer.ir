<?= component('breadcrumbs', ['items' => [
    ['label' => 'خانه', 'url' => '/'],
    ['label' => 'جستجوی سازگاری خودرو', 'url' => null],
]]) ?>

<div class="container-x">
    <div class="page-head">
        <h1>جستجوی سازگاری خودرو</h1>
        <p>برند، مدل، سال تولید و تیپ خودرو را انتخاب کنید تا فقط کلاسترهای سازگار را ببینید.</p>
    </div>

    <div class="panel mb-3">
        <form action="/compatibility/results" method="get" data-vehicle-form>
            <div class="form-grid form-grid--3">
                <div class="field-row">
                    <label class="label" for="compat-brand">برند خودرو</label>
                    <select id="compat-brand" name="brand" data-vehicle-brand>
                        <option value="">انتخاب برند</option>
                        <?php foreach ($brands as $brand): ?>
                            <option value="<?= (int) $brand['id'] ?>"><?= e($brand['name']) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field-row">
                    <label class="label" for="compat-model">مدل خودرو</label>
                    <select id="compat-model" name="model" data-vehicle-model required>
                        <option value="">انتخاب مدل</option>
                    </select>
                </div>
                <div class="field-row">
                    <label class="label" for="compat-year">سال تولید</label>
                    <select id="compat-year" name="year" data-vehicle-year>
                        <option value="">همه سال‌ها</option>
                    </select>
                </div>
                <div class="field-row">
                    <label class="label" for="compat-trim">تیپ خودرو</label>
                    <select id="compat-trim" name="trim" data-vehicle-trim>
                        <option value="">همه تیپ‌ها</option>
                    </select>
                </div>
                <div class="field-row" style="align-self:end">
                    <button class="btn btn-primary" type="submit">نمایش محصولات سازگار</button>
                </div>
            </div>
        </form>
    </div>

    <div class="section-head">
        <div><h2>برندهای پشتیبانی‌شده</h2><p>محصولات ما با خودروهای زیر سازگار هستند</p></div>
    </div>
    <div class="brand-strip mb-3">
        <?php foreach ($brands as $brand): ?>
            <span class="brand-chip"><?= e($brand['name']) ?> <small class="muted">(<?= fa_number((int) $brand['models_count']) ?> مدل)</small></span>
        <?php endforeach; ?>
    </div>

    <div class="benefits" style="margin-top:0">
        <div class="benefit">
            <span class="benefit-icon"><svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7"/></svg></span>
            <div><strong>سازگاری تضمینی</strong><small>در صورت ناسازگاری، بازگشت کالا</small></div>
        </div>
        <div class="benefit">
            <span class="benefit-icon"><svg viewBox="0 0 24 24"><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6"/></svg></span>
            <div><strong>مشاوره پیش از خرید</strong><small>تماس با کارشناس فنی</small></div>
        </div>
        <div class="benefit">
            <span class="benefit-icon"><svg viewBox="0 0 24 24"><path d="M3 7h13v10H3zM16 10h3l2 3v4h-5"/></svg></span>
            <div><strong>نصب تخصصی</strong><small>در تهران و کرج</small></div>
        </div>
        <div class="benefit">
            <span class="benefit-icon"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z"/></svg></span>
            <div><strong>گارانتی رسمی</strong><small>تا ۱۸ ماه</small></div>
        </div>
    </div>
</div>
