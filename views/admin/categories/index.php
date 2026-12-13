<div class="admin-grid admin-grid--2">
    <div class="admin-card">
        <div class="admin-card-head"><h2>دسته‌بندی‌ها (<?= fa_number(count($categories)) ?>)</h2></div>
        <div class="table-wrap">
            <table class="data-table">
                <thead><tr><th>نام</th><th>نشانی</th><th>محصولات</th><th>وضعیت</th><th>عملیات</th></tr></thead>
                <tbody>
                <?php foreach ($categories as $category): ?>
                    <tr>
                        <td><strong><?= e($category['name']) ?></strong></td>
                        <td dir="ltr"><?= e($category['slug']) ?></td>
                        <td class="num"><?= fa_number((int) $category['products_count']) ?></td>
                        <td><?= (int) $category['is_active'] ? '<span class="badge badge--success">فعال</span>' : '<span class="badge badge--danger">غیرفعال</span>' ?></td>
                        <td>
                            <div class="table-actions">
                                <a class="btn btn-outline btn-sm" href="/category/<?= e($category['slug']) ?>" target="_blank" rel="noopener">نمایش</a>
                                <form action="/admin/categories/<?= (int) $category['id'] ?>/delete" method="post"
                                      onsubmit="return confirm('این دسته‌بندی حذف شود؟')">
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

        <h3 class="mt-3" style="font-size:14px">ویرایش دسته‌بندی</h3>
        <?php foreach ($categories as $category): ?>
            <details class="order-card">
                <summary style="cursor:pointer;font-size:13px"><?= e($category['name']) ?></summary>
                <form action="/admin/categories/<?= (int) $category['id'] ?>" method="post" enctype="multipart/form-data" class="mt-2">
                    <?= csrf_field() ?>
                    <div class="form-grid">
                        <div class="field-row">
                            <label class="label">نام</label>
                            <input name="name" value="<?= e($category['name']) ?>" required>
                        </div>
                        <div class="field-row">
                            <label class="label">نشانی یکتا</label>
                            <input name="slug" value="<?= e($category['slug']) ?>" dir="ltr" required>
                        </div>
                        <div class="field-row">
                            <label class="label">ترتیب</label>
                            <input name="sort_order" value="<?= (int) $category['sort_order'] ?>" inputmode="numeric">
                        </div>
                        <div class="field-row">
                            <label class="label">تصویر جدید</label>
                            <input type="file" name="image" accept="image/*">
                        </div>
                        <div class="field-row full">
                            <label class="label">توضیحات</label>
                            <textarea name="description" style="min-height:70px"><?= e($category['description']) ?></textarea>
                        </div>
                    </div>
                    <label class="checkbox mt-2 mb-2">
                        <input type="checkbox" name="is_active" value="1" <?= (int) $category['is_active'] ? 'checked' : '' ?>> فعال
                    </label>
                    <button class="btn btn-primary btn-sm" type="submit">ذخیره</button>
                </form>
            </details>
        <?php endforeach; ?>
    </div>

    <div class="admin-card">
        <div class="admin-card-head"><h2>افزودن دسته‌بندی</h2></div>
        <form action="/admin/categories" method="post" enctype="multipart/form-data">
            <?= csrf_field() ?>
            <div class="field-row mb-2">
                <label class="label" for="cat-name">نام دسته</label>
                <input id="cat-name" name="name" required value="<?= e(old('name')) ?>">
                <?php if ($error = error_for('name')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row mb-2">
                <label class="label" for="cat-slug">نشانی یکتا (اختیاری)</label>
                <input id="cat-slug" name="slug" dir="ltr" value="<?= e(old('slug')) ?>">
                <?php if ($error = error_for('slug')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row mb-2">
                <label class="label" for="cat-desc">توضیحات</label>
                <textarea id="cat-desc" name="description" style="min-height:70px"><?= e(old('description')) ?></textarea>
            </div>
            <div class="field-row mb-2">
                <label class="label" for="cat-sort">ترتیب نمایش</label>
                <input id="cat-sort" name="sort_order" inputmode="numeric" value="<?= e(old('sort_order', 0)) ?>">
            </div>
            <div class="field-row mb-2">
                <label class="label" for="cat-image">تصویر دسته</label>
                <input id="cat-image" type="file" name="image" accept="image/*">
            </div>
            <label class="checkbox mb-2"><input type="checkbox" name="is_active" value="1" checked> فعال باشد</label>
            <button class="btn btn-primary" type="submit">ایجاد دسته‌بندی</button>
        </form>
    </div>
</div>
