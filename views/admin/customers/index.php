<div class="admin-card">
    <div class="admin-card-head"><h2>مشتریان (<?= fa_number(count($customers)) ?>)</h2></div>
    <?php if ($customers === []): ?>
        <p class="muted" style="font-size:13px">مشتری ثبت‌نام‌شده‌ای وجود ندارد.</p>
    <?php else: ?>
        <div class="table-wrap">
            <table class="data-table">
                <thead><tr><th>نام</th><th>ایمیل</th><th>موبایل</th><th>سفارش‌ها</th><th>خرید موفق</th><th>عضویت</th><th></th></tr></thead>
                <tbody>
                <?php foreach ($customers as $customer): ?>
                    <tr>
                        <td><strong style="font-size:12.8px"><?= e($customer['name']) ?></strong></td>
                        <td dir="ltr"><?= e($customer['email']) ?></td>
                        <td dir="ltr"><?= e($customer['phone'] ?: '—') ?></td>
                        <td class="num"><?= fa_number((int) $customer['orders_count']) ?></td>
                        <td class="num"><?= toman($customer['total_spent']) ?></td>
                        <td><?= jdate($customer['created_at']) ?></td>
                        <td><a class="btn btn-dark btn-sm" href="/admin/customers/<?= (int) $customer['id'] ?>">پروفایل</a></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</div>
