<?= component('breadcrumbs', ['items' => [
    ['label' => 'خانه', 'url' => '/'],
    ['label' => 'سبد خرید', 'url' => '/cart'],
    ['label' => 'تسویه حساب', 'url' => null],
]]) ?>

<div class="container-x">
    <div class="page-head">
        <h1>تسویه حساب</h1>
        <p>اطلاعات ارسال را تکمیل کنید. مبلغ نهایی سمت سرور و بر اساس قیمت‌های فعلی محاسبه می‌شود.</p>
    </div>

    <div class="checkout-layout">
        <form class="checkout-form" action="/checkout" method="post">
            <?= csrf_field() ?>

            <?php if ($addresses): ?>
                <div class="form-card">
                    <h3><span>۱</span> انتخاب از نشانی‌های ذخیره‌شده</h3>
                    <div class="saved-addresses">
                        <?php foreach ($addresses as $address): ?>
                            <button type="button" class="saved-address"
                                    data-use-address='<?= e(json_encode([
                                        'customer_name' => $address['receiver_name'],
                                        'phone' => $address['phone'],
                                        'province' => $address['province'],
                                        'city' => $address['city'],
                                        'postal_code' => $address['postal_code'],
                                        'address' => $address['address'],
                                    ], JSON_UNESCAPED_UNICODE)) ?>'>
                                <span>
                                    <strong><?= e($address['title']) ?><?= (int) $address['is_default'] ? ' (پیش‌فرض)' : '' ?></strong>
                                    <?= e($address['receiver_name']) ?> — <?= e($address['province']) ?>، <?= e($address['city']) ?>
                                    <br><?= e($address['address']) ?>
                                </span>
                            </button>
                        <?php endforeach; ?>
                    </div>
                </div>
            <?php endif; ?>

            <div class="form-card">
                <h3><span><?= $addresses ? '۲' : '۱' ?></span> اطلاعات گیرنده</h3>
                <div class="form-grid">
                    <div class="field-row">
                        <label class="label" for="customer_name">نام و نام خانوادگی</label>
                        <input id="customer_name" name="customer_name" required
                               value="<?= e(old('customer_name', $defaultAddress['receiver_name'] ?? (auth_user()['name'] ?? ''))) ?>">
                        <?php if ($error = error_for('customer_name')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row">
                        <label class="label" for="phone">شماره موبایل</label>
                        <input id="phone" name="phone" inputmode="numeric" placeholder="09xxxxxxxxx" required
                               value="<?= e(old('phone', $defaultAddress['phone'] ?? (auth_user()['phone'] ?? ''))) ?>">
                        <?php if ($error = error_for('phone')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row">
                        <label class="label" for="email">ایمیل (اختیاری)</label>
                        <input id="email" type="email" name="email" value="<?= e(old('email', auth_user()['email'] ?? '')) ?>">
                        <?php if ($error = error_for('email')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row">
                        <label class="label" for="postal_code">کد پستی</label>
                        <input id="postal_code" name="postal_code" inputmode="numeric" placeholder="۱۰ رقم" required
                               value="<?= e(old('postal_code', $defaultAddress['postal_code'] ?? '')) ?>">
                        <?php if ($error = error_for('postal_code')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row">
                        <label class="label" for="province">استان</label>
                        <input id="province" name="province" required value="<?= e(old('province', $defaultAddress['province'] ?? '')) ?>">
                        <?php if ($error = error_for('province')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row">
                        <label class="label" for="city">شهر</label>
                        <input id="city" name="city" required value="<?= e(old('city', $defaultAddress['city'] ?? '')) ?>">
                        <?php if ($error = error_for('city')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row full">
                        <label class="label" for="address">نشانی کامل</label>
                        <textarea id="address" name="address" required><?= e(old('address', $defaultAddress['address'] ?? '')) ?></textarea>
                        <?php if ($error = error_for('address')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                </div>
            </div>

            <div class="form-card">
                <h3><span><?= $addresses ? '۳' : '۲' ?></span> روش ارسال</h3>
                <div class="pay-methods">
                    <?php foreach ($shippingMethods as $key => $method): ?>
                        <label class="pay-method">
                            <input type="radio" name="shipping_method" value="<?= e($key) ?>"
                                <?= old('shipping_method', 'post') === $key ? 'checked' : '' ?>>
                            <span>
                                <strong><?= e($method['label']) ?></strong>
                                <small><?= e($method['days']) ?> — <?= (int) $method['cost'] > 0 ? toman($method['cost']) : 'رایگان / پس‌کرایه' ?></small>
                            </span>
                        </label>
                    <?php endforeach; ?>
                </div>
                <?php if ($error = error_for('shipping_method')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>

            <div class="form-card">
                <h3><span><?= $addresses ? '۴' : '۳' ?></span> روش پرداخت</h3>
                <div class="pay-methods">
                    <label class="pay-method">
                        <input type="radio" name="payment_method" value="online" checked>
                        <span><strong>پرداخت آنلاین (حالت آزمایشی)</strong><small>بدون کسر مبلغ واقعی</small></span>
                    </label>
                    <label class="pay-method">
                        <input type="radio" name="payment_method" value="cod">
                        <span><strong>پرداخت در محل</strong><small>فقط تهران و کرج</small></span>
                    </label>
                </div>
                <div class="test-notice mt-2">
                    درگاه پرداخت واقعی هنوز متصل نشده است. در حالت آزمایشی، سفارش شما با برچسب «پرداخت آزمایشی» ثبت می‌شود و هیچ مبلغی از حساب شما کسر نمی‌شود.
                </div>
            </div>

            <div class="form-card">
                <h3><span><?= $addresses ? '۵' : '۴' ?></span> توضیحات سفارش (اختیاری)</h3>
                <textarea name="note" placeholder="اگر توضیح خاصی برای ارسال یا نصب دارید بنویسید…"><?= e(old('note')) ?></textarea>
            </div>

            <button class="btn btn-primary" type="submit">ثبت و پرداخت سفارش</button>
        </form>

        <aside class="cart-summary">
            <h3>خلاصه سفارش</h3>
            <?php foreach ($items as $item): ?>
                <div class="summary-row">
                    <span><?= e($item['product']['name']) ?> × <?= fa_number($item['quantity']) ?></span>
                    <strong><?= toman($item['line_total']) ?></strong>
                </div>
            <?php endforeach; ?>
            <div class="summary-row" style="border-top:1px solid var(--line);margin-top:6px;padding-top:10px">
                <span>جمع کالاها</span><strong><?= toman($subtotal) ?></strong>
            </div>
            <div class="summary-row">
                <span>هزینه ارسال</span><strong><?= $shipping > 0 ? toman($shipping) : 'رایگان' ?></strong>
            </div>
            <div class="summary-row summary-total">
                <span>مبلغ قابل پرداخت</span><strong><?= toman($total) ?></strong>
            </div>
            <?php if ($freeThreshold > 0 && $subtotal < $freeThreshold): ?>
                <p class="cart-note">با خرید <?= toman($freeThreshold - $subtotal) ?> بیشتر، ارسال رایگان می‌شود.</p>
            <?php endif; ?>
        </aside>
    </div>
</div>
