<div class="admin-card">
    <div class="admin-card-head"><h2>اعضای خبرنامه (<?= fa_number(count($subscribers)) ?>)</h2></div>
    <?php if ($subscribers === []): ?>
        <p class="muted" style="font-size:13px">هنوز عضوی در خبرنامه ثبت نشده است.</p>
    <?php else: ?>
        <div class="table-wrap">
            <table class="data-table">
                <thead><tr><th>ایمیل</th><th>تاریخ عضویت</th><th>وضعیت</th><th></th></tr></thead>
                <tbody>
                <?php foreach ($subscribers as $subscriber): ?>
                    <tr>
                        <td dir="ltr"><?= e($subscriber['email']) ?></td>
                        <td><?= jdate($subscriber['created_at']) ?></td>
                        <td><?= (int) $subscriber['is_active'] ? '<span class="badge badge--success">فعال</span>' : '<span class="badge badge--danger">غیرفعال</span>' ?></td>
                        <td>
                            <form action="/admin/subscribers/<?= (int) $subscriber['id'] ?>/delete" method="post"
                                  onsubmit="return confirm('این ایمیل حذف شود؟')">
                                <?= csrf_field() ?>
                                <button class="btn btn-ghost btn-sm" type="submit">حذف</button>
                            </form>
                        </td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</div>
