<div class="panel">
    <div class="panel-head">
        <h2>علاقه‌مندی‌های من</h2>
        <span class="muted" style="font-size:12px"><?= fa_number(count($products)) ?> محصول</span>
    </div>

    <?php if ($products === []): ?>
        <?= component('empty-state', [
            'title' => 'لیست علاقه‌مندی‌ها خالی است',
            'text' => 'با کلیک روی آیکون قلب در کارت محصولات، آن‌ها را اینجا ذخیره کنید.',
            'actionUrl' => '/shop',
            'actionLabel' => 'مشاهده محصولات',
        ]) ?>
    <?php else: ?>
        <div class="product-grid">
            <?php foreach ($products as $product): ?>
                <?= component('product-card', ['product' => $product, 'wishlisted' => true]) ?>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>
