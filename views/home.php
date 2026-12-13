<?php
/** صفحه اصلی — همه داده‌ها از کنترلر و دیتابیس */
?>
<?php if (!empty($slides)): ?>
    <section class="hero" data-slider aria-label="پیشنهادهای ویژه دیجی کیلومتر">
        <div class="hero-slides">
            <?php foreach ($slides as $index => $slide): ?>
                <article class="hero-slide <?= $index === 0 ? 'is-active' : '' ?>" data-slide
                         style="background-image:url('<?= e($slide['image']) ?>')">
                    <div class="container-x">
                        <div class="hero-content">
                            <?php if (!empty($slide['badge'])): ?>
                                <span class="hero-badge"><?= e($slide['badge']) ?></span>
                            <?php endif; ?>
                            <h1><?= e($slide['title']) ?></h1>
                            <p><?= e($slide['subtitle']) ?></p>
                            <div class="hero-actions">
                                <a href="<?= e($slide['link'] ?: '/shop') ?>" class="btn btn-primary"><?= e($slide['button_text']) ?></a>
                                <?php if (trim((string) $slide['button_text']) !== 'جستجوی سازگاری خودرو'): ?>
                                    <a href="/compatibility" class="btn btn-ghost-light">جستجوی سازگاری خودرو</a>
                                <?php endif; ?>
                            </div>
                        </div>
                    </div>
                </article>
            <?php endforeach; ?>
        </div>
        <button class="hero-arrow hero-arrow--prev" type="button" data-slider-prev aria-label="اسلاید قبلی">›</button>
        <button class="hero-arrow hero-arrow--next" type="button" data-slider-next aria-label="اسلاید بعدی">‹</button>
        <div class="hero-dots" data-slider-dots></div>
    </section>
<?php endif; ?>

<div class="container-x">
    <div class="benefits">
        <div class="benefit">
            <span class="benefit-icon"><svg viewBox="0 0 24 24"><path d="M3 7h13v10H3zM16 10h3l2 3v4h-5"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg></span>
            <div><strong>ارسال سراسر کشور</strong><small>پست پیشتاز و تیپاکس</small></div>
        </div>
        <div class="benefit">
            <span class="benefit-icon"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z"/><path d="m9 12 2 2 4-4"/></svg></span>
            <div><strong>گارانتی تا ۱۸ ماه</strong><small>تعویض قطعه معیوب</small></div>
        </div>
        <div class="benefit">
            <span class="benefit-icon"><svg viewBox="0 0 24 24"><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7H14a3.5 3.5 0 0 1 0 7H6"/></svg></span>
            <div><strong>پرداخت امن</strong><small>درگاه و پرداخت در محل</small></div>
        </div>
        <div class="benefit">
            <span class="benefit-icon"><svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H8l-4 3V6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2Z"/></svg></span>
            <div><strong>پشتیبانی تخصصی</strong><small>مشاوره فنی واقعی</small></div>
        </div>
    </div>
</div>

<?php if (!empty($categories)): ?>
    <section class="section">
        <div class="container-x">
            <div class="section-head">
                <div>
                    <h2>دسته‌بندی محصولات</h2>
                    <p>کلاستر و صفحه کیلومتر مناسب خودرو خود را پیدا کنید</p>
                </div>
                <a href="/shop" class="section-link">مشاهده همه محصولات ←</a>
            </div>
            <div class="category-grid">
                <?php foreach ($categories as $category): ?>
                    <?= component('category-card', ['category' => $category]) ?>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
<?php endif; ?>

<?php if (!empty($bestsellers)): ?>
    <section class="section section--surface">
        <div class="container-x">
            <div class="section-head">
                <div>
                    <h2>پرفروش‌ترین کلاسترها</h2>
                    <p>انتخاب مشتریان دیجی کیلومتر در ماه‌های گذشته</p>
                </div>
                <a href="/shop?sort=popular" class="section-link">همه پرفروش‌ها ←</a>
            </div>
            <div class="product-grid">
                <?php foreach ($bestsellers as $product): ?>
                    <?= component('product-card', ['product' => $product]) ?>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
<?php endif; ?>

<?php if (!empty($banners)): ?>
    <?php $banner = $banners[0]; ?>
    <section class="section section--tight">
        <div class="container-x">
            <div class="promo">
                <div class="promo-media"><img src="<?= e($banner['image']) ?>" alt="<?= e($banner['title']) ?>" loading="lazy"></div>
                <div class="promo-content">
                    <h2><?= e($banner['title']) ?></h2>
                    <p><?= e($banner['subtitle']) ?></p>
                    <a href="<?= e($banner['link'] ?: '/shop') ?>" class="btn btn-primary">بیشتر بدانید</a>
                </div>
            </div>
        </div>
    </section>
