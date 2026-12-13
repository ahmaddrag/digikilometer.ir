<?php
/** شبکه محصولات — برای بارگذاری اولیه و AJAX فیلتر */
$items = $pagination['items'] ?? [];
$query = array_merge($filters ?? [], ['sort' => $sort ?? 'newest']);
?>
<?php if ($items === []): ?>
    <?= component('empty-state', [
        'title' => 'محصولی با این مشخصات پیدا نشد',
        'text' => 'فیلترها را تغییر دهید یا همه محصولات فروشگاه را ببینید.',
        'actionUrl' => '/shop',
        'actionLabel' => 'مشاهده همه محصولات',
    ]) ?>
<?php else: ?>
    <div class="product-grid">
        <?php foreach ($items as $product): ?>
            <?= component('product-card', ['product' => $product]) ?>
        <?php endforeach; ?>
    </div>
    <?= component('pagination', ['pagination' => $pagination, 'query' => $query]) ?>
<?php endif; ?>
