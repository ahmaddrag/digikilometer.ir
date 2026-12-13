<div class="admin-grid admin-grid--2">
    <div class="admin-card">
        <div class="admin-card-head"><h2>سفارش‌های مشتری</h2></div>
        <?php if ($orders === []): ?>
            <p class="muted" style="font-size:13px">این مشتری سفارشی ثبت نکرده است.</p>
        <?php else: ?>
            <table class="data-table">
                <thead><tr><th>کد</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th><th></th></tr></thead>
                <tbody>
                <?php foreach ($orders as $order): ?>
                    <tr>
                        <td dir="ltr"><?= e($order['code']) ?></td>
                        <td class="num"><?= toman($order['total']) ?></td>
                        <td><?= e(\App\Models\Order::STATUSES[$order['status']] ?? $order['status']) ?></td>
                        <td><?= jdate($order['created_at']) ?></td>
                        <td><a class="btn btn-outline btn-sm" href="/admin/orders/<?= (int) $order['id'] ?>">مشاهده</a></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        <?php endif; ?>
    </div>

    <div class="admin-card">
        <div class="admin-card-head"><h2>اطلاعات مشتری</h2></div>
        <p style="font-size:13px;line-height:2">
            <strong><?= e($customer['name']) ?></strong><br>
            <span dir="ltr"><?= e($customer['email']) ?></span><br>
            <span dir="ltr"><?= e($customer['phone'] ?: '—') ?></span><br>
            عضویت: <?= jdate($customer['created_at']) ?>
        </p>

        <h3 class="mt-3" style="font-size:14px">نشانی‌ها</h3>
        <?php if ($addresses === []): ?>
            <p class="muted" style="font-size:13px">نشانی ثبت نشده است.</p>
        <?php else: ?>
            <?php foreach ($addresses as $address): ?>
                <div class="order-card">
                    <strong style="font-size:13px"><?= e($address['title']) ?></strong>
                    <p class="muted" style="font-size:12.5px;margin:4px 0 0">
                        <?= e($address['receiver_name']) ?> — <span dir="ltr"><?= e($address['phone']) ?></span><br>
                        <?= e($address['province']) ?>، <?= e($address['city']) ?> — <?= e($address['address']) ?>
                    </p>
                </div>
            <?php endforeach; ?>
        <?php endif; ?>
    </div>
</div>
