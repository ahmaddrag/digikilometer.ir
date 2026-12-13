<?php
$items = $items ?? [];
?>
<nav class="breadcrumbs" aria-label="مسیر صفحه">
    <ol>
        <?php foreach ($items as $item): ?>
            <li>
                <?php if (!empty($item['url'])): ?>
                    <a href="<?= e($item['url']) ?>"><?= e($item['label']) ?></a>
                <?php else: ?>
                    <span aria-current="page"><?= e($item['label']) ?></span>
                <?php endif; ?>
            </li>
        <?php endforeach; ?>
    </ol>
</nav>
