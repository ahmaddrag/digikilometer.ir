<?= component('breadcrumbs', ['items' => $breadcrumbs]) ?>

<div class="container-x">
    <div class="page-head"><h1><?= e($page['title']) ?></h1></div>

    <div class="panel" style="line-height:2;font-size:14px">
        <?= $page['body'] ?>

        <?php if ($slug === 'contact'): ?>
            <div class="form-grid mt-3">
                <div class="info-block">
                    <strong>تلفن:</strong> <span dir="ltr"><?= e(setting('phone', config('phone'))) ?></span><br>
                    <strong>ایمیل:</strong> <span dir="ltr"><?= e(setting('email', config('email'))) ?></span><br>
                    <strong>نشانی:</strong> <?= e(setting('address', config('address'))) ?><br>
                    <strong>ساعت کاری:</strong> <?= e(config('working_hours')) ?>
                </div>
            </div>

            <form action="/contact" method="post" class="mt-3">
                <?= csrf_field() ?>
                <div class="form-grid">
                    <div class="field-row">
                        <label class="label" for="contact-name">نام شما</label>
                        <input id="contact-name" name="name" required value="<?= e(old('name', auth_user()['name'] ?? '')) ?>">
                        <?php if ($error = error_for('name')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row">
                        <label class="label" for="contact-email">ایمیل</label>
                        <input id="contact-email" type="email" name="email" required value="<?= e(old('email', auth_user()['email'] ?? '')) ?>">
                        <?php if ($error = error_for('email')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                    <div class="field-row full">
                        <label class="label" for="contact-message">پیام</label>
                        <textarea id="contact-message" name="message" required><?= e(old('message')) ?></textarea>
                        <?php if ($error = error_for('message')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
                    </div>
                </div>
                <button class="btn btn-primary mt-2" type="submit">ارسال پیام</button>
            </form>
        <?php endif; ?>
    </div>
</div>
