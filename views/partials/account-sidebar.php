<?php
$section = $section ?? 'dashboard';
$links = [
    'dashboard' => ['label' => 'پیشخوان', 'url' => '/account', 'icon' => 'M4 12 12 4l8 8M6 10v10h12V10'],
    'orders' => ['label' => 'سفارش‌های من', 'url' => '/account/orders', 'icon' => 'M4 7h16M4 12h16M4 17h10'],
    'wishlist' => ['label' => 'علاقه‌مندی‌ها', 'url' => '/account/wishlist', 'icon' => 'M12 20s-7-4.3-7-9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.7C19 15.7 12 20 12 20Z'],
    'addresses' => ['label' => 'نشانی‌ها', 'url' => '/account/addresses', 'icon' => 'M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z'],
];
$user = auth_user();
?>
<aside class="account-sidebar">
    <div class="account-user">
        <span class="account-avatar"><?= e(mb_substr($user['name'] ?? 'ک', 0, 1)) ?></span>
        <div>
            <strong><?= e($user['name'] ?? 'کاربر') ?></strong>
            <small><?= e($user['email'] ?? '') ?></small>
        </div>
    </div>
    <nav class="account-nav">
        <?php foreach ($links as $key => $link): ?>
            <a href="<?= e($link['url']) ?>" class="account-nav-link <?= $section === $key ? 'is-active' : '' ?>">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="<?= e($link['icon']) ?>"/></svg>
                <?= e($link['label']) ?>
            </a>
        <?php endforeach; ?>
        <?php if (is_admin()): ?>
            <a href="/admin" class="account-nav-link">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V8l8-4 8 4v12"/><path d="M9 20v-6h6v6"/></svg>
                پنل مدیریت
            </a>
        <?php endif; ?>
        <form action="/logout" method="post"><?= csrf_field() ?>
            <button type="submit" class="account-nav-link account-nav-link--danger">خروج از حساب</button>
        </form>
    </nav>
</aside>
