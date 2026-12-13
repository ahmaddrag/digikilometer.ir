<div class="container-x auth-page">
    <div class="auth-card">
        <div class="auth-head">
            <h1>ورود به حساب کاربری</h1>
            <p>برای پیگیری سفارش‌ها و خرید سریع‌تر وارد شوید.</p>
        </div>

        <form action="/login" method="post">
            <?= csrf_field() ?>
            <input type="hidden" name="redirect" value="<?= e($redirectTo) ?>">
            <div class="field-row">
                <label class="label" for="login-email">ایمیل</label>
                <input id="login-email" type="email" name="email" required value="<?= e(old('email')) ?>" autocomplete="email">
                <?php if ($error = error_for('email')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <div class="field-row">
                <label class="label" for="login-password">رمز عبور</label>
                <input id="login-password" type="password" name="password" required autocomplete="current-password">
                <?php if ($error = error_for('password')): ?><span class="error-text"><?= e($error) ?></span><?php endif; ?>
            </div>
            <button class="btn btn-primary btn-block" type="submit">ورود</button>
        </form>

        <p class="auth-footer">حساب کاربری ندارید؟ <a href="/register">ثبت‌نام کنید</a></p>

        <div class="auth-demo">
            <strong>حساب‌های نمونه:</strong><br>
            مدیر: <span dir="ltr">admin@digikilometer.ir</span> / <span dir="ltr">Admin@1234</span><br>
            مشتری: <span dir="ltr">demo@digikilometer.ir</span> / <span dir="ltr">Demo@1234</span>
        </div>
    </div>
</div>
