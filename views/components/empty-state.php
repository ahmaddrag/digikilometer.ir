<?php
$title = $title ?? 'موردی یافت نشد';
$text = $text ?? 'در حال حاضر محتوایی برای نمایش وجود ندارد.';
$actionUrl = $actionUrl ?? '/shop';
$actionLabel = $actionLabel ?? 'مشاهده محصولات';
?>
<div class="empty-state">
    <span class="empty-state-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>
    </span>
    <h3><?= e($title) ?></h3>
    <p><?= e($text) ?></p>
    <a href="<?= e($actionUrl) ?>" class="btn btn-primary"><?= e($actionLabel) ?></a>
</div>
