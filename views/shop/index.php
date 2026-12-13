<?= component('breadcrumbs', ['items' => [
    ['label' => 'خانه', 'url' => '/'],
    ['label' => 'فروشگاه', 'url' => '/shop'],
    ['label' => $currentCategory['name'] ?? 'همه محصولات', 'url' => null],
]]) ?>

<div class="container-x">
    <div class="page-head">
        <h1><?= e($currentCategory['name'] ?? 'فروشگاه کلاستر و صفحه کیلومتر') ?></h1>
        <p><?= e($currentCategory['description'] ?? 'کلاستر دیجیتال، صفحه کیلومتر و نمایشگر LCD با گارانتی و پشتیبانی تخصصی.') ?></p>
    </div>

    <div class="shop-layout">
        <aside class="shop-sidebar" data-shop-sidebar>
            <form class="filter-card" action="/shop" method="get" data-filter-form>
                <div class="filter-head">
                    <strong>فیلتر محصولات</strong>
                    <a href="/shop" class="section-link" style="font-size:12px">حذف همه</a>
                </div>

                <div class="filter-group">
                    <label class="filter-title" for="filter-category">دسته‌بندی</label>
                    <select id="filter-category" name="category">
                        <option value="">همه دسته‌بندی‌ها</option>
                        <?php foreach ($categories as $category): ?>
                            <option value="<?= e($category['slug']) ?>" <?= ($filters['category'] ?? '') === $category['slug'] ? 'selected' : '' ?>>
                                <?= e($category['name']) ?> (<?= fa_number((int) $category['products_count']) ?>)
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <div class="filter-group">
                    <label class="filter-title" for="filter-brand">برند خودرو</label>
                    <select id="filter-brand" name="brand">
                        <option value="">همه برندها</option>
                        <?php foreach ($brands as $brand): ?>
                            <option value="<?= e($brand['slug']) ?>" <?= ($filters['brand'] ?? '') === $brand['slug'] ? 'selected' : '' ?>>
                                <?= e($brand['name']) ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <div class="filter-group">
                    <label class="filter-title" for="filter-model">مدل خودرو</label>
                    <select id="filter-model" name="model">
                        <option value="">همه مدل‌ها</option>
                        <?php foreach ($vehicleModels as $vehicle): ?>
                            <option value="<?= (int) $vehicle['id'] ?>" <?= (int) ($filters['model'] ?? 0) === (int) $vehicle['id'] ? 'selected' : '' ?>>
                                <?= e($vehicle['brand_name']) ?> — <?= e($vehicle['name']) ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <div class="filter-group">
                    <label class="filter-title" for="filter-cluster">نوع کلاستر</label>
                    <select id="filter-cluster" name="cluster_type">
                        <option value="">همه انواع</option>
                        <?php foreach ($clusterTypes as $type): ?>
                            <option value="<?= e($type) ?>" <?= ($filters['cluster_type'] ?? '') === $type ? 'selected' : '' ?>><?= e($type) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <div class="filter-group">
                    <span class="filter-title">محدوده قیمت (تومان)</span>
                    <div class="filter-price">
                        <input type="number" name="min_price" placeholder="از <?= fa_number($priceBounds['min']) ?>"
                               value="<?= e($filters['min_price'] ?? '') ?>" min="0" inputmode="numeric">
                        <input type="number" name="max_price" placeholder="تا <?= fa_number($priceBounds['max']) ?>"
                               value="<?= e($filters['max_price'] ?? '') ?>" min="0" inputmode="numeric">
                    </div>
                </div>

                <div class="filter-group">
                    <label class="filter-check">
                        <input type="checkbox" name="in_stock" value="1" <?= !empty($filters['in_stock']) ? 'checked' : '' ?>>
                        فقط کالاهای موجود
                    </label>
                    <label class="filter-check" style="margin-top:6px">
                        <input type="checkbox" name="on_sale" value="1" <?= !empty($filters['on_sale']) ? 'checked' : '' ?>>
                        فقط تخفیف‌دارها
                    </label>
                </div>

                <?php if (!empty($filters['q'])): ?>
                    <input type="hidden" name="q" value="<?= e($filters['q']) ?>">
                <?php endif; ?>
                <input type="hidden" name="sort" value="<?= e($sort) ?>">

                <div class="filter-actions">
                    <button class="btn btn-primary" type="submit">اعمال فیلتر</button>
                    <a href="/shop" class="btn btn-outline">حذف</a>
                </div>
            </form>
        </aside>

        <div>
            <div class="shop-toolbar">
                <span class="shop-count">
                    <strong data-shop-count><?= fa_number($pagination['total']) ?></strong> محصول یافت شد
                </span>
                <div class="shop-toolbar-end">
                    <button class="btn btn-outline btn-sm filter-toggle" type="button" data-filter-toggle>فیلترها</button>
                    <label class="sr-only" for="sort-select">مرتب‌سازی</label>
                    <select id="sort-select" class="sort-select" data-sort>
                        <?php foreach ($sorts as $value => $label): ?>
                            <option value="<?= e($value) ?>" <?= $sort === $value ? 'selected' : '' ?>><?= e($label) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
            </div>

            <div class="shop-results" data-shop-results>
                <?= view('shop/grid', ['pagination' => $pagination, 'filters' => $filters, 'sort' => $sort], '') ?>
            </div>
        </div>
    </div>
</div>