<?php endif; ?>

<?php if (!empty($latest)): ?>
    <section class="section">
        <div class="container-x">
            <div class="section-head">
                <div>
                    <h2>جدیدترین محصولات</h2>
                    <p>تازه‌ترین کلاسترهای رسیده به فروشگاه</p>
                </div>
                <a href="/shop?sort=newest" class="section-link">همه جدیدها ←</a>
            </div>
            <div class="product-grid">
                <?php foreach ($latest as $product): ?>
                    <?= component('product-card', ['product' => $product]) ?>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
<?php endif; ?>

<?php if (!empty($onSale)): ?>
    <section class="section section--surface">
        <div class="container-x">
            <div class="section-head">
                <div>
                    <h2>پیشنهادهای تخفیف‌دار</h2>
                    <p>محصولات با بیشترین تخفیف این هفته</p>
                </div>
                <a href="/shop?on_sale=1" class="section-link">همه تخفیف‌ها ←</a>
            </div>
            <div class="product-grid">
                <?php foreach ($onSale as $product): ?>
                    <?= component('product-card', ['product' => $product]) ?>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
<?php endif; ?>

<section class="section">
    <div class="container-x">
        <div class="compat-cta">
            <div>
                <h2>کلاستر سازگار با خودرو شما را پیدا کنید</h2>
                <p>برند، مدل و سال تولید خودرو را انتخاب کنید تا فقط محصولات سازگار را ببینید.</p>
            </div>
            <form class="compat-form" action="/compatibility/results" method="get" data-vehicle-form>
                <select name="brand" data-vehicle-brand aria-label="برند خودرو">
                    <option value="">برند خودرو</option>
                    <?php foreach ($vehicleBrands as $brand): ?>
                        <option value="<?= (int) $brand['id'] ?>"><?= e($brand['name']) ?></option>
                    <?php endforeach; ?>
                </select>
                <select name="model" data-vehicle-model aria-label="مدل خودرو" required>
                    <option value="">انتخاب مدل خودرو</option>
                </select>
                <select name="year" data-vehicle-year aria-label="سال تولید">
                    <option value="">سال تولید</option>
                </select>
                <button class="btn btn-primary" type="submit">جستجوی سازگاری</button>
            </form>
        </div>
    </div>
</section>

<?php if (!empty($brands)): ?>
    <section class="section--tight">
        <div class="container-x">
            <div class="brand-strip">
                <?php foreach ($brands as $brand): ?>
                    <a class="brand-chip" href="/shop?brand=<?= e($brand['slug']) ?>"><?= e($brand['name']) ?></a>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
<?php endif; ?>

<?php if (!empty($recentReviews)): ?>
    <section class="section">
        <div class="container-x">
            <div class="section-head">
                <div>
                    <h2>نظر مشتریان دیجی کیلومتر</h2>
                    <p>تجربه واقعی خریداران محصولات ما</p>
                </div>
            </div>
            <div class="review-strip">
                <?php foreach ($recentReviews as $review): ?>
                    <article class="review-card">
                        <div class="review-card-head">
                            <strong><?= e($review['author_name']) ?></strong>
                            <?= star_rating((float) $review['rating']) ?>
                        </div>
                        <p><?= e(mb_substr($review['body'], 0, 180)) ?></p>
                        <div class="review-card-meta">
                            <span><?= e($review['title'] ?: 'خرید تأییدشده') ?></span>
                            <span>•</span>
                            <a href="/product/<?= e($review['product_slug']) ?>"><?= e($review['product_name']) ?></a>
                        </div>
                    </article>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
<?php endif; ?>

<?php if (!empty($bottomBanner)): ?>
    <section class="section section--tight">
        <div class="container-x">
            <div class="promo" style="min-height:200px">
                <div class="promo-media"><img src="<?= e($bottomBanner['image']) ?>" alt="<?= e($bottomBanner['title']) ?>" loading="lazy"></div>
                <div class="promo-content">
                    <h2><?= e($bottomBanner['title']) ?></h2>
                    <p><?= e($bottomBanner['subtitle']) ?></p>
                    <a href="<?= e($bottomBanner['link'] ?: '/shop') ?>" class="btn btn-ghost-light">مشاهده شرایط</a>
                </div>
            </div>
        </div>
    </section>
<?php endif; ?>
