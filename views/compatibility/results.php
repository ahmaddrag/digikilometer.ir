<?= component('breadcrumbs', ['items' => [
    ['label' => 'خانه', 'url' => '/'],
    ['label' => 'جستجوی سازگاری', 'url' => '/compatibility'],
    ['label' => ($vehicle['brand_name'] ?? '') . ' ' . ($vehicle['name'] ?? ''), 'url' => null],
]]) ?>

<div class="container-x">
    <div class="page-head">
        <h1>محصولات سازگار با <?= e(($vehicle['brand_name'] ?? '') . ' ' . ($vehicle['name'] ?? '')) ?></h1>
        <p>
            <?php if ($year): ?>سال تولید: <?= fa_number($year) ?><?php endif; ?>
            <?php if ($trim): ?> — تیپ: <?= e($trim) ?><?php endif; ?>
            — <?= fa_number(count($products)) ?> محصول سازگار یافت شد.
        </p>
    </div>

    <div class="panel mb-3">
        <form action="/compatibility/results" method="get" data-vehicle-form>
            <div class="form-grid form-grid--3">
                <div class="field-row">
                    <label class="label" for="result-brand">برند خودرو</label>
                    <select id="result-brand" name="brand" data-vehicle-brand>
                        <option value="">انتخاب برند</option>
                        <?php foreach ($brands as $brand): ?>
                            <option value="<?= (int) $brand['id'] ?>" <?= (int) ($vehicle['vehicle_brand_id'] ?? 0) === (int) $brand['id'] ? 'selected' : '' ?>>
                                <?= e($brand['name']) ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field-row">
                    <label class="label" for="result-model">مدل خودرو</label>
                    <select id="result-model" name="model" data-vehicle-model required>
                        <option value="">انتخاب مدل</option>
                        <?php foreach ($models as $item): ?>
                            <option value="<?= (int) $item['id'] ?>" <?= (int) $selectedModel === (int) $item['id'] ? 'selected' : '' ?>>
                                <?= e($item['name']) ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field-row">
                    <label class="label" for="result-year">سال تولید</label>
                    <select id="result-year" name="year" data-vehicle-year>
                        <option value="">همه سال‌ها</option>
                        <?php foreach ($years as $item): ?>
                            <option value="<?= (int) $item ?>" <?= (int) $year === (int) $item ? 'selected' : '' ?>><?= fa_number((int) $item) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field-row">
                    <label class="label" for="result-trim">تیپ خودرو</label>
                    <select id="result-trim" name="trim" data-vehicle-trim>
                        <option value="">همه تیپ‌ها</option>
                        <?php foreach ($trims as $item): ?>
                            <option value="<?= e($item) ?>" <?= $trim === $item ? 'selected' : '' ?>><?= e($item) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field-row" style="align-self:end">
                    <button class="btn btn-primary" type="submit">به‌روزرسانی نتایج</button>
                </div>
            </div>
        </form>
    </div>

    <?php if ($products === []): ?>
        <?= component('empty-state', [
            'title' => 'محصول سازگاری برای این خودرو ثبت نشده است',
            'text' => 'برای این مدل و سال، محصولی در فروشگاه ثبت نشده. با پشتیبانی تماس بگیرید تا بررسی کنیم.',
            'actionUrl' => '/page/contact',
            'actionLabel' => 'تماس با پشتیبانی',
        ]) ?>
    <?php else: ?>
        <div class="product-grid">
            <?php foreach ($products as $product): ?>
                <?= component('product-card', ['product' => $product]) ?>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>
