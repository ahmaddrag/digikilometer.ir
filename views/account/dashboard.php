<div class="stat-grid">
    <div class="stat-card"><small>سفارش‌های من</small><strong><?= fa_number($ordersCount) ?></strong></div>
    <div class="stat-card"><small>علاقه‌مندی‌ها</small><strong><?= fa_number($wishlistCount) ?></strong></div>
    <div class="stat-card"><small>نشانی‌های ثبت‌شده</small><strong><?= fa_number($addressesCount) ?></strong></div>
</div>

<div class="panel">
    <div class="panel-head">
        <h2>آخرین سفارش‌ها</h2>
        <a href="/account/orders" class="section-link">همه سفارش‌ها ←</a>
    </div>
    <?php if ($recentOrders === []): ?>
        <p class="muted" style="font-size:13px">هنوز سفارشی ثبت نکرده‌اید.</p>
    <?php else: ?>
        <?php foreach ($recentOrders as $order): ?>
            <div class="order-card">
                <div class="order-head">
                    <strong dir="ltr"><?= e($order['code']) ?></strong>
                    <span class="badge <?= $order['status'] === 'delivered' ? 'badge--success' : ($order['status'] === 'cancelled' ? 'badge--danger' : 'badge--soft') ?>">
                        <?= e(\App\Models\Order::STATUSES[$order['status']] ?? $order['status']) ?>
                    </span>
                </div>
                <div class="order-meta">
                    <span><?= jdate($order['created_at'], true) ?></span>
                    <span><?= toman($order['total']) ?></span>
                    <a href="/account/orders/<?= e($order['code']) ?>" class="section-link">جزئیات</a>
                </div>
            </div>
        <?php endforeach; ?>
    <?php endif; ?>
</div>

<div class="panel">
    <div class="panel-head"><h2>اطلاعات حساب</h2></div>
    <form action="/account/profile" method="post" class="form-grid">
        <?= csrf_field() ?>
        <div class="field-row">
            <label class="label" for="profile-name">نام و نام خانوادگی</label>
            <input id="profile-name" name="name" required value="<?= e(old('name', $user['name'])) ?>">
            <?php if ($error = error_for('name')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
        </div>
        <div class="field-row">
            <label class="label" for="profile-phone">شماره موبایل</label>
            <input id="profile-phone" name="phone" required value="<?= e(old('phone', $user['phone'])) ?>">
            <?php if ($error = error_for('phone')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
        </div>
        <div class="field-row">
            <label class="label" for="profile-email">ایمیل</label>
            <input id="profile-email" type="email" name="email" required value="<?= e(old('email', $user['email'])) ?>">
            <?php if ($error = error_for('email')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
        </div>
        <div class="field-row" style="align-self:end">
            <button class="btn btn-primary" type="submit">ذخیره تغییرات</button>
        </div>
    </form>
</div>

<div class="panel">
    <div class="panel-head"><h2>تغییر رمز عبور</h2></div>
    <form action="/account/password" method="post" class="form-grid">
        <?= csrf_field() ?>
        <div class="field-row">
            <label class="label" for="current-password">رمز عبور فعلی</label>
            <input id="current-password" type="password" name="current_password" required>
            <?php if ($error = error_for('current_password')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
        </div>
        <div class="field-row">
            <label class="label" for="new-password">رمز عبور جدید</label>
            <input id="new-password" type="password" name="password" required minlength="6">
            <?php if ($error = error_for('password')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
        </div>
        <div class="field-row">
            <label class="label" for="new-password2">تکرار رمز جدید</label>
            <input id="new-password2" type="password" name="password_confirmation" required minlength="6">
        </div>
        <div class="field-row" style="align-self:end">
            <button class="btn btn-dark" type="submit">تغییر رمز</button>
        </div>
    </form>
</div>
