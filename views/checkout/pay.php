<div class="container-x pay-page">
    <div class="pay-card">
        <h1>پرداخت سفارش <?= e($order['code']) ?></h1>
        <p class="muted">سفارش شما ثبت شد و در انتظار پرداخت است.</p>
        <div class="pay-amount"><?= toman($order['total']) ?></div>

        <div class="test-notice">
            <strong>حالت پرداخت آزمایشی:</strong>
            درگاه بانکی واقعی متصل نیست. با تأیید این مرحله، سفارش شما «پرداخت‌شده (آزمایشی)» علامت می‌خورد،
            موجودی کالا کسر می‌شود و هیچ مبلغی از حساب شما برداشت نمی‌شود.
        </div>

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

        <form action="/checkout/pay/<?= e($order['code']) ?>" method="post" class="mt-2">
            <?= csrf_field() ?>
            <button class="btn btn-primary btn-block" type="submit">تأیید پرداخت آزمایشی</button>
        </form>
        <a href="/account/orders" class="btn btn-ghost btn-block mt-1">پرداخت بعداً / مشاهده سفارش‌ها</a>
    </div>
</div>
