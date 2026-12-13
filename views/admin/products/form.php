<?php
$specsText = implode("\n", array_map(static fn ($spec) => $spec['label'] . '|' . $spec['value'], $specs));
$action = $product ? '/admin/products/' . (int) $product['id'] : '/admin/products';
?>
<form action="<?= e($action) ?>" method="post" enctype="multipart/form-data" class="admin-form">
    <?= csrf_field() ?>
    <div class="admin-grid admin-grid--2">
        <div class="form-card">
            <h3><span>۱</span> اطلاعات اصلی</h3>
            <div class="form-grid">
                <div class="field-row full">
                    <label class="label" for="p-name">نام محصول</label>
                    <input id="p-name" name="name" required value="<?= e(old('name', $product['name'] ?? '')) ?>">
                    <?php if ($error = error_for('name')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                </div>
                <div class="field-row">
                    <label class="label" for="p-slug">نشانی یکتا (slug)</label>
                    <input id="p-slug" name="slug" dir="ltr" value="<?= e(old('slug', $product['slug'] ?? '')) ?>" placeholder="خودکار از نام">
                    <?php if ($error = error_for('slug')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                </div>
                <div class="field-row">
                    <label class="label" for="p-sku">کد کالا (SKU)</label>
                    <input id="p-sku" name="sku" dir="ltr" required value="<?= e(old('sku', $product['sku'] ?? '')) ?>">
                    <?php if ($error = error_for('sku')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                </div>
                <div class="field-row">
                    <label class="label" for="p-category">دسته‌بندی</label>
                    <select id="p-category" name="category_id" required>
                        <option value="">انتخاب دسته</option>
                        <?php foreach ($categories as $category): ?>
                            <option value="<?= (int) $category['id'] ?>"
                                <?= (int) old('category_id', $product['category_id'] ?? 0) === (int) $category['id'] ? 'selected' : '' ?>>
                                <?= e($category['name']) ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                    <?php if ($error = error_for('category_id')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                </div>
                <div class="field-row">
                    <label class="label" for="p-brand">برند خودرو</label>
                    <select id="p-brand" name="brand_id">
                        <option value="">بدون برند</option>
                        <?php foreach ($brands as $brand): ?>
                            <option value="<?= (int) $brand['id'] ?>"
                                <?= (int) old('brand_id', $product['brand_id'] ?? 0) === (int) $brand['id'] ? 'selected' : '' ?>>
                                <?= e($brand['name']) ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field-row">
                    <label class="label" for="p-cluster">نوع کلاستر</label>
                    <input id="p-cluster" name="cluster_type" value="<?= e(old('cluster_type', $product['cluster_type'] ?? '')) ?>"
                           placeholder="تمام دیجیتال / نیمه دیجیتال / LCD">
                </div>
                <div class="field-row full">
                    <label class="label" for="p-short">توضیح کوتاه</label>
                    <textarea id="p-short" name="short_description" style="min-height:70px"><?= e(old('short_description', $product['short_description'] ?? '')) ?></textarea>
                </div>
                <div class="field-row full">
                    <label class="label" for="p-desc">توضیحات کامل</label>
                    <textarea id="p-desc" name="description" style="min-height:150px"><?= e(old('description', $product['description'] ?? '')) ?></textarea>
                </div>
            </div>
        </div>

        <div>
            <div class="form-card mb-2">
                <h3><span>۲</span> قیمت و موجودی</h3>
                <div class="form-grid">
                    <div class="field-row">
                        <label class="label" for="p-price">قیمت (تومان)</label>
                        <input id="p-price" name="price" inputmode="numeric" required value="<?= e(old('price', $product['price'] ?? '')) ?>">
                        <?php if ($error = error_for('price')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row">
                        <label class="label" for="p-discount">قیمت با تخفیف</label>
                        <input id="p-discount" name="discount_price" inputmode="numeric" value="<?= e(old('discount_price', $product['discount_price'] ?? '')) ?>">
                        <span class="hint">خالی = بدون تخفیف</span>
                    </div>
                    <div class="field-row">
                        <label class="label" for="p-stock">موجودی</label>
                        <input id="p-stock" name="stock" inputmode="numeric" required value="<?= e(old('stock', $product['stock'] ?? 0)) ?>">
                    </div>
                </div>
                <div class="mt-2" style="display:flex;flex-direction:column;gap:6px">
                    <label class="checkbox">
                        <input type="checkbox" name="is_active" value="1" <?= (int) old('is_active', $product['is_active'] ?? 1) ? 'checked' : '' ?>>
                        نمایش در فروشگاه
                    </label>
                    <label class="checkbox">
                        <input type="checkbox" name="is_featured" value="1" <?= (int) old('is_featured', $product['is_featured'] ?? 0) ? 'checked' : '' ?>>
                        محصول ویژه
                    </label>
                    <label class="checkbox">
                        <input type="checkbox" name="is_bestseller" value="1" <?= (int) old('is_bestseller', $product['is_bestseller'] ?? 0) ? 'checked' : '' ?>>
                        پرفروش
                    </label>
                </div>
            </div>

            <div class="form-card mb-2">
                <h3><span>۳</span> تصاویر محصول</h3>
                <?php if ($images): ?>
                    <div class="image-grid mb-2">
                        <?php foreach ($images as $image): ?>
                            <figure>
                                <img src="<?= e($image['path']) ?>" alt="<?= e($image['alt'] ?: '') ?>" loading="lazy">
                                <?php if ((int) $image['is_primary']): ?><span class="badge badge--soft is-primary">اصلی</span><?php endif; ?>
                                <?php if ($product): ?>
                                    <form action="/admin/products/<?= (int) $product['id'] ?>/images/<?= (int) $image['id'] ?>/delete" method="post">
                                        <?= csrf_field() ?>
                                        <button type="submit" aria-label="حذف تصویر">×</button>
                                    </form>
                                <?php endif; ?>
                            </figure>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
                <div class="field-row mb-2">
                    <label class="label" for="p-image">تصویر اصلی جدید</label>
                    <input id="p-image" type="file" name="image" accept="image/*">
                </div>
                <div class="field-row">
                    <label class="label" for="p-gallery">گالری تصاویر (چند فایل)</label>
                    <input id="p-gallery" type="file" name="gallery[]" accept="image/*" multiple>
                    <span class="hint">فرمت JPG، PNG یا WEBP — حداکثر ۵ مگابایت برای هر فایل.</span>
                </div>
            </div>

            <div class="form-card mb-2">
                <h3><span>۴</span> مشخصات فنی</h3>
                <label class="label" for="p-specs">هر خط: برچسب|مقدار</label>
                <textarea id="p-specs" name="specs" dir="rtl" style="min-height:120px"
                          placeholder="نوع نمایشگر|LCD IPS ۱۰.۲ اینچ&#10;گارانتی|۱۸ ماه"><?= e(old('specs', $specsText)) ?></textarea>
            </div>

            <div class="form-card mb-2">
                <h3><span>۵</span> سازگاری خودرو</h3>
                <div class="form-grid">
                    <div class="field-row full">
                        <label class="label" for="p-model">مدل خودرو</label>
                        <select id="p-model" name="model_id">
                            <option value="">بدون سازگاری</option>
                            <?php foreach ($vehicleModels as $vehicle): ?>
                                <option value="<?= (int) $vehicle['id'] ?>"
                                    <?= (int) old('model_id', $compat['vehicle_model_id'] ?? 0) === (int) $vehicle['id'] ? 'selected' : '' ?>>
                                    <?= e($vehicle['brand_name']) ?> — <?= e($vehicle['name']) ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="field-row">
                        <label class="label" for="p-year-start">از سال</label>
                        <input id="p-year-start" name="compat_year_start" inputmode="numeric"
                               value="<?= e(old('compat_year_start', $compat['year'] ?? 1398)) ?>">
                    </div>
                    <div class="field-row">
                        <label class="label" for="p-year-end">تا سال</label>
                        <input id="p-year-end" name="compat_year_end" inputmode="numeric"
                               value="<?= e(old('compat_year_end', $compat['year'] ?? 1403)) ?>">
                    </div>
                    <div class="field-row full">
                        <label class="label" for="p-trims">تیپ‌ها (با کاما جدا کنید)</label>
                        <input id="p-trims" name="compat_trims" value="<?= e(old('compat_trims', $compat['trim'] ?? '')) ?>"
                               placeholder="اتوماتیک, دستی">
                        <span class="hint">با ذخیره، ردیف‌های سازگاری قبلی این محصول بازنویسی می‌شوند.</span>
                    </div>
                </div>
            </div>

            <div class="form-card">
                <h3><span>۶</span> سئو</h3>
                <div class="field-row mb-2">
                    <label class="label" for="p-meta-title">عنوان متا</label>
                    <input id="p-meta-title" name="meta_title" value="<?= e(old('meta_title', $product['meta_title'] ?? '')) ?>">
                </div>
                <div class="field-row">
                    <label class="label" for="p-meta-desc">توضیح متا</label>
                    <textarea id="p-meta-desc" name="meta_description" style="min-height:70px"><?= e(old('meta_description', $product['meta_description'] ?? '')) ?></textarea>
                </div>
            </div>
        </div>
    </div>

    <div class="admin-form-actions mt-2">
        <a href="/admin/products" class="btn btn-ghost">انصراف</a>
        <button class="btn btn-primary" type="submit"><?= $product ? 'ذخیره تغییرات' : 'ایجاد محصول' ?></button>
    </div>
</form>
