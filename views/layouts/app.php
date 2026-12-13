<?php
$pageTitle = $title ?? (config('name') . ' | ' . config('tagline'));
$metaDescription = $metaDescription ?? (string) config('description');
$canonical = $canonical ?? null;
$ogImage = $ogImage ?? '/images/hero-1.jpg';
$jsonLd = $jsonLd ?? null;
$bodyClass = $bodyClass ?? '';
?>
<!doctype html>
<html lang="fa" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= e($pageTitle) ?></title>
    <meta name="description" content="<?= e($metaDescription) ?>">
    <?php if ($canonical): ?>
        <link rel="canonical" href="<?= e($canonical) ?>">
    <?php endif; ?>
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="<?= e(config('name')) ?>">
    <meta property="og:title" content="<?= e($pageTitle) ?>">
    <meta property="og:description" content="<?= e($metaDescription) ?>">
    <meta property="og:image" content="<?= e($ogImage) ?>">
    <meta property="og:locale" content="fa_IR">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="theme-color" content="#11151D">
    <meta name="csrf-token" content="<?= e(csrf_token()) ?>">
    <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
    <link rel="preload" href="/fonts/Vazirmatn.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="<?= asset('/assets/css/app.css') ?>">
    <?php if ($jsonLd): ?>
        <script type="application/ld+json"><?= json_encode($jsonLd, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?></script>
    <?php endif; ?>
</head>
<body class="<?= e($bodyClass) ?>">
<a class="skip-link" href="#main">رفتن به محتوای اصلی</a>
<?php partial('header'); ?>
<main id="main"><?= $content ?></main>
<?php partial('footer'); ?>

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
