<?= component('breadcrumbs', ['items' => [
    ['label' => 'خانه', 'url' => '/'],
    ['label' => 'سبد خرید', 'url' => null],
]]) ?>

<div class="container-x">
    <div class="page-head"><h1>سبد خرید</h1></div>

    <?php if ($items === []): ?>
        <?= component('empty-state', [
            'title' => 'سبد خرید شما خالی است',
            'text' => 'هنوز محصولی به سبد خرید اضافه نکرده‌اید. از فروشگاه محصول مورد نظر خود را انتخاب کنید.',
            'actionUrl' => '/shop',
            'actionLabel' => 'شروع خرید',
        ]) ?>
    <?php else: ?>
        <div class="cart-layout">
            <div class="cart-items">
                <?php foreach ($items as $item): ?>
                    <?php $product = $item['product']; ?>
                    <div class="cart-row" data-cart-row>
                        <a class="cart-row-media" href="/product/<?= e($product['slug']) ?>">
                            <img src="<?= e(product_image($product)) ?>" alt="<?= e($product['name']) ?>" loading="lazy">
                        </a>
                        <div class="cart-row-info">
                            <strong><a href="/product/<?= e($product['slug']) ?>"><?= e($product['name']) ?></a></strong>
                            <small>کد کالا: <span dir="ltr"><?= e($product['sku']) ?></span></small>
                            <div class="summary-row" style="padding:2px 0">
                                <span>قیمت واحد: <?= toman(product_price($product)) ?></span>
                            </div>
                        </div>

                        <form action="/cart/update" method="post" data-cart-form class="qty" data-qty>
                            <?= csrf_field() ?>
                            <input type="hidden" name="product_id" value="<?= (int) $product['id'] ?>">
                            <button type="button" class="qty-btn" data-qty-step="1" aria-label="افزایش">+</button>
                            <input type="number" name="quantity" value="<?= (int) $item['quantity'] ?>" min="1"
                                   max="<?= max(1, (int) $product['stock']) ?>" aria-label="تعداد">
                            <button type="button" class="qty-btn" data-qty-step="-1" aria-label="کاهش">−</button>
                            <button type="submit" class="btn btn-outline btn-sm" style="border-radius:0">ثبت</button>
                        </form>

                        <div style="text-align:center">
                            <strong style="display:block;font-size:14px"><?= toman($item['line_total']) ?></strong>
                            <form action="/cart/remove" method="post" data-cart-form data-remove-row="1">
                                <?= csrf_field() ?>
                                <input type="hidden" name="product_id" value="<?= (int) $product['id'] ?>">
                                <button type="submit" class="cart-remove">حذف</button>
                            </form>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>

            <aside class="cart-summary">
                <h3>خلاصه سفارش</h3>
                <div class="summary-row"><span>جمع کالاها</span><strong data-cart-subtotal><?= toman($subtotal) ?></strong></div>
                <div class="summary-row"><span>هزینه ارسال</span><strong><?= $shipping > 0 ? toman($shipping) : 'رایگان' ?></strong></div>
                <?php if ($freeThreshold > 0 && $subtotal < $freeThreshold): ?>
                    <div class="summary-row">
                        <span>تا ارسال رایگان</span>
                        <strong><?= toman($freeThreshold - $subtotal) ?></strong>
                    </div>
                <?php endif; ?>
                <div class="summary-row summary-total">
                    <span>مبلغ قابل پرداخت</span>
                    <strong data-cart-total><?= toman($total) ?></strong>
                </div>
                <a href="/checkout" class="btn btn-primary btn-block">ادامه و تسویه حساب</a>
                <a href="/shop" class="btn btn-ghost btn-block">ادامه خرید</a>
                <p class="cart-note">پرداخت آنلاین در حالت آزمایشی است و مبلغی از حساب شما کسر نمی‌شود.</p>
            </aside>
        </div>
    <?php endif; ?>
</div>
