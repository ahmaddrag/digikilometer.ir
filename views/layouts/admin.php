<?php
$pageTitle = $title ?? 'پنل مدیریت دیجی کیلومتر';
$section = $section ?? '';
?>
<!doctype html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <meta name="csrf-token" content="<?= e(csrf_token()) ?>">
    <title><?= e($pageTitle) ?></title>
    <meta name="description" content="پنل مدیریت فروشگاه دیجی کیلومتر">
    <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
    <link rel="preload" href="/fonts/Vazirmatn.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="<?= asset('/assets/css/app.css') ?>">
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js" defer></script>
</head>
<body class="admin-body">
<?php partial('admin-sidebar', ['section' => $section]); ?>
<div class="admin-main">
    <header class="admin-topbar">
        <button class="icon-btn admin-menu-toggle" data-admin-menu aria-label="منو">☰</button>
        <div class="admin-topbar-title">
            <strong><?= e($title ?? 'پنل مدیریت') ?></strong>
            <span class="badge badge--demo">داده‌های نمونه</span>
        </div>
        <div class="admin-topbar-actions">
            <a href="/" class="btn btn-outline btn-sm" target="_blank" rel="noopener">مشاهده فروشگاه</a>
            <form action="/logout" method="post"><?= csrf_field() ?>
                <button class="btn btn-ghost btn-sm" type="submit">خروج</button>
            </form>
        </div>
    </header>

    <div class="admin-content">
        <?= $content ?>
    </div>
</div>

<div class="toasts" data-toasts>
    <?php if ($message = flash('success')): ?>
        <div class="toast toast--success" data-toast><?= e($message) ?></div>
    <?php endif; ?>
    <?php if ($message = flash('error')): ?>
        <div class="toast toast--error" data-toast><?= e($message) ?></div>
    <?php endif; ?>
</div>
<script src="<?= asset('/assets/js/app.js') ?>" defer></script>
</body>
</html>
