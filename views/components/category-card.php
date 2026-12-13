<?php
$category = $category ?? [];
?>
<a href="/category/<?= e($category['slug'] ?? '') ?>" class="category-card">
    <span class="category-card-media">
        <img src="<?= e($category['image'] ?: '/images/product-1.jpg') ?>" alt="<?= e($category['name'] ?? '') ?>" loading="lazy" width="200" height="140">
    </span>
    <span class="category-card-body">
        <strong><?= e($category['name'] ?? '') ?></strong>
        <small><?= fa_number((int) ($category['products_count'] ?? 0)) ?> محصول</small>
    </span>
</a>
