<div class="container-x success-page">
    <div class="success-card">
        <div class="success-icon">
            <svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7"/></svg>
        </div>
        <h1>سفارش شما ثبت شد</h1>
        <p class="muted">کد سفارش خود را برای پیگیری نگه دارید.</p>

        <div class="success-grid">
            <div class="success-box"><small>کد سفارش</small><strong dir="ltr"><?= e($order['code']) ?></strong></div>
            <div class="success-box">
                <small>وضعیت پرداخت</small>
                <strong><?= e(\App\Models\Order::PAYMENT_STATUSES[$order['payment_status']] ?? $order['payment_status']) ?></strong>
            </div>
            <div class="success-box">
                <small>وضعیت سفارش</small>
                <strong><?= e(\App\Models\Order::STATUSES[$order['status']] ?? $order['status']) ?></strong>
            </div>
        </div>

        <?php if ($order['payment_status'] === 'unpaid' && $order['payment_method'] === 'online'): ?>
            <div class="test-notice mb-2">
                این سفارش هنوز پرداخت نشده است.
                <a href="/checkout/pay/<?= e($order['code']) ?>" class="section-link">پرداخت آزمایشی سفارش</a>
            </div>
        <?php elseif ($order['payment_ref']): ?>
            <p class="hint">کد پیگیری پرداخت: <span dir="ltr"><?= e($order['payment_ref']) ?></span></p>
        <?php endif; ?>

        <table class="spec-table mt-2">
            <tbody>
            <?php foreach ($items as $item): ?>
                <tr>
                    <th><?= e($item['product_name']) ?> × <?= fa_number((int) $item['quantity']) ?></th>
                    <td><?= toman($item['line_total']) ?></td>
                </tr>
            <?php endforeach; ?>
            <tr><th>هزینه ارسال</th><td><?= (int) $order['shipping_cost'] > 0 ? toman($order['shipping_cost']) : 'رایگان' ?></td></tr>
            <tr><th>مبلغ کل</th><td><strong><?= toman($order['total']) ?></strong></td></tr>
            </tbody>
        </table>

        <h3 class="mt-3" style="font-size:15px">نشانی تحویل</h3>
        <p class="muted" style="font-size:13px;line-height:2">
            <?= e($order['customer_name']) ?> — <span dir="ltr"><?= e($order['phone']) ?></span><br>
            <?= e($order['province']) ?>، <?= e($order['city']) ?> — <?= e($order['address']) ?><br>
            کد پستی: <?= e($order['postal_code']) ?>
        </p>

        <div class="mt-3" style="display:flex;gap:10px;flex-wrap:wrap">
            <a href="/account/orders/<?= e($order['code']) ?>" class="btn btn-primary">جزئیات سفارش</a>
            <a href="/shop" class="btn btn-outline">ادامه خرید</a>
        </div>
    </div>
</div>
