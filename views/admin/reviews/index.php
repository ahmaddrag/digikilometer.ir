<div class="admin-card">
    <div class="admin-card-head">
        <h2>نظرات کاربران</h2>
        <div class="chip-filter">
            <a href="/admin/reviews" class="<?= $status === '' ? 'is-active' : '' ?>">همه</a>
            <a href="/admin/reviews?status=pending" class="<?= $status === 'pending' ? 'is-active' : '' ?>">در انتظار (<?= fa_number($counts['pending']) ?>)</a>
            <a href="/admin/reviews?status=approved" class="<?= $status === 'approved' ? 'is-active' : '' ?>">تأییدشده (<?= fa_number($counts['approved']) ?>)</a>
            <a href="/admin/reviews?status=rejected" class="<?= $status === 'rejected' ? 'is-active' : '' ?>">رد‌شده (<?= fa_number($counts['rejected']) ?>)</a>
        </div>
    </div>

    <?php if ($reviews === []): ?>
        <p class="muted" style="font-size:13px">نظری با این وضعیت وجود ندارد.</p>
    <?php else: ?>
        <?php foreach ($reviews as $review): ?>
            <div class="order-card">
                <div class="order-head">
                    <div>
                        <strong><?= e($review['author_name']) ?></strong>
                        <small class="muted"> — <?= e($review['product_name']) ?></small>
                    </div>
                    <div style="display:flex;gap:8px;align-items:center">
                        <?= star_rating((float) $review['rating']) ?>
                        <span class="badge <?= $review['status'] === 'approved' ? 'badge--success' : ($review['status'] === 'pending' ? 'badge--warning' : 'badge--danger') ?>">
                            <?= $review['status'] === 'approved' ? 'تأییدشده' : ($review['status'] === 'pending' ? 'در انتظار' : 'رد‌شده') ?>
                        </span>
                    </div>
                </div>
                <?php if ($review['title']): ?><strong style="font-size:13px"><?= e($review['title']) ?></strong><?php endif; ?>
                <p class="muted" style="font-size:12.8px;line-height:1.9;margin:4px 0"><?= nl2br(e($review['body'])) ?></p>
                <div class="order-meta mb-2">
                    <span><?= jdate($review['created_at'], true) ?></span>
                    <a href="/product/<?= e($review['product_slug']) ?>#reviews" target="_blank" rel="noopener">مشاهده محصول</a>
                </div>
                <div class="table-actions">
                    <?php if ($review['status'] !== 'approved'): ?>
                        <form action="/admin/reviews/<?= (int) $review['id'] ?>/approve" method="post">
                            <?= csrf_field() ?>
                            <button class="btn btn-primary btn-sm" type="submit">تأیید و انتشار</button>
                        </form>
                    <?php endif; ?>
                    <?php if ($review['status'] !== 'rejected'): ?>
                        <form action="/admin/reviews/<?= (int) $review['id'] ?>/reject" method="post">
                            <?= csrf_field() ?>
                            <button class="btn btn-outline btn-sm" type="submit">رد کردن</button>
                        </form>
                    <?php endif; ?>
                    <form action="/admin/reviews/<?= (int) $review['id'] ?>/delete" method="post"
                          onsubmit="return confirm('این نظر حذف شود؟')">
                        <?= csrf_field() ?>
                        <button class="btn btn-ghost btn-sm" type="submit">حذف</button>
                    </form>
                </div>
            </div>
        <?php endforeach; ?>
    <?php endif; ?>
</div>
