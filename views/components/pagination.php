<?php
/** صفحه‌بندی — $pagination، $query (پارامترهای فعلی) */
$pagination = $pagination ?? ['page' => 1, 'last_page' => 1];
$query = $query ?? [];
$current = (int) $pagination['page'];
$last = max(1, (int) $pagination['last_page']);
if ($last <= 1) {
    return;
}
$buildUrl = static function (int $page) use ($query): string {
    $query['page'] = $page;
    return '/shop?' . http_build_query($query);
};
$pages = [];
for ($i = 1; $i <= $last; $i++) {
    if ($i === 1 || $i === $last || abs($i - $current) <= 2) {
        $pages[] = $i;
    }
}
?>
<nav class="pagination" aria-label="صفحه‌بندی محصولات">
    <?php if ($current > 1): ?>
        <a class="pagination-link" href="<?= e($buildUrl($current - 1)) ?>" rel="prev">قبلی</a>
    <?php endif; ?>

    <?php $previous = 0; foreach ($pages as $page): ?>
        <?php if ($previous && $page - $previous > 1): ?>
            <span class="pagination-gap">…</span>
        <?php endif; ?>
        <a class="pagination-link <?= $page === $current ? 'is-active' : '' ?>"
           href="<?= e($buildUrl($page)) ?>" <?= $page === $current ? 'aria-current="page"' : '' ?>>
            <?= fa_number($page) ?>
        </a>
        <?php $previous = $page; endforeach; ?>

    <?php if ($current < $last): ?>
        <a class="pagination-link" href="<?= e($buildUrl($current + 1)) ?>" rel="next">بعدی</a>
    <?php endif; ?>
</nav>
