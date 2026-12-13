<div class="admin-grid">
    <div class="stat-card">
        <small>فروش کل (پرداخت‌شده)</small>
        <strong><?= toman($stats['sales']) ?></strong>
        <span class="trend">مجموع سفارش‌های پرداخت‌شده</span>
    </div>
    <div class="stat-card">
        <small>تعداد سفارش‌ها</small>
        <strong><?= fa_number($stats['orders']) ?></strong>
        <span class="trend">در انتظار/در حال پردازش: <?= fa_number($stats['pending_orders']) ?></span>
    </div>
    <div class="stat-card">
        <small>محصولات فعال</small>
        <strong><?= fa_number($stats['products']) ?></strong>
        <span class="trend">کم‌موجود: <?= fa_number($stats['low_stock']) ?></span>
    </div>
    <div class="stat-card">
        <small>مشتریان</small>
        <strong><?= fa_number($stats['customers']) ?></strong>
        <span class="trend">عضو خبرنامه: <?= fa_number($stats['subscribers']) ?></span>
    </div>
</div>

<div class="admin-grid admin-grid--2">
    <div class="chart-card">
        <div class="admin-card-head">
            <h2>نمودار فروش ۱۴ روز اخیر</h2>
            <span class="muted" style="font-size:12px">مبالغ به تومان</span>
        </div>
        <div class="chart-wrap"><canvas id="salesChart"></canvas></div>
        <p class="hint mt-2">
            جمع فروش دو هفته: <strong><?= toman(array_sum(array_column($salesSeries, 'total'))) ?></strong>
            — تعداد سفارش: <?= fa_number(array_sum(array_column($salesSeries, 'orders'))) ?>
        </p>
    </div>

    <div class="admin-card">
        <div class="admin-card-head">
            <h2>محصولات کم‌موجود</h2>
            <a href="/admin/products" class="section-link" style="font-size:12px">مدیریت محصولات ←</a>
        </div>
        <?php if ($lowStockProducts === []): ?>
            <p class="muted" style="font-size:13px">همه محصولات موجودی کافی دارند.</p>
        <?php else: ?>
            <table class="data-table">
                <thead><tr><th>محصول</th><th>موجودی</th></tr></thead>
                <tbody>
                <?php foreach ($lowStockProducts as $product): ?>
                    <tr>
                        <td><a href="/admin/products/<?= (int) $product['id'] ?>/edit"><?= e($product['name']) ?></a></td>
                        <td><span class="badge <?= (int) $product['stock'] === 0 ? 'badge--danger' : 'badge--warning' ?>"><?= fa_number((int) $product['stock']) ?> عدد</span></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>
    </div>
</div>

<div class="admin-card">
    <div class="admin-card-head">
        <h2>سفارش‌های اخیر</h2>
        <a href="/admin/orders" class="section-link" style="font-size:12px">همه سفارش‌ها ←</a>
    </div>
    <?php if ($recentOrders === []): ?>
        <p class="muted" style="font-size:13px">سفارشی ثبت نشده است.</p>
    <?php else: ?>
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                <tr><th>کد سفارش</th><th>مشتری</th><th>مبلغ</th><th>پرداخت</th><th>وضعیت</th><th>تاریخ</th><th></th></tr>
                </thead>
                <tbody>
                <?php foreach ($recentOrders as $order): ?>
                    <tr>
                        <td dir="ltr"><?= e($order['code']) ?></td>
                        <td><?= e($order['customer_name']) ?></td>
                        <td class="num"><?= toman($order['total']) ?></td>
                        <td>
                            <span class="badge <?= $order['payment_status'] === 'paid' ? 'badge--success' : 'badge--warning' ?>">
                                <?= e(\App\Models\Order::PAYMENT_STATUSES[$order['payment_status']] ?? $order['payment_status']) ?>
                            </span>
                        </td>
                        <td><?= e(\App\Models\Order::STATUSES[$order['status']] ?? $order['status']) ?></td>
                        <td><?= jdate($order['created_at']) ?></td>
                        <td><a class="btn btn-outline btn-sm" href="/admin/orders/<?= (int) $order['id'] ?>">مشاهده</a></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</div>

<?php if ($pendingReviews): ?>
    <div class="admin-card">
        <div class="admin-card-head">
            <h2>نظرات در انتظار تأیید</h2>
            <a href="/admin/reviews" class="section-link" style="font-size:12px">مدیریت نظرات ←</a>
        </div>
        <?php foreach ($pendingReviews as $review): ?>
            <div class="order-card">
                <div class="order-head">
                    <strong><?= e($review['author_name']) ?> — <?= e($review['product_name']) ?></strong>
                    <?= star_rating((float) $review['rating']) ?>
                </div>
                <p class="muted" style="font-size:12.5px;margin:0"><?= e(mb_substr($review['body'], 0, 160)) ?></p>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>
