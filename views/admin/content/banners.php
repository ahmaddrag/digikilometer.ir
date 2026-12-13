<div class="admin-grid admin-grid--2">
    <div class="admin-card">
        <div class="admin-card-head"><h2>بنرهای تبلیغاتی (<?= fa_number(count($banners)) ?>)</h2></div>
        <div class="table-wrap">
            <table class="data-table">
                <thead><tr><th>تصویر</th><th>عنوان</th><th>موقعیت</th><th>وضعیت</th><th>عملیات</th></tr></thead>
                <tbody>
                <?php foreach ($banners as $banner): ?>
                    <tr>
                        <td><img class="table-thumb" src="<?= e($banner['image']) ?>" alt="" loading="lazy"></td>
                        <td><strong style="font-size:12.8px"><?= e($banner['title']) ?></strong></td>
                        <td><?= $banner['position'] === 'home_mid' ? 'میانه صفحه اصلی' : 'پایین صفحه اصلی' ?></td>
                        <td><?= (int) $banner['is_active'] ? '<span class="badge badge--success">فعال</span>' : '<span class="badge badge--danger">غیرفعال</span>' ?></td>
                        <td>
                            <form action="/admin/banners/<?= (int) $banner['id'] ?>/delete" method="post"
                                  onsubmit="return confirm('بنر حذف شود؟')">
                                <?= csrf_field() ?>
                                <button class="btn btn-ghost btn-sm" type="submit">حذف</button>
                            </form>
                        </td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>

        <h3 class="mt-3" style="font-size:14px">ویرایش بنرها</h3>
        <?php foreach ($banners as $banner): ?>
            <details class="order-card">
                <summary style="cursor:pointer;font-size:13px"><?= e($banner['title']) ?></summary>
                <form action="/admin/banners/<?= (int) $banner['id'] ?>" method="post" enctype="multipart/form-data" class="mt-2">
                    <?= csrf_field() ?>
                    <div class="form-grid">
                        <div class="field-row full">
                            <label class="label">عنوان</label>
                            <input name="title" value="<?= e($banner['title']) ?>" required>
                        </div>
                        <div class="field-row full">
                            <label class="label">زیرعنوان</label>
                            <textarea name="subtitle" style="min-height:60px"><?= e($banner['subtitle']) ?></textarea>
                        </div>
                        <div class="field-row">
                            <label class="label">موقعیت</label>
                            <select name="position">
                                <option value="home_mid" <?= $banner['position'] === 'home_mid' ? 'selected' : '' ?>>میانه صفحه اصلی</option>
                                <option value="home_bottom" <?= $banner['position'] === 'home_bottom' ? 'selected' : '' ?>>پایین صفحه اصلی</option>
                            </select>
                        </div>
                        <div class="field-row">
                            <label class="label">لینک</label>
                            <input name="link" dir="ltr" value="<?= e($banner['link']) ?>">
                        </div>
                        <div class="field-row">
                            <label class="label">مسیر تصویر</label>
                            <input name="image_path" dir="ltr" value="<?= e($banner['image']) ?>">
                        </div>
                        <div class="field-row">
                            <label class="label">بارگذاری تصویر جدید</label>
                            <input type="file" name="image" accept="image/*">
                        </div>
                    </div>
                    <label class="checkbox mt-2 mb-2"><input type="checkbox" name="is_active" value="1" <?= (int) $banner['is_active'] ? 'checked' : '' ?>> فعال</label>
                    <button class="btn btn-primary btn-sm" type="submit">ذخیره</button>
                </form>
            </details>
        <?php endforeach; ?>
    </div>

    <div class="admin-card">
        <div class="admin-card-head"><h2>افزودن بنر</h2></div>
        <form action="/admin/banners" method="post" enctype="multipart/form-data">
            <?= csrf_field() ?>
            <div class="field-row mb-2">
                <label class="label" for="banner-title">عنوان</label>
                <input id="banner-title" name="title" required value="<?= e(old('title')) ?>">
                <?php if ($error = error_for('title')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row mb-2">
                <label class="label" for="banner-sub">زیرعنوان</label>
                <textarea id="banner-sub" name="subtitle" style="min-height:60px"><?= e(old('subtitle')) ?></textarea>
            </div>
            <div class="field-row mb-2">
                <label class="label" for="banner-position">موقعیت</label>
                <select id="banner-position" name="position">
                    <option value="home_mid">میانه صفحه اصلی</option>
                    <option value="home_bottom">پایین صفحه اصلی</option>
                </select>
            </div>
            <div class="field-row mb-2">
                <label class="label" for="banner-link">لینک</label>
                <input id="banner-link" name="link" dir="ltr" placeholder="/page/installation" value="<?= e(old('link')) ?>">
            </div>
            <div class="field-row mb-2">
                <label class="label" for="banner-image">تصویر</label>
                <input id="banner-image" type="file" name="image" accept="image/*">
                <input name="image_path" dir="ltr" placeholder="/images/promo-banner.jpg" class="mt-1">
            </div>
            <label class="checkbox mb-2"><input type="checkbox" name="is_active" value="1" checked> فعال</label>
            <button class="btn btn-primary" type="submit">ایجاد بنر</button>
        </form>
    </div>
</div>
