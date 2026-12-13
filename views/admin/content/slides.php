<div class="admin-grid admin-grid--2">
    <div class="admin-card">
        <div class="admin-card-head"><h2>اسلایدهای صفحه اصلی (<?= fa_number(count($slides)) ?>)</h2></div>
        <div class="table-wrap">
            <table class="data-table">
                <thead><tr><th>تصویر</th><th>عنوان</th><th>ترتیب</th><th>وضعیت</th><th>عملیات</th></tr></thead>
                <tbody>
                <?php foreach ($slides as $slide): ?>
                    <tr>
                        <td><img class="table-thumb" src="<?= e($slide['image']) ?>" alt="" loading="lazy"></td>
                        <td><strong style="font-size:12.8px"><?= e($slide['title']) ?></strong></td>
                        <td class="num"><?= fa_number((int) $slide['sort_order']) ?></td>
                        <td><?= (int) $slide['is_active'] ? '<span class="badge badge--success">فعال</span>' : '<span class="badge badge--danger">غیرفعال</span>' ?></td>
                        <td>
                            <form action="/admin/slides/<?= (int) $slide['id'] ?>/delete" method="post"
                                  onsubmit="return confirm('اسلاید حذف شود؟')">
                                <?= csrf_field() ?>
                                <button class="btn btn-ghost btn-sm" type="submit">حذف</button>
                            </form>
                        </td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>

        <h3 class="mt-3" style="font-size:14px">ویرایش اسلایدها</h3>
        <?php foreach ($slides as $slide): ?>
            <details class="order-card">
                <summary style="cursor:pointer;font-size:13px"><?= e($slide['title']) ?></summary>
                <form action="/admin/slides/<?= (int) $slide['id'] ?>" method="post" enctype="multipart/form-data" class="mt-2">
                    <?= csrf_field() ?>
                    <div class="form-grid">
                        <div class="field-row full">
                            <label class="label">عنوان</label>
                            <input name="title" value="<?= e($slide['title']) ?>" required>
                        </div>
                        <div class="field-row full">
                            <label class="label">زیرعنوان</label>
                            <textarea name="subtitle" style="min-height:60px"><?= e($slide['subtitle']) ?></textarea>
                        </div>
                        <div class="field-row">
                            <label class="label">برچسب</label>
                            <input name="badge" value="<?= e($slide['badge']) ?>">
                        </div>
                        <div class="field-row">
                            <label class="label">متن دکمه</label>
                            <input name="button_text" value="<?= e($slide['button_text']) ?>">
                        </div>
                        <div class="field-row">
                            <label class="label">لینک</label>
                            <input name="link" dir="ltr" value="<?= e($slide['link']) ?>">
                        </div>
                        <div class="field-row">
                            <label class="label">ترتیب</label>
                            <input name="sort_order" inputmode="numeric" value="<?= (int) $slide['sort_order'] ?>">
                        </div>
                        <div class="field-row">
                            <label class="label">مسیر تصویر</label>
                            <input name="image_path" dir="ltr" value="<?= e($slide['image']) ?>">
                        </div>
                        <div class="field-row">
                            <label class="label">بارگذاری تصویر جدید</label>
                            <input type="file" name="image" accept="image/*">
                        </div>
                    </div>
                    <label class="checkbox mt-2 mb-2"><input type="checkbox" name="is_active" value="1" <?= (int) $slide['is_active'] ? 'checked' : '' ?>> فعال</label>
                    <button class="btn btn-primary btn-sm" type="submit">ذخیره</button>
                </form>
            </details>
        <?php endforeach; ?>
    </div>

    <div class="admin-card">
        <div class="admin-card-head"><h2>افزودن اسلاید</h2></div>
        <form action="/admin/slides" method="post" enctype="multipart/form-data">
            <?= csrf_field() ?>
            <div class="field-row mb-2">
                <label class="label" for="slide-title">عنوان</label>
                <input id="slide-title" name="title" required value="<?= e(old('title')) ?>">
                <?php if ($error = error_for('title')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row mb-2">
                <label class="label" for="slide-sub">زیرعنوان</label>
                <textarea id="slide-sub" name="subtitle" style="min-height:60px"><?= e(old('subtitle')) ?></textarea>
            </div>
            <div class="field-row mb-2">
                <label class="label" for="slide-badge">برچسب</label>
                <input id="slide-badge" name="badge" value="<?= e(old('badge')) ?>">
            </div>
            <div class="field-row mb-2">
                <label class="label" for="slide-link">لینک دکمه</label>
                <input id="slide-link" name="link" dir="ltr" placeholder="/shop" value="<?= e(old('link')) ?>">
            </div>
            <div class="field-row mb-2">
                <label class="label" for="slide-button">متن دکمه</label>
                <input id="slide-button" name="button_text" value="<?= e(old('button_text', 'مشاهده محصولات')) ?>">
            </div>
            <div class="field-row mb-2">
                <label class="label" for="slide-image">تصویر</label>
                <input id="slide-image" type="file" name="image" accept="image/*">
                <span class="hint">یا مسیر تصویر موجود را وارد کنید:</span>
                <input name="image_path" dir="ltr" placeholder="/images/hero-1.jpg" class="mt-1">
            </div>
            <div class="field-row mb-2">
                <label class="label" for="slide-sort">ترتیب</label>
                <input id="slide-sort" name="sort_order" inputmode="numeric" value="<?= e(old('sort_order', 0)) ?>">
            </div>
            <label class="checkbox mb-2"><input type="checkbox" name="is_active" value="1" checked> فعال</label>
            <button class="btn btn-primary" type="submit">ایجاد اسلاید</button>
        </form>
    </div>
</div>
