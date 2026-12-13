<div class="container-x" style="padding:70px 0">
    <div class="empty-state">
        <span class="empty-state-icon" aria-hidden="true" style="background:var(--brand-soft);color:var(--brand)">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>
        </span>
        <h3><?= e($title) ?> — <?= fa_number((int) $status) ?></h3>
        <p><?= e($message) ?></p>
        <a href="/" class="btn btn-primary">بازگشت به صفحه اصلی</a>
    </div>
</div>
