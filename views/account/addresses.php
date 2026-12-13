<div class="panel">
    <div class="panel-head"><h2>نشانی‌های من</h2></div>

    <?php if ($addresses === []): ?>
        <p class="muted" style="font-size:13px">هنوز نشانی‌ای ثبت نکرده‌اید.</p>
    <?php else: ?>
        <div class="address-grid">
            <?php foreach ($addresses as $address): ?>
                <div class="address-card <?= (int) $address['is_default'] ? 'is-default' : '' ?>">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                        <strong><?= e($address['title']) ?></strong>
                        <?php if ((int) $address['is_default']): ?><span class="badge badge--soft">پیش‌فرض</span><?php endif; ?>
                    </div>
                    <p>
                        <?= e($address['receiver_name']) ?> — <span dir="ltr"><?= e($address['phone']) ?></span><br>
                        <?= e($address['province']) ?>، <?= e($address['city']) ?><br>
                        <?= e($address['address']) ?><br>
                        کد پستی: <?= e($address['postal_code']) ?>
                    </p>
                    <div class="address-actions">
                        <details style="flex:1">
                            <summary class="btn btn-outline btn-sm">ویرایش</summary>
                            <form action="/account/addresses/<?= (int) $address['id'] ?>" method="post" class="mt-2">
                                <?= csrf_field() ?>
                                <div class="field-row mb-1">
                                    <label class="label">عنوان</label>
                                    <input name="title" value="<?= e($address['title']) ?>" required>
                                </div>
                                <div class="field-row mb-1">
                                    <label class="label">نام گیرنده</label>
                                    <input name="receiver_name" value="<?= e($address['receiver_name']) ?>" required>
                                </div>
                                <div class="field-row mb-1">
                                    <label class="label">موبایل</label>
                                    <input name="phone" value="<?= e($address['phone']) ?>" required>
                                </div>
                                <div class="field-row mb-1">
                                    <label class="label">استان</label>
                                    <input name="province" value="<?= e($address['province']) ?>" required>
                                </div>
                                <div class="field-row mb-1">
                                    <label class="label">شهر</label>
                                    <input name="city" value="<?= e($address['city']) ?>" required>
                                </div>
                                <div class="field-row mb-1">
                                    <label class="label">کد پستی</label>
                                    <input name="postal_code" value="<?= e($address['postal_code']) ?>" required>
                                </div>
                                <div class="field-row mb-1">
                                    <label class="label">نشانی</label>
                                    <textarea name="address" required><?= e($address['address']) ?></textarea>
                                </div>
                                <label class="checkbox mb-1">
                                    <input type="checkbox" name="is_default" value="1" <?= (int) $address['is_default'] ? 'checked' : '' ?>>
                                    نشانی پیش‌فرض
                                </label>
                                <button class="btn btn-primary btn-sm btn-block" type="submit">ذخیره</button>
                            </form>
                        </details>
                        <form action="/account/addresses/<?= (int) $address['id'] ?>/delete" method="post">
                            <?= csrf_field() ?>
                            <button class="btn btn-ghost btn-sm" type="submit">حذف</button>
                        </form>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>

<div class="panel">
    <div class="panel-head"><h2>افزودن نشانی جدید</h2></div>
    <form action="/account/addresses" method="post">
        <?= csrf_field() ?>
        <div class="form-grid">
            <div class="field-row">
                <label class="label" for="addr-title">عنوان نشانی</label>
                <input id="addr-title" name="title" value="خانه" required>
            </div>
            <div class="field-row">
                <label class="label" for="addr-name">نام گیرنده</label>
                <input id="addr-name" name="receiver_name" required>
                <?php if ($error = error_for('receiver_name')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row">
                <label class="label" for="addr-phone">موبایل</label>
                <input id="addr-phone" name="phone" inputmode="numeric" required>
                <?php if ($error = error_for('phone')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row">
                <label class="label" for="addr-province">استان</label>
                <input id="addr-province" name="province" required>
            </div>
            <div class="field-row">
                <label class="label" for="addr-city">شهر</label>
                <input id="addr-city" name="city" required>
            </div>
            <div class="field-row">
                <label class="label" for="addr-postal">کد پستی</label>
                <input id="addr-postal" name="postal_code" inputmode="numeric" required>
                <?php if ($error = error_for('postal_code')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row full">
                <label class="label" for="addr-address">نشانی کامل</label>
                <textarea id="addr-address" name="address" required></textarea>
                <?php if ($error = error_for('address')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
        </div>
        <label class="checkbox mt-2 mb-2"><input type="checkbox" name="is_default" value="1"> این نشانی پیش‌فرض باشد</label>
        <button class="btn btn-primary" type="submit">ذخیره نشانی</button>
    </form>
</div>
