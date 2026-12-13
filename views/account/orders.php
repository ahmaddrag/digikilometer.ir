<div class="panel">
    <div class="panel-head">
        <h2>سفارش‌های من</h2>
        <span class="muted" style="font-size:12px"><?= fa_number(count($orders)) ?> سفارش</span>
    </div>

    <?php if ($orders === []): ?>
        <?= component('empty-state', [
            'title' => 'هنوز سفارشی ندارید',
            'text' => 'پس از ثبت سفارش، وضعیت آن در این بخش نمایش داده می‌شود.',
            'actionUrl' => '/shop',
            'actionLabel' => 'مشاهده محصولات',
        ]) ?>
    <?php else: ?>
        <?php foreach ($orders as $order): ?>
            <div class="order-card">
                <div class="order-head">
                    <strong dir="ltr"><?= e($order['code']) ?></strong>
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                        <span class="badge <?= $order['payment_status'] === 'paid' ? 'badge--success' : 'badge--warning' ?>">
                            <?= e(\App\Models\Order::PAYMENT_STATUSES[$order['payment_status']] ?? $order['payment_status']) ?>
                        </span>
                        <span class="badge <?= $order['status'] === 'delivered' ? 'badge--success' : ($order['status'] === 'cancelled' ? 'badge--danger' : 'badge--soft') ?>">
                            <?= e(\App\Models\Order::STATUSES[$order['status']] ?? $order['status']) ?>
                        </span>
                    </div>
                </div>
                <div class="order-meta">
                    <span>تاریخ: <?= jdate($order['created_at'], true) ?></span>
                    <span>مبلغ: <?= toman($order['total']) ?></span>
                    <?php if ($order['tracking_code']): ?>
                        <span>رهگیری: <span dir="ltr"><?= e($order['tracking_code']) ?></span></span>
                    <?php endif; ?>
                    <a href="/account/orders/<?= e($order['code']) ?>" class="section-link">جزئیات سفارش ←</a>
                </div>
            </div>
        <?php endforeach; ?>
    <?php endif; ?>
</div>
