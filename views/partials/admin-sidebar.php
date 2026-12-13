<?php
$section = $section ?? 'dashboard';
$items = [
    'dashboard' => ['داشبورد', '/admin', 'M4 12 12 4l8 8M6 10v10h12V10'],
    'products' => ['محصولات', '/admin/products', 'M4 8l8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8'],
    'categories' => ['دسته‌بندی‌ها', '/admin/categories', 'M4 6h7v7H4zM13 6h7v7h-7zM4 15h7v5H4zM13 15h7v5h-7z'],
    'orders' => ['سفارش‌ها', '/admin/orders', 'M4 7h16M4 12h16M4 17h10'],
    'customers' => ['مشتریان', '/admin/customers', 'M16 20v-2a4 4 0 0 0-8 0v2M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
    'slides' => ['اسلایدهای صفحه اصلی', '/admin/slides', 'M4 5h16v11H4zM9 20h6'],
    'banners' => ['بنرهای تبلیغاتی', '/admin/banners', 'M4 5h16v9H4zM4 19h10'],
    'reviews' => ['نظرات کاربران', '/admin/reviews', 'M4 5h16v10H9l-5 4V5Z'],
    'subscribers' => ['خبرنامه', '/admin/subscribers', 'M4 6h16v12H4zM4 7l8 6 8-6'],
    'settings' => ['تنظیمات', '/admin/settings', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
];
$pendingReviews = 0;
try {
    $pendingReviews = (int) App\Database::value("SELECT COUNT(*) FROM product_reviews WHERE status = 'pending'", [], 0);
} catch (Throwable) {
}
?>
<aside class="admin-sidebar" data-admin-sidebar>
    <a href="/admin" class="admin-brand">
        <span class="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19"/><path d="M24 24 31 15"/><circle cx="24" cy="24" r="3"/></svg>
        </span>
        <span><strong>دیجی کیلومتر</strong><small>پنل مدیریت</small></span>
    </a>
    <nav class="admin-nav">
        <?php foreach ($items as $key => [$label, $url, $icon]): ?>
            <a href="<?= e($url) ?>" class="admin-nav-link <?= $section === $key ? 'is-active' : '' ?>">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="<?= e($icon) ?>"/></svg>
                <span><?= e($label) ?></span>
                <?php if ($key === 'reviews' && $pendingReviews > 0): ?>
                    <span class="admin-nav-count"><?= fa_number($pendingReviews) ?></span>
                <?php endif; ?>
            </a>
        <?php endforeach; ?>
    </nav>
    <div class="admin-sidebar-footer">
        <p>حالت نمایشی: محصولات و سفارش‌ها داده نمونه هستند.</p>
        <a href="/" class="admin-back-link">← بازگشت به فروشگاه</a>
    </div>
</aside>
