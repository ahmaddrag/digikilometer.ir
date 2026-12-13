<?php
use App\Database;
use App\Models\Category;

$navCategories = (new Category())->allActive();
$currentUser = auth_user();
$cartQuantity = cart_count();
$announcement = setting('announcement');
?>
<div class="topbar">
    <div class="container-x topbar-inner">
        <div class="topbar-group">
            <a href="tel:<?= e(config('phone_raw')) ?>" class="topbar-link">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg>
                <span dir="ltr"><?= e(config('phone')) ?></span>
            </a>
            <?php if ($announcement): ?>
                <span class="topbar-note"><?= e($announcement) ?></span>
            <?php endif; ?>
        </div>
        <div class="topbar-group topbar-group--end">
            <a href="/page/faq" class="topbar-link">سوالات متداول</a>
            <a href="/page/contact" class="topbar-link">تماس با ما</a>
            <?php if ($currentUser): ?>
                <a href="/account" class="topbar-link topbar-link--strong">
                    <?= e(mb_substr($currentUser['name'], 0, 18)) ?>
                </a>
                <?php if (is_admin()): ?>
                    <a href="/admin" class="topbar-link topbar-link--strong">پنل مدیریت</a>
                <?php endif; ?>
                <form action="/logout" method="post" class="inline-form"><?= csrf_field() ?>
                    <button type="submit" class="topbar-link topbar-button">خروج</button>
                </form>
            <?php else: ?>
                <a href="/login" class="topbar-link topbar-link--strong">ورود</a>
                <a href="/register" class="topbar-link">ثبت‌نام</a>
            <?php endif; ?>
        </div>
    </div>
</div>

<header class="site-header">
    <div class="container-x header-main">
        <button class="icon-btn menu-toggle" data-menu-toggle aria-label="منوی اصلی" aria-expanded="false">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>

        <a href="/" class="logo" aria-label="دیجی کیلومتر — صفحه اصلی">
            <span class="logo-mark" aria-hidden="true">
                <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19"/><path d="M24 24 31 15"/><circle cx="24" cy="24" r="3"/></svg>
            </span>
            <span class="logo-text">
                <strong>دیجی کیلومتر</strong>
                <small>کلاستر و صفحه کیلومتر</small>
            </span>
        </a>

        <form class="search" action="/search" method="get" role="search" data-search autocomplete="off">
            <label class="sr-only" for="site-search">جستجوی محصول</label>
            <input id="site-search" type="search" name="q" placeholder="جستجوی کلاستر، صفحه کیلومتر یا کد کالا…"
                   value="<?= e($_GET['q'] ?? '') ?>" data-search-input>
            <button type="submit" class="search-submit" aria-label="جستجو">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>
                <span>جستجو</span>
            </button>
            <div class="suggest" data-suggest hidden></div>
        </form>

        <div class="header-actions">
            <a href="/compatibility" class="header-action header-action--wide">
                <span class="header-action-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>
                </span>
                <span class="header-action-text">سازگاری خودرو</span>
            </a>
            <a href="/account/wishlist" class="header-action">
                <span class="header-action-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.7C19 15.7 12 20 12 20Z"/></svg>
                </span>
                <span class="header-action-text">علاقه‌مندی</span>
            </a>
            <a href="/cart" class="header-action header-action--cart" data-cart-link>
                <span class="header-action-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>
                    <span class="cart-badge" data-cart-count><?= fa_number($cartQuantity) ?></span>
                </span>
                <span class="header-action-text">سبد خرید</span>
            </a>
        </div>
    </div>

    <nav class="main-nav" data-mobile-nav aria-label="دسته‌بندی محصولات">
        <div class="container-x nav-inner">
            <a href="/shop" class="nav-link <?= is_active_path('/shop') ?>">همه محصولات</a>
            <?php foreach ($navCategories as $category): ?>
                <a href="/category/<?= e($category['slug']) ?>" class="nav-link <?= is_active_path('/category/' . $category['slug']) ?>">
                    <?= e($category['name']) ?>
                </a>
            <?php endforeach; ?>
            <a href="/compatibility" class="nav-cta">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M4 12h16M4 17h7"/><circle cx="18" cy="7" r="2"/><circle cx="14" cy="17" r="2"/></svg>
                جستجوی سازگاری خودرو
            </a>
        </div>
    </nav>
</header>
