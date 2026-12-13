<div class="admin-card">
    <div class="admin-card-head">
        <h2>تنظیمات فروشگاه</h2>
        <span class="badge badge--demo">مقادیر نمونه</span>
    </div>

    <form action="/admin/settings" method="post">
        <?= csrf_field() ?>
        <div class="form-grid">
            <div class="field-row">
                <label class="label" for="s-store-name">نام فروشگاه</label>
                <input id="s-store-name" name="store_name" value="<?= e($settings['store_name'] ?? '') ?>">
            </div>
            <div class="field-row">
                <label class="label" for="s-tagline">شعار فروشگاه</label>
                <input id="s-tagline" name="store_tagline" value="<?= e($settings['store_tagline'] ?? '') ?>">
            </div>
            <div class="field-row">
                <label class="label" for="s-phone">تلفن ثابت</label>
                <input id="s-phone" name="phone" dir="ltr" value="<?= e($settings['phone'] ?? '') ?>">
            </div>
            <div class="field-row">
                <label class="label" for="s-mobile">موبایل</label>
                <input id="s-mobile" name="mobile" dir="ltr" value="<?= e($settings['mobile'] ?? '') ?>">
            </div>
            <div class="field-row">
                <label class="label" for="s-email">ایمیل</label>
                <input id="s-email" name="email" dir="ltr" value="<?= e($settings['email'] ?? '') ?>">
            </div>
            <div class="field-row">
                <label class="label" for="s-threshold">سقف ارسال رایگان (تومان)</label>
                <input id="s-threshold" name="free_shipping_threshold" inputmode="numeric" value="<?= e($settings['free_shipping_threshold'] ?? '5000000') ?>">
            </div>
            <div class="field-row full">
                <label class="label" for="s-address">نشانی</label>
                <textarea id="s-address" name="address" style="min-height:70px"><?= e($settings['address'] ?? '') ?></textarea>
            </div>
            <div class="field-row">
                <label class="label" for="s-instagram">اینستاگرام</label>
                <input id="s-instagram" name="instagram" dir="ltr" value="<?= e($settings['instagram'] ?? '') ?>">
            </div>
            <div class="field-row">
                <label class="label" for="s-telegram">تلگرام</label>
                <input id="s-telegram" name="telegram" dir="ltr" value="<?= e($settings['telegram'] ?? '') ?>">
            </div>
            <div class="field-row full">
                <label class="label" for="s-announcement">متن نوار اعلان بالای سایت</label>
                <input id="s-announcement" name="announcement" value="<?= e($settings['announcement'] ?? '') ?>">
            </div>
        </div>

        <div class="test-notice mt-2">
            درگاه پرداخت: حالت آزمایشی فعال است. برای اتصال واقعی، مرچنت‌کد زرین‌پال را در متغیرهای محیطی
            <span dir="ltr">ZARINPAL_MERCHANT_ID</span> تنظیم کنید.
        </div>

        <div class="admin-form-actions mt-2">
            <button class="btn btn-primary" type="submit">ذخیره تنظیمات</button>
        </div>
    </form>
</div>
