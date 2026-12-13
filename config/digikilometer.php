<?php
/**
 * تنظیمات فروشگاه دیجی کیلومتر — تنها منبع مقادیر ثابت فروشگاه.
 * هیچ داده محصولی در این فایل نیست؛ همه از دیتابیس خوانده می‌شود.
 */
return [
    'name' => 'دیجی کیلومتر',
    'name_en' => 'Digi Kilometer',
    'tagline' => 'مرجع تخصصی کلاستر و صفحه کیلومتر دیجیتال',
    'description' => 'فروشگاه تخصصی کلاستر دیجیتال، صفحه کیلومتر و نمایشگر LCD خودروهای ایرانی و خارجی با گارانتی و نصب تخصصی.',

    'phone' => '۰۲۱-۹۱۰۰۲۲۳۳',
    'phone_raw' => '02191002233',
    'mobile' => '۰۹۱۲۳۴۵۶۷۸۹',
    'email' => 'info@digikilometer.ir',
    'address' => 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۴۵، طبقه دوم',
    'working_hours' => 'شنبه تا پنجشنبه، ۹ صبح تا ۱۸',
    'social' => [
        'instagram' => 'https://instagram.com/digikilometer',
        'telegram' => 'https://t.me/digikilometer',
        'whatsapp' => 'https://wa.me/989123456789',
    ],

    'shipping' => [
        'cost' => 45000,
        'free_threshold' => 5000000,
        'methods' => [
            'post' => ['label' => 'پست پیشتاز', 'cost' => 45000, 'days' => '۳ تا ۵ روز کاری'],
            'tipax' => ['label' => 'تیپاکس (پس‌کرایه)', 'cost' => 0, 'days' => '۲ تا ۴ روز کاری'],
            'express' => ['label' => 'ارسال فوری تهران', 'cost' => 120000, 'days' => 'همان روز'],
        ],
    ],

    'payment' => [
        // driver: test | zarinpal — تا زمان دریافت مرچنت واقعی فقط test فعال است.
        'driver' => getenv('PAYMENT_DRIVER') ?: 'test',
        'test_mode' => (getenv('PAYMENT_TEST_MODE') ?: '1') === '1',
        'zarinpal_merchant_id' => getenv('ZARINPAL_MERCHANT_ID') ?: null,
    ],

    'tax_rate' => 0,
    'per_page' => 12,
    'demo_mode' => true,
];
