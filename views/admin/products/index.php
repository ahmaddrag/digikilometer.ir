<div class="admin-card">
    <div class="admin-card-head">
        <h2>محصولات (<?= fa_number(count($products)) ?>)</h2>
        <div class="admin-toolbar">
            <form action="/admin/products" method="get">
                <input type="search" name="q" placeholder="نام یا کد کالا…" value="<?= e($query) ?>">
                <select name="category">
                    <option value="">همه دسته‌ها</option>
                    <?php foreach ($categories as $category): ?>
                        <option value="<?= (int) $category['id'] ?>" <?= (int) $categoryId === (int) $category['id'] ? 'selected' : '' ?>>
                            <?= e($category['name']) ?>
                        </option>
                    <?php endforeach; ?>
                </select>
                <button class="btn btn-outline" type="submit">جستجو</button>
            </form>
            <a href="/admin/products/create" class="btn btn-primary">+ محصول جدید</a>
        </div>
    </div>

    <?php if ($products === []): ?>
        <p class="muted" style="font-size:13px">محصولی با این مشخصات پیدا نشد.</p>
    <?php else: ?>
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                <tr><th>محصول</th><th>دسته‌بندی</th><th>قیمت</th><th>موجودی</th><th>وضعیت</th><th>عملیات</th></tr>
                </thead>
                <tbody>
                <?php foreach ($products as $product): ?>
                    <tr>
                        <td>
                            <div class="table-title">
                                <img class="table-thumb" src="<?= e(product_image($product)) ?>" alt="" loading="lazy">
                                <div>
                                    <strong><?= e($product['name']) ?></strong>
                                    <small dir="ltr"><?= e($product['sku']) ?></small>
                                </div>
                            </div>
                        </td>
                        <td><?= e($product['category_name']) ?></td>
                        <td class="num">
                            <?= toman(product_price($product)) ?>
                            <?php if (discount_percent($product)): ?>
                                <small class="muted" style="display:block"><?= fa_number(discount_percent($product)) ?>٪ تخفیف</small>
                            <?php endif; ?>
                        </td>
                        <td class="num"><?= fa_number((int) $product['stock']) ?></td>
                        <td>
                            <?php if ((int) $product['is_active']): ?>
                                <span class="badge badge--success">فعال</span>
                            <?php else: ?>
                                <span class="badge badge--danger">غیرفعال</span>
                            <?php endif; ?>
                        </td>
                        <td>
                            <div class="table-actions">
                                <a class="btn btn-outline btn-sm" href="/product/<?= e($product['slug']) ?>" target="_blank" rel="noopener">نمایش</a>
                                <a class="btn btn-dark btn-sm" href="/admin/products/<?= (int) $product['id'] ?>/edit">ویرایش</a>
                                <form action="/admin/products/<?= (int) $product['id'] ?>/delete" method="post"
                                      onsubmit="return confirm('این محصول حذف شود؟')">
                                    <?= csrf_field() ?>
                                    <button class="btn btn-ghost btn-sm" type="submit">حذف</button>
                                </form>
                            </div>
                        </td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</div>
