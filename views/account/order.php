<div class="panel">
    <div class="panel-head">
        <h2>سفارش <span dir="ltr"><?= e($order['code']) ?></span></h2>
        <a href="/account/orders" class="section-link">بازگشت به سفارش‌ها</a>
    </div>

    <div class="order-meta mb-2">
        <span>تاریخ ثبت: <?= jdate($order['created_at'], true) ?></span>
        <span class="badge <?= $order['payment_status'] === 'paid' ? 'badge--success' : 'badge--warning' ?>">
            <?= e(\App\Models\Order::PAYMENT_STATUSES[$order['payment_status']] ?? $order['payment_status']) ?>
        </span>
        <span class="badge badge--soft"><?= e(\App\Models\Order::STATUSES[$order['status']] ?? $order['status']) ?></span>
        <?php if ($order['tracking_code']): ?><span>کد رهگیری: <span dir="ltr"><?= e($order['tracking_code']) ?></span></span><?php endif; ?>
    </div>

    <table class="data-table">
        <thead><tr><th>محصول</th><th>کد کالا</th><th>تعداد</th><th>قیمت واحد</th><th>جمع</th></tr></thead>
        <tbody>
        <?php foreach ($items as $item): ?>
            <tr>
                <td><?= e($item['product_name']) ?></td>
                <td dir="ltr"><?= e($item['sku']) ?></td>
                <td class="num"><?= fa_number((int) $item['quantity']) ?></td>
                <td class="num"><?= toman($item['unit_price']) ?></td>
                <td class="num"><?= toman($item['line_total']) ?></td>
            </tr>
        <?php endforeach; ?>
        </tbody>
    </table>

    <div class="summary-row mt-2"><span>جمع کالاها</span><strong><?= toman($order['subtotal']) ?></strong></div>
    <div class="summary-row"><span>هزینه ارسال</span><strong><?= (int) $order['shipping_cost'] > 0 ? toman($order['shipping_cost']) : 'رایگان' ?></strong></div>
    <div class="summary-row summary-total"><span>مبلغ کل</span><strong><?= toman($order['total']) ?></strong></div>

    <h3 class="mt-3" style="font-size:14px">نشانی تحویل</h3>
    <p class="muted" style="font-size:13px;line-height:2">
        <?= e($order['customer_name']) ?> — <span dir="ltr"><?= e($order['phone']) ?></span><br>
        <?= e($order['province']) ?>، <?= e($order['city']) ?> — <?= e($order['address']) ?><br>
        کد پستی: <?= e($order['postal_code']) ?>
    </p>

    <?php if ($order['note']): ?>
        <h3 class="mt-2" style="font-size:14px">توضیحات شما</h3>
        <p class="muted" style="font-size:13px"><?= nl2br(e($order['note'])) ?></p>
    <?php endif; ?>

    <?php if ($order['payment_status'] === 'unpaid' && $order['payment_method'] === 'online'): ?>
        <a href="/checkout/pay/<?= e($order['code']) ?>" class="btn btn-primary mt-2">پرداخت آزمایشی سفارش</a>
    <?php endif; ?>
</div>
