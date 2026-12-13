<?php
$footerCategories = (new App\Models\Category())->allActive();
$jalaliYear = explode(' ', jdate(date('Y-m-d')))[2] ?? '۱۴۰۳';
?>
<footer class="site-footer">
    <div class="footer-top">
        <div class="container-x footer-grid">
            <div class="footer-col footer-col--brand">
                <a href="/" class="logo logo--footer">
                    <span class="logo-mark" aria-hidden="true">
                        <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19"/><path d="M24 24 31 15"/><circle cx="24" cy="24" r="3"/></svg>
                    </span>
                    <span class="logo-text"><strong>دیجی کیلومتر</strong><small>کلاستر و صفحه کیلومتر</small></span>
                </a>
                <p class="footer-text">
                    فروشگاه تخصصی کلاستر دیجیتال، صفحه کیلومتر و نمایشگر LCD خودروهای ایرانی و خارجی؛
                    همراه با گارانتی، نصب تخصصی و پشتیبانی فنی واقعی.
                </p>
                <div class="footer-contact">
                    <a href="tel:<?= e(config('phone_raw')) ?>" dir="ltr"><?= e(config('phone')) ?></a>
                    <span><?= e(setting('address', config('address'))) ?></span>
                </div>
            </div>

            <div class="footer-col">
                <h3>دسته‌بندی‌ها</h3>
                <ul>
                    <?php foreach (array_slice($footerCategories, 0, 6) as $category): ?>
                        <li><a href="/category/<?= e($category['slug']) ?>"><?= e($category['name']) ?></a></li>
                    <?php endforeach; ?>
                </ul>
            </div>

            <div class="footer-col">
                <h3>دسترسی سریع</h3>
                <ul>
                    <li><a href="/shop">فروشگاه</a></li>
                    <li><a href="/compatibility">جستجوی سازگاری</a></li>
                    <li><a href="/page/about">درباره ما</a></li>
                    <li><a href="/page/installation">نصب و راه‌اندازی</a></li>
                    <li><a href="/page/warranty">گارانتی</a></li>
                    <li><a href="/page/returns">شرایط مرجوعی</a></li>
                    <li><a href="/page/contact">تماس با ما</a></li>
                </ul>
            </div>

            <div class="footer-col footer-col--news">
                <h3>خبرنامه دیجی کیلومتر</h3>
                <p class="footer-text">از تخفیف‌ها و محصولات جدید زودتر از همه باخبر شوید.</p>
                <form action="/newsletter" method="post" class="newsletter-form" data-newsletter>
                    <?= csrf_field() ?>
                    <input type="email" name="email" placeholder="ایمیل شما" required aria-label="ایمیل">
                    <button class="btn btn-primary" type="submit">عضویت</button>
                </form>
                <div class="footer-social">
                    <?php if ($instagram = setting('instagram', config('social.instagram'))): ?>
                        <a href="<?= e($instagram) ?>" target="_blank" rel="noopener" aria-label="اینستاگرام">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1"/></svg>
                        </a>
                    <?php endif; ?>
                    <?php if ($telegram = setting('telegram', config('social.telegram'))): ?>
                        <a href="<?= e($telegram) ?>" target="_blank" rel="noopener" aria-label="تلگرام">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 4-3 15-6-4-3 3v-4l9-8-11 6-3-1Z"/></svg>
                        </a>
                    <?php endif; ?>
                    <a href="<?= e(config('social.whatsapp')) ?>" target="_blank" rel="noopener" aria-label="واتساپ">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z"/><path d="M9 9.5c.5 2.5 2.5 4.5 5 5"/></svg>
                    </a>
                </div>
            </div>
        </div>
    </div>

    <div class="footer-bottom">
        <div class="container-x footer-bottom-inner">
            <p>© <?= e($jalaliYear) ?> دیجی کیلومتر — تمام حقوق محفوظ است.</p>
            <div class="footer-badges">
                <span class="footer-badge">پرداخت امن</span>
                <span class="footer-badge">گارانتی اصالت کالا</span>
                <span class="footer-badge">ارسال سراسر کشور</span>
            </div>
        </div>
    </div>
</footer>
