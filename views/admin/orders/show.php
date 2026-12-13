<div class="admin-grid admin-grid--2">
    <div class="admin-card">
        <div class="admin-card-head">
            <h2>سفارش <span dir="ltr"><?= e($order['code']) ?></span></h2>
            <a href="/admin/orders" class="section-link" style="font-size:12px">بازگشت ←</a>
        </div>

        <div class="order-meta mb-2">
            <span>ثبت: <?= jdate($order['created_at'], true) ?></span>
            <span class="badge <?= $order['payment_status'] === 'paid' ? 'badge--success' : 'badge--warning' ?>">
                <?= e($paymentStatuses[$order['payment_status']] ?? $order['payment_status']) ?>
            </span>
            <span class="badge badge--soft"><?= e($statuses[$order['status']] ?? $order['status']) ?></span>
        </div>

        <table class="data-table">
            <thead><tr><th>محصول</th><th>SKU</th><th>تعداد</th><th>قیمت واحد</th><th>جمع</th></tr></thead>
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
        <div class="summary-row"><span>ارسال</span><strong><?= (int) $order['shipping_cost'] > 0 ? toman($order['shipping_cost']) : 'رایگان' ?></strong></div>
        <div class="summary-row summary-total"><span>مبلغ کل</span><strong><?= toman($order['total']) ?></strong></div>

        <h3 class="mt-3" style="font-size:14px">اطلاعات گیرنده</h3>
        <p class="muted" style="font-size:13px;line-height:2">
            <?= e($order['customer_name']) ?> — <span dir="ltr"><?= e($order['phone']) ?></span>
            <?php if ($order['email']): ?> — <span dir="ltr"><?= e($order['email']) ?></span><?php endif; ?><br>
            <?= e($order['province']) ?>، <?= e($order['city']) ?> — <?= e($order['address']) ?><br>
            کد پستی: <?= e($order['postal_code']) ?>
        </p>

        <?php if ($order['note']): ?>
            <h3 class="mt-2" style="font-size:14px">توضیح مشتری</h3>
            <p class="muted" style="font-size:13px"><?= nl2br(e($order['note'])) ?></p>
        <?php endif; ?>

        <?php if ($order['payment_ref']): ?>
            <p class="hint">کد پیگیری پرداخت: <span dir="ltr"><?= e($order['payment_ref']) ?></span></p>
        <?php endif; ?>
    </div>

    <div>
        <div class="admin-card mb-2">
            <div class="admin-card-head"><h2>به‌روزرسانی سفارش</h2></div>
            <form action="/admin/orders/<?= (int) $order['id'] ?>/status" method="post">
                <?= csrf_field() ?>
                <div class="field-row mb-2">
                    <label class="label" for="order-status">وضعیت سفارش</label>
                    <select id="order-status" name="status">
                        <?php foreach ($statuses as $key => $label): ?>
                            <option value="<?= e($key) ?>" <?= $order['status'] === $key ? 'selected' : '' ?>><?= e($label) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field-row mb-2">
                    <label class="label" for="order-payment">وضعیت پرداخت</label>
                    <select id="order-payment" name="payment_status">
                        <?php foreach ($paymentStatuses as $key => $label): ?>
                            <option value="<?= e($key) ?>" <?= $order['payment_status'] === $key ? 'selected' : '' ?>><?= e($label) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="field-row mb-2">
                    <label class="label" for="order-tracking">کد رهگیری پستی</label>
                    <input id="order-tracking" name="tracking_code" dir="ltr" value="<?= e($order['tracking_code']) ?>">
                </div>
                <div class="field-row mb-2">
                    <label class="label" for="order-note">یادداشت داخلی</label>
                    <textarea id="order-note" name="admin_note" style="min-height:80px"><?= e($order['admin_note']) ?></textarea>
                </div>
                <button class="btn btn-primary btn-block" type="submit">ذخیره تغییرات</button>
                <p class="hint">با انتخاب وضعیت «لغو شده»، موجودی محصولات به انبار بازمی‌گردد.</p>
            </form>
        </div>

        <?php if ($customer): ?>
            <div class="admin-card">
                <div class="admin-card-head"><h2>مشتری</h2></div>
                <p style="font-size:13px;line-height:2">
                    <strong><?= e($customer['name']) ?></strong><br>
                    <span dir="ltr"><?= e($customer['email']) ?></span><br>
                    <span dir="ltr"><?= e($customer['phone']) ?></span>
                </p>
                <a href="/admin/customers/<?= (int) $customer['id'] ?>" class="btn btn-outline btn-sm">پروفایل مشتری</a>
            </div>
        <?php endif; ?>
    </div>
</div>
