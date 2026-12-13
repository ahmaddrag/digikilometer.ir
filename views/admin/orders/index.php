<div class="admin-card">
    <div class="admin-card-head">
        <h2>سفارش‌ها (<?= fa_number(count($orders)) ?>)</h2>
        <div class="admin-toolbar">
            <form action="/admin/orders" method="get">
                <input type="search" name="q" placeholder="کد سفارش، نام یا موبایل…" value="<?= e($query) ?>">
                <input type="hidden" name="status" value="<?= e($status) ?>">
                <button class="btn btn-outline" type="submit">جستجو</button>
            </form>
        </div>
    </div>

    <div class="chip-filter mb-2">
        <a href="/admin/orders" class="<?= $status === '' ? 'is-active' : '' ?>">همه</a>
        <?php foreach ($statuses as $key => $label): ?>
            <a href="/admin/orders?status=<?= e($key) ?>" class="<?= $status === $key ? 'is-active' : '' ?>"><?= e($label) ?></a>
        <?php endforeach; ?>
    </div>

    <?php if ($orders === []): ?>
        <p class="muted" style="font-size:13px">سفارشی با این مشخصات یافت نشد.</p>
    <?php else: ?>
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                <tr><th>کد</th><th>مشتری</th><th>مبلغ</th><th>پرداخت</th><th>وضعیت</th><th>تاریخ</th><th></th></tr>
                </thead>
                <tbody>
                <?php foreach ($orders as $order): ?>
                    <tr>
                        <td dir="ltr"><?= e($order['code']) ?></td>
                        <td>
                            <strong style="font-size:12.8px"><?= e($order['customer_name']) ?></strong>
                            <small class="muted" style="display:block" dir="ltr"><?= e($order['phone']) ?></small>
                        </td>
                        <td class="num"><?= toman($order['total']) ?></td>
                        <td>
                            <span class="badge <?= $order['payment_status'] === 'paid' ? 'badge--success' : 'badge--warning' ?>">
                                <?= e($paymentStatuses[$order['payment_status']] ?? $order['payment_status']) ?>
                            </span>
                        </td>
                        <td><?= e($statuses[$order['status']] ?? $order['status']) ?></td>
                        <td><?= jdate($order['created_at']) ?></td>
                        <td><a class="btn btn-dark btn-sm" href="/admin/orders/<?= (int) $order['id'] ?>">جزئیات</a></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</div>
