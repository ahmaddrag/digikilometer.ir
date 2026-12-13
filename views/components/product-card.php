<?php
/** کارت محصول — $product و اختیاری $wishlisted */
$product = $product ?? [];
$wishlisted = $wishlisted ?? in_array((int) ($product['id'] ?? 0), wishlist_ids(), true);
$discount = discount_percent($product);
$available = (int) ($product['stock'] ?? 0) > 0;
?>
<article class="product-card">
    <a href="/product/<?= e($product['slug']) ?>" class="product-card-media">
        <img src="<?= e(product_image($product)) ?>" alt="<?= e($product['name']) ?>" loading="lazy" width="400" height="300">
        <?php if ($discount > 0): ?>
            <span class="badge badge--discount"><?= fa_number($discount) ?>٪ تخفیف</span>
        <?php endif; ?>
        <?php if (!$available): ?>
            <span class="badge badge--muted">ناموجود</span>
        <?php elseif (!empty($product['is_bestseller'])): ?>
            <span class="badge badge--dark">پرفروش</span>
        <?php endif; ?>
    </a>

    <?php if (auth_user()): ?>
        <button class="product-wish <?= $wishlisted ? 'is-active' : '' ?>" data-wishlist="<?= (int) $product['id'] ?>"
                aria-label="افزودن به علاقه‌مندی‌ها" aria-pressed="<?= $wishlisted ? 'true' : 'false' ?>">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.7C19 15.7 12 20 12 20Z"/></svg>
        </button>
    <?php endif; ?>

    <div class="product-card-body">
        <?php if (!empty($product['category_name'])): ?>
            <span class="product-card-cat"><?= e($product['category_name']) ?></span>
        <?php endif; ?>
        <h3 class="product-card-title">
            <a href="/product/<?= e($product['slug']) ?>"><?= e($product['name']) ?></a>
        </h3>
        <div class="product-card-rating">
            <?= star_rating((float) $product['rating']) ?>
            <span class="product-card-rating-count">(<?= fa_number((int) $product['reviews_count']) ?> نظر)</span>
        </div>
        <div class="product-card-price">
            <?php if ($discount > 0): ?>
                <span class="price-old"><?= toman($product['price']) ?></span>
            <?php endif; ?>
            <span class="price-now"><?= toman(product_price($product)) ?></span>
        </div>
        <form action="/cart/add" method="post" class="product-card-actions" data-add-to-cart>
            <?= csrf_field() ?>
            <input type="hidden" name="product_id" value="<?= (int) $product['id'] ?>">
            <input type="hidden" name="quantity" value="1">
            <button class="btn btn-primary btn-sm btn-block" type="submit" <?= $available ? '' : 'disabled' ?>>
                <?= $available ? 'افزودن به سبد' : 'ناموجود' ?>
            </button>
        </form>
    </div>
</article>
