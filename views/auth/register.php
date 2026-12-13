<div class="container-x auth-page">
    <div class="auth-card">
        <div class="auth-head">
            <h1>ساخت حساب کاربری</h1>
            <p>با ثبت‌نام، سفارش‌ها و علاقه‌مندی‌های خود را مدیریت کنید.</p>
        </div>

        <form action="/register" method="post">
            <?= csrf_field() ?>
            <div class="field-row">
                <label class="label" for="reg-name">نام و نام خانوادگی</label>
                <input id="reg-name" name="name" required value="<?= e(old('name')) ?>">
                <?php if ($error = error_for('name')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row">
                <label class="label" for="reg-email">ایمیل</label>
                <input id="reg-email" type="email" name="email" required value="<?= e(old('email')) ?>" autocomplete="email">
                <?php if ($error = error_for('email')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row">
                <label class="label" for="reg-phone">شماره موبایل</label>
                <input id="reg-phone" name="phone" inputmode="numeric" placeholder="09xxxxxxxxx" required value="<?= e(old('phone')) ?>">
                <?php if ($error = error_for('phone')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row">
                <label class="label" for="reg-password">رمز عبور</label>
                <input id="reg-password" type="password" name="password" required minlength="6" autocomplete="new-password">
                <?php if ($error = error_for('password')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row">
                <label class="label" for="reg-password2">تکرار رمز عبور</label>
                <input id="reg-password2" type="password" name="password_confirmation" required minlength="6" autocomplete="new-password">
            </div>
            <button class="btn btn-primary btn-block" type="submit">ثبت‌نام</button>
        </form>

        <p class="auth-footer">قبلاً ثبت‌نام کرده‌اید؟ <a href="/login">ورود</a></p>
    </div>
</div>
