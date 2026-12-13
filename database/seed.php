<?php
declare(strict_types=1);

/**
 * داده‌های نمونه فروشگاه دیجی کیلومتر.
 * اجرا: php database/seed.php  (ایدمپوتنت — فقط زمانی که جدول محصولات خالی است)
 */
require_once dirname(__DIR__) . '/app/bootstrap.php';

use App\Database;

$pdo = Database::pdo();

/* ------------------------------------------------------------------ کاربران */
if ((int) Database::value('SELECT COUNT(*) FROM users', [], 0) === 0) {
    $users = [
        ['مدیر دیجی کیلومتر', 'admin@digikilometer.ir', '09123456789', 'Admin@1234', 'admin'],
        ['کاربر نمونه', 'demo@digikilometer.ir', '09121112233', 'Demo@1234', 'customer'],
        ['رضا محمدی', 'reza@example.com', '09121234567', 'Demo@1234', 'customer'],
        ['سارا کریمی', 'sara@example.com', '09351234567', 'Demo@1234', 'customer'],
    ];
    foreach ($users as [$name, $email, $phone, $password, $role]) {
        Database::insert('users', [
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'password' => password_hash($password, PASSWORD_BCRYPT),
            'role' => $role,
        ]);
    }
    Database::insert('addresses', [
        'user_id' => 2,
        'title' => 'خانه',
        'receiver_name' => 'کاربر نمونه',
        'phone' => '09121112233',
        'province' => 'تهران',
        'city' => 'تهران',
        'postal_code' => '1234567890',
        'address' => 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
        'is_default' => 1,
    ]);
    echo "seeded users\n";
}

/* ------------------------------------------------------- دسته‌بندی و برندها */
if ((int) Database::value('SELECT COUNT(*) FROM categories', [], 0) === 0) {
    $categories = [
        ['صفحه کیلومتر اتوماتیک', 'automatic-cluster', 'صفحه کیلومترهای اتوماتیک و نیمه‌دیجیتال خودروهای ایرانی', '/images/product-1.jpg', 1],
        ['کلاستر دیجیتال', 'digital-cluster', 'کلاستر تمام‌دیجیتال با نمایشگر LCD و رابط کاربری مدرن', '/images/product-2.jpg', 2],
        ['کلاستر خودروهای ایرانی', 'iranian-cluster', 'کلاستر و صفحه کیلومتر مخصوص خودروهای داخلی', '/images/product-6.jpg', 3],
        ['صفحه نمایش LCD', 'lcd-display', 'نمایشگرهای LCD و TFT کلاستر با کیفیت نمایش بالا', '/images/product-8.jpg', 4],
        ['کلاستر خودروهای خارجی', 'foreign-cluster', 'کلاستر دیجیتال و صفحه کیلومتر خودروهای وارداتی', '/images/product-11.jpg', 5],
        ['قطعات و لوازم جانبی', 'parts-accessories', 'فریم، سوکت، سیم‌کشی و لوازم جانبی کلاستر', '/images/product-12.jpg', 6],
    ];
    foreach ($categories as [$name, $slug, $description, $image, $sort]) {
        Database::insert('categories', [
            'name' => $name,
            'slug' => $slug,
            'description' => $description,
            'image' => $image,
            'sort_order' => $sort,
            'is_active' => 1,
        ]);
    }

    $brands = [
        ['ایران خودرو', 'ikco'], ['سایپا', 'saipa'], ['پژو', 'peugeot'], ['رنو', 'renault'],
        ['کیا', 'kia'], ['هیوندای', 'hyundai'], ['تویوتا', 'toyota'],
    ];
    foreach ($brands as $index => [$name, $slug]) {
        Database::insert('brands', ['name' => $name, 'slug' => $slug, 'sort_order' => $index + 1]);
    }
    echo "seeded categories & brands\n";
}

/* -------------------------------------------------------- خودروها و مدل‌ها */
if ((int) Database::value('SELECT COUNT(*) FROM vehicle_brands', [], 0) === 0) {
    $vehicles = [
        ['ایران خودرو', 'ikco', [
            ['دنا پلاس', 1398, 1403, ['توربو', 'معمولی', 'اتوماتیک']],
            ['سمند سورن', 1395, 1400, ['پلاس', 'معمولی']],
            ['رانا پلاس', 1399, 1403, ['پلاس', 'معمولی']],
            ['تارا', 1400, 1403, ['اتوماتیک', 'دستی']],
            ['پژو پارس', 1395, 1401, ['ELX', 'معمولی']],
        ]],
        ['سایپا', 'saipa', [
            ['شاهین', 1399, 1403, ['G', 'GL', 'اتوماتیک']],
            ['کوییک', 1398, 1402, ['R', 'S', 'اتوماتیک']],
            ['ساینا', 1397, 1401, ['S', 'EX']],
            ['تیبا', 1395, 1399, ['صندوق‌دار', 'هاچبک']],
        ]],
        ['پژو', 'peugeot', [
            ['پژو ۲۰۶', 1385, 1402, ['تیپ ۲', 'تیپ ۵', 'V8', 'SD']],
            ['پژو ۲۰۷', 1395, 1401, ['اتوماتیک', 'دستی', 'پانوراما']],
            ['پژو ۴۰۵', 1380, 1395, ['GLX', 'GLi', 'دوگانه‌سوز']],
        ]],
        ['رنو', 'renault', [
            ['ال ۹۰', 1390, 1400, ['E2', 'E4']],
            ['تندر ۹۰', 1390, 1398, ['E2', 'پارس‌تندر']],
        ]],
        ['کیا', 'kia', [
            ['سراتو', 1395, 1402, ['S', 'SE', 'CERATO']],
            ['اسپورتیج', 1398, 1402, ['EX', 'SL']],
        ]],
        ['هیوندای', 'hyundai', [
            ['سوناتا', 1398, 1402, ['GL', 'GLS']],
            ['اکسنت', 1396, 1400, ['GL', 'SE']],
        ]],
        ['تویوتا', 'toyota', [
            ['کرولا', 1398, 1402, ['XLI', 'GLI']],
            ['کمری', 1398, 1402, ['LE', 'SE']],
        ]],
    ];

    foreach ($vehicles as $index => [$brandName, $brandSlug, $models]) {
        $brandId = Database::insert('vehicle_brands', ['name' => $brandName, 'slug' => $brandSlug, 'sort_order' => $index + 1]);
        foreach ($models as $modelIndex => [$modelName, $yearStart, $yearEnd, $trims]) {
            Database::insert('vehicle_models', [
                'vehicle_brand_id' => $brandId,
                'name' => $modelName,
                'slug' => $brandSlug . '-' . ($modelIndex + 1),
                'year_start' => $yearStart,
                'year_end' => $yearEnd,
                'trims' => json_encode($trims, JSON_UNESCAPED_UNICODE),
                'sort_order' => $modelIndex + 1,
            ]);
        }
    }
    echo "seeded vehicles\n";
}

/* ------------------------------------------------------------------ محصولات */
$productCount = (int) Database::value('SELECT COUNT(*) FROM products', [], 0);

if ($productCount === 0) {
    $categoryIds = array_column(Database::all('SELECT id, slug FROM categories'), 'id', 'slug');
    $brandIds = array_column(Database::all('SELECT id, slug FROM brands'), 'id', 'slug');
    $modelIds = array_column(Database::all('SELECT id, name FROM vehicle_models'), 'id', 'name');
    $modelTrims = [];
    foreach (Database::all('SELECT id, trims FROM vehicle_models') as $row) {
        $modelTrims[(int) $row['id']] = json_decode((string) $row['trims'], true) ?: [];
    }

    $products = [
        [
            'dena-plus-digital-cluster', 'کلاستر دیجیتال دنا پلاس', 'digital-cluster', 'ikco', 'DK-DENA-DIG-01',
            8900000, 7565000, 12, 'تمام دیجیتال', 4.8, 38, 96, '/images/product-2.jpg', 1, 1,
            'کلاستر تمام‌دیجیتال دنا پلاس با نمایشگر ۱۰.۲۵ اینچی، گرافیک اختصاصی و نصب بدون تغییر سیم‌کشی.',
            'کلاستر دیجیتال دنا پلاس با نمایشگر تمام‌رنگی و رابط کاربری فارسی، تمام اطلاعات خودرو را با خوانایی بالا نمایش می‌دهد. این محصول با نسخه‌های توربو، معمولی و اتوماتیک دنا پلاس سازگار است و نصب آن بدون تغییر در سیم‌کشی کارخانه انجام می‌شود.',
            [['نوع نمایشگر', 'LCD IPS ۱۰.۲۵ اینچ'], ['رابط ارتباطی', 'CAN Bus'], ['سازگاری', 'دنا پلاس ۱۳۹۸ تا ۱۴۰۳'], ['گارانتی', '۱۸ ماه']],
            ['نمایشگر رنگی', 'نصب سریع', 'سازگاری کامل'],
            'دنا پلاس', 1398, 1403,
        ],
        [
            'samand-soren-speedometer', 'صفحه کیلومتر سمند سورن', 'automatic-cluster', 'ikco', 'DK-SOREN-AUT-02',
            6400000, 5440000, 8, 'نیمه دیجیتال', 4.6, 27, 84, '/images/product-1.jpg', 1, 1,
            'صفحه کیلومتر سمند سورن با نمایشگر مرکزی رنگی و کیفیت ساخت بالا، جایگزین مستقیم کلاستر کارخانه.',
            'صفحه کیلومتر سمند سورن با نمایشگر مرکزی رنگی و قطعات الکترونیکی استاندارد عرضه می‌شود. نصب ساده، سازگاری کامل با سیم‌کشی کارخانه و گارانتی معتبر از مزایای این محصول است.',
            [['نوع نمایشگر', 'TFT ۳.۵ اینچ'], ['ولتاژ کاری', '۱۲ ولت'], ['گارانتی', '۱۲ ماه']],
            ['نمایشگر رنگی', 'نصب ساده', 'کیفیت ساخت بالا'],
            'سمند سورن', 1395, 1400,
        ],
        [
            'peugeot-pars-digital-cluster', 'کلاستر دیجیتال پژو پارس', 'digital-cluster', 'ikco', 'DK-PARS-DIG-03',
            7900000, 6715000, 5, 'تمام دیجیتال', 4.7, 33, 71, '/images/product-3.jpg', 1, 1,
            'کلاستر دیجیتال پژو پارس با نمایشگر بزرگ و پشتیبانی از هشدارهای کارخانه.',
            'کلاستر دیجیتال پژو پارس با نمایشگر باکیفیت و رابط کاربری فارسی، تجربه رانندگی مدرنی می‌سازد. تمام هشدارهای کارخانه پشتیبانی می‌شوند و نصب توسط تکنسین‌های مجرب انجام می‌گیرد.',
            [['نوع نمایشگر', 'LCD IPS ۱۰ اینچ'], ['سازگاری', 'پژو پارس ELX و معمولی'], ['گارانتی', '۱۸ ماه']],
            ['گرافیک اختصاصی', 'پشتیبانی هشدارها', 'کنترل از فرمان'],
            'پژو پارس', 1395, 1401,
        ],
        [
            'peugeot-206-digital-speedometer', 'صفحه کیلومتر دیجیتال پژو ۲۰۶', 'automatic-cluster', 'peugeot', 'DK-206-DIG-04',
            7200000, 6120000, 9, 'نیمه دیجیتال', 4.5, 52, 118, '/images/product-4.jpg', 1, 1,
            'صفحه کیلومتر دیجیتال پژو ۲۰۶ سازگار با تیپ‌های ۲، ۵، V8 و SD.',
            'صفحه کیلومتر دیجیتال پژو ۲۰۶ با نمایشگر رنگی و پشتیبانی از تمام تیپ‌های این خودرو عرضه می‌شود. کیفیت نمایش بالا و نصب بدون تغییر سیم‌کشی از ویژگی‌های اصلی آن است.',
            [['نوع نمایشگر', 'TFT ۴.۲ اینچ'], ['سازگاری', '۲۰۶ تیپ ۲، ۵، V8، SD'], ['گارانتی', '۱۲ ماه']],
            ['سازگاری چند تیپ', 'نمایشگر رنگی', 'قیمت مناسب'],
            'پژو ۲۰۶', 1385, 1402,
        ],
        [
            'peugeot-207-digital-cluster', 'کلاستر دیجیتال پژو ۲۰۷', 'digital-cluster', 'peugeot', 'DK-207-DIG-05',
            8200000, 6970000, 6, 'تمام دیجیتال', 4.9, 41, 64, '/images/product-5.jpg', 1, 1,
            'کلاستر دیجیتال پژو ۲۰۷ با نمایشگر تمام‌رنگی و پشتیبانی از دوربین دنده عقب.',
            'کلاستر دیجیتال پژو ۲۰۷ با صفحه نمایش تمام‌رنگی و رابط کاربری اختصاصی، تجربه رانندگی را دگرگون می‌کند. امکان نمایش تصویر دوربین دنده عقب و سنسورهای پارک از قابلیت‌های ویژه این مدل است.',
            [['نوع نمایشگر', 'LCD IPS ۱۰.۲ اینچ'], ['رابط ارتباطی', 'CAN Bus'], ['پشتیبانی دوربین', 'دارد'], ['گارانتی', '۱۸ ماه']],
            ['پشتیبانی دوربین دنده عقب', 'نمایش سنسور پارک', 'حالت اسپرت'],
            'پژو ۲۰۷', 1395, 1401,
        ],
        [
            'domestic-cars-speedometer', 'صفحه کیلومتر خودروهای داخلی', 'iranian-cluster', 'ikco', 'DK-IRAN-GEN-06',
            5600000, 4760000, 15, 'آنالوگ', 4.4, 36, 72, '/images/product-6.jpg', 0, 0,
            'صفحه کیلومتر باکیفیت برای خودروهای داخلی با قطعات استاندارد و گارانتی معتبر.',
            'صفحه کیلومتر خودروهای داخلی با استفاده از قطعات الکترونیکی استاندارد و تست عملکرد کامل عرضه می‌شود. مناسب برای جایگزینی کلاستر فرسوده یا معیوب.',
            [['نوع', 'آنالوگ با نمایشگر دیجیتال'], ['ولتاژ کاری', '۱۲ ولت'], ['گارانتی', '۱۲ ماه']],
            ['قطعات استاندارد', 'تست عملکرد', 'قیمت مناسب'],
            'سمند سورن', 1395, 1400,
        ],
        [
            'shahin-digital-cluster', 'کلاستر دیجیتال شاهین', 'digital-cluster', 'saipa', 'DK-SHAHIN-DIG-07',
            9400000, 7990000, 4, 'تمام دیجیتال', 4.7, 29, 51, '/images/product-7.jpg', 1, 0,
            'کلاستر دیجیتال شاهین با نمایشگر بزرگ، گرافیک اختصاصی و سازگاری با نسخه‌های G و GL.',
            'کلاستر دیجیتال شاهین با گرافیک اختصاصی و نمایشگر با کیفیت، اطلاعات خودرو را با خوانایی بالا نمایش می‌دهد. نصب بدون تغییر در سیم‌کشی و پشتیبانی کامل از هشدارهای کارخانه.',
            [['نوع نمایشگر', 'LCD ۱۰.۲۵ اینچ'], ['سازگاری', 'شاهین G و GL'], ['ولتاژ کاری', '۱۲ ولت'], ['گارانتی', '۱۸ ماه']],
            ['گرافیک اختصاصی', 'کنترل از فرمان', 'حالت شب'],
            'شاهین', 1399, 1403,
        ],
        [
            'quick-lcd-display', 'صفحه نمایش LCD کلاستر کوییک', 'lcd-display', 'saipa', 'DK-QUICK-LCD-08',
            4800000, 4080000, 11, 'LCD', 4.3, 22, 44, '/images/product-8.jpg', 0, 0,
            'صفحه نمایش LCD کلاستر کوییک با کیفیت تصویر بالا و نور پس‌زمینه یکنواخت.',
            'این نمایشگر LCD جایگزین مستقیم نمایشگر کلاستر کوییک است و با کیفیت تصویر بالا و نور پس‌زمینه یکنواخت، خوانایی اطلاعات را بهبود می‌دهد.',
            [['نوع نمایشگر', 'LCD TFT'], ['سازگاری', 'کوییک R و S'], ['گارانتی', '۶ ماه']],
            ['کیفیت تصویر بالا', 'نصب آسان'],
            'کوییک', 1398, 1402,
        ],
        [
            'tara-digital-cluster', 'کلاستر دیجیتال تارا', 'digital-cluster', 'ikco', 'DK-TARA-DIG-09',
            10200000, 8670000, 3, 'تمام دیجیتال', 4.9, 18, 33, '/images/product-9.jpg', 1, 0,
            'کلاستر دیجیتال تارا با نمایشگر ۱۲ اینچی، رابط کاربری مدرن و نصب تخصصی.',
            'کلاستر دیجیتال تارا با نمایشگر بزرگ و رابط کاربری مدرن، تمام اطلاعات خودرو را در یک نگاه نمایش می‌دهد. این محصول با نسخه‌های اتوماتیک و دستی تارا سازگار است.',
            [['نوع نمایشگر', 'LCD IPS ۱۲ اینچ'], ['رزولوشن', '۱۹۲۰ × ۷۲۰'], ['گارانتی', '۱۸ ماه']],
            ['نمایشگر بزرگ', 'رابط کاربری مدرن', 'پشتیبانی کامل'],
            'تارا', 1400, 1403,
        ],
        [
            'rana-plus-speedometer', 'صفحه کیلومتر رانا پلاس', 'automatic-cluster', 'ikco', 'DK-RANA-AUT-10',
            5900000, 5015000, 7, 'نیمه دیجیتال', 4.5, 31, 58, '/images/product-10.jpg', 0, 0,
            'صفحه کیلومتر رانا پلاس با نمایشگر مرکزی رنگی و سازگاری کامل با نسخه‌های پلاس.',
            'صفحه کیلومتر رانا پلاس با نمایشگر مرکزی رنگی و کیفیت ساخت بالا عرضه می‌شود. نصب ساده و سازگاری کامل با سیم‌کشی کارخانه از مزایای این محصول است.',
            [['نوع نمایشگر', 'TFT ۳.۵ اینچ'], ['سازگاری', 'رانا پلاس'], ['گارانتی', '۱۲ ماه']],
            ['نمایشگر رنگی', 'نصب ساده'],
            'رانا پلاس', 1399, 1403,
        ],
        [
            'kia-cerato-digital-cluster', 'کلاستر دیجیتال کیا سراتو', 'foreign-cluster', 'kia', 'DK-CERATO-DIG-11',
            14500000, 12325000, 2, 'تمام دیجیتال', 4.8, 14, 21, '/images/product-11.jpg', 1, 0,
            'کلاستر دیجیتال کیا سراتو با نمایشگر ۱۰.۲۵ اینچ و رابط کاربری اختصاصی.',
            'کلاستر دیجیتال کیا سراتو مخصوص نسخه‌های وارداتی است و با نمایشگر ۱۰.۲۵ اینچ و رابط کاربری اختصاصی ارائه می‌شود. نصب آن نیازمند تنظیم نرم‌افزاری توسط تیم فنی است.',
            [['نوع نمایشگر', 'LCD ۱۰.۲۵ اینچ'], ['سازگاری', 'سراتو S و SE'], ['گارانتی', '۱۲ ماه']],
            ['مخصوص خودروهای وارداتی', 'گرافیک اختصاصی'],
            'سراتو', 1395, 1402,
        ],
        [
            'cluster-frame-socket-kit', 'کیت فریم و سوکت کلاستر', 'parts-accessories', 'ikco', 'DK-PART-KIT-12',
            1450000, 1232500, 24, 'لوازم جانبی', 4.2, 19, 63, '/images/product-12.jpg', 0, 0,
            'کیت کامل فریم، سوکت و سیم‌کشی برای نصب انواع کلاستر دیجیتال.',
            'کیت فریم و سوکت کلاستر شامل فریم اصلی، سوکت اتصال و سیم‌کشی آماده است و برای نصب انواع کلاستر دیجیتال روی خودروهای داخلی کاربرد دارد.',
            [['محتویات', 'فریم، سوکت، سیم‌کشی'], ['جنس', 'ABS مقاوم'], ['گارانتی', '۶ ماه']],
            ['نصب آسان', 'قطعات کامل', 'کیفیت مناسب'],
            'دنا پلاس', 1398, 1403,
        ],
        [
            'toyota-corolla-digital-cluster', 'کلاستر دیجیتال تویوتا کرولا', 'foreign-cluster', 'toyota', 'DK-COROLLA-DIG-13',
            16800000, null, 1, 'تمام دیجیتال', 5.0, 6, 9, '/images/product-3.jpg', 0, 0,
            'کلاستر دیجیتال تویوتا کرولا با نمایشگر تمام‌رنگی و نصب تخصصی.',
            'کلاستر دیجیتال تویوتا کرولا با نمایشگر تمام‌رنگی و رابط کاربری مدرن، مناسب نسخه‌های XLI و GLI است. نصب این محصول نیازمند هماهنگی با تیم فنی دیجی کیلومتر است.',
            [['نوع نمایشگر', 'LCD IPS ۱۲.۳ اینچ'], ['سازگاری', 'کرولا XLI و GLI'], ['گارانتی', '۱۲ ماه']],
            ['نمایشگر تمام‌رنگی', 'نصب تخصصی'],
            'کرولا', 1398, 1402,
        ],
        [
            'hyundai-sonata-lcd-cluster', 'نمایشگر LCD کلاستر هیوندای سوناتا', 'lcd-display', 'hyundai', 'DK-SONATA-LCD-14',
            11900000, 10710000, 3, 'LCD', 4.6, 8, 12, '/images/product-8.jpg', 0, 0,
            'نمایشگر LCD کلاستر هیوندای سوناتا با کیفیت تصویر بالا و نور پس‌زمینه یکنواخت.',
            'نمایشگر LCD کلاستر هیوندای سوناتا جایگزین مستقیم نمایشگر اصلی است و با کیفیت تصویر بالا و نور پس‌زمینه یکنواخت ارائه می‌شود.',
            [['نوع نمایشگر', 'LCD TFT ۷ اینچ'], ['سازگاری', 'سوناتا GL و GLS'], ['گارانتی', '۶ ماه']],
            ['کیفیت تصویر بالا', 'نصب آسان'],
            'سوناتا', 1398, 1402,
        ],
    ];

    $compatStmt = $pdo->prepare('INSERT IGNORE INTO vehicle_compatibilities (product_id, vehicle_model_id, year, trim) VALUES (?, ?, ?, ?)');
    $galleryImages = ['/images/product-1.jpg', '/images/product-3.jpg', '/images/product-5.jpg', '/images/product-7.jpg'];

    foreach ($products as $index => $row) {
        [$slug, $name, $categorySlug, $brandSlug, $sku, $price, $discount, $stock, $clusterType, $rating,
            $reviewsCount, $soldCount, $image, $featured, $bestseller, $short, $description, $specs, $features,
            $modelName, $yearStart, $yearEnd] = $row;

        $productId = Database::insert('products', [
            'category_id' => $categoryIds[$categorySlug],
            'brand_id' => $brandIds[$brandSlug] ?? null,
            'name' => $name,
            'slug' => $slug,
            'sku' => $sku,
            'short_description' => $short,
            'description' => $description . "\n\nویژگی‌ها: " . implode(' • ', $features),
            'price' => $price,
            'discount_price' => $discount,
            'stock' => $stock,
            'cluster_type' => $clusterType,
            'rating' => $rating,
            'reviews_count' => $reviewsCount,
            'sold_count' => $soldCount,
            'is_featured' => $featured,
            'is_bestseller' => $bestseller,
            'is_active' => 1,
            'meta_title' => $name . ' | دیجی کیلومتر',
            'meta_description' => mb_substr($short, 0, 150),
        ]);

        Database::insert('product_images', ['product_id' => $productId, 'path' => $image, 'alt' => $name, 'is_primary' => 1, 'sort_order' => 1]);
        foreach ($galleryImages as $galleryIndex => $galleryImage) {
            if ($galleryImage === $image) {
                continue;
            }
            Database::insert('product_images', [
                'product_id' => $productId,
                'path' => $galleryImage,
                'alt' => $name . ' — تصویر ' . fa_number($galleryIndex + 2),
                'is_primary' => 0,
                'sort_order' => $galleryIndex + 2,
            ]);
        }

        foreach ($specs as $specIndex => [$label, $value]) {
            Database::insert('product_specs', [
                'product_id' => $productId,
                'label' => $label,
                'value' => $value,
                'sort_order' => $specIndex + 1,
            ]);
        }

        $modelId = $modelIds[$modelName] ?? null;
        if ($modelId) {
            $modelId = (int) $modelId;
            $trims = $modelTrims[$modelId] ?? [];
            $lastYear = max($yearStart, $yearEnd);
            $firstYear = max($yearStart, $lastYear - 5);
            for ($year = $firstYear; $year <= $lastYear; $year++) {
                foreach ($trims as $trim) {
                    $compatStmt->execute([$productId, $modelId, $year, $trim]);
                }
            }
        }
    }
    echo "seeded products\n";
}

/* ------------------------------------------------------------------- محتوا */
if ((int) Database::value('SELECT COUNT(*) FROM hero_slides', [], 0) === 0) {
    $slides = [
        ['کلاستر دیجیتال، نسل جدید رانندگی', 'نمایشگرهای تمام‌رنگی با رابط کاربری فارسی، سازگار با خودروهای ایرانی و خارجی', 'جدیدترین محصولات ۱۴۰۳', '/images/hero-1.jpg', '/shop', 'مشاهده فروشگاه'],
        ['صفحه کیلومتر اختصاصی خودرو شما', 'بیش از ۲۰۰ مدل کلاستر و نمایشگر با گارانتی و نصب تخصصی در محل', 'نصب تخصصی در تهران', '/images/hero-2.jpg', '/compatibility', 'جستجوی سازگاری خودرو'],
        ['تخفیف ویژه کلاسترهای دیجیتال', 'تا ۱۵ درصد تخفیف روی محصولات پرفروش، همراه با ارسال رایگان', 'پیشنهاد محدود', '/images/hero-3.jpg', '/shop?on_sale=1', 'خرید با تخفیف'],
    ];
    foreach ($slides as $index => [$title, $subtitle, $badge, $image, $link, $button]) {
        Database::insert('hero_slides', [
            'title' => $title,
            'subtitle' => $subtitle,
            'badge' => $badge,
            'image' => $image,
            'link' => $link,
            'button_text' => $button,
            'is_active' => 1,
            'sort_order' => $index + 1,
        ]);
    }

    Database::insert('banners', [
        'title' => 'نصب تخصصی کلاستر در محل',
        'subtitle' => 'تیم فنی دیجی کیلومتر در تهران، نصب و راه‌اندازی کلاستر شما را انجام می‌دهد.',
        'image' => '/images/promo-banner.jpg',
        'link' => '/page/installation',
        'position' => 'home_mid',
        'sort_order' => 1,
    ]);
    Database::insert('banners', [
        'title' => 'گارانتی ۱۸ ماهه قطعات',
        'subtitle' => 'تمام محصولات با گارانتی رسمی و پشتیبانی فنی ارائه می‌شوند.',
        'image' => '/images/hero-2.jpg',
        'link' => '/page/warranty',
        'position' => 'home_bottom',
        'sort_order' => 2,
    ]);
    echo "seeded content\n";
}

/* ----------------------------------------------------------------- تنظیمات */
$settings = [
    ['store_name', 'دیجی کیلومتر', 'general'],
    ['store_tagline', 'مرجع تخصصی کلاستر و صفحه کیلومتر دیجیتال', 'general'],
    ['phone', '۰۲۱-۹۱۰۰۲۲۳۳', 'contact'],
    ['mobile', '۰۹۱۲۳۴۵۶۷۸۹', 'contact'],
    ['email', 'info@digikilometer.ir', 'contact'],
    ['address', 'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۴۵', 'contact'],
    ['instagram', 'https://instagram.com/digikilometer', 'social'],
    ['telegram', 'https://t.me/digikilometer', 'social'],
    ['announcement', 'ارسال رایگان برای خریدهای بالای ۵ میلیون تومان', 'general'],
    ['free_shipping_threshold', '5000000', 'shipping'],
    ['demo_mode', '1', 'general'],
];
foreach ($settings as [$key, $value, $group]) {
    Database::query(
        'INSERT INTO settings (setting_key, setting_value, setting_group) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
        [$key, $value, $group]
    );
}

/* ------------------------------------------------------- نظرات و پرسش‌ها */
if ((int) Database::value('SELECT COUNT(*) FROM product_reviews', [], 0) === 0) {
    $reviewTexts = [
        ['کیفیت فوق‌العاده', 'نصب شد و دقیقاً مثل نمونه اصلی کار می‌کند. کیفیت نمایشگر واقعاً بالاست.', 5],
        ['ارسال سریع', 'بسته‌بندی خوب بود و سریع رسید. از خرید راضی هستم.', 5],
        ['ارزش خرید بالا', 'قیمت نسبت به کیفیت منصفانه است. پیشنهاد می‌کنم.', 4],
        ['پشتیبانی خوب', 'قبل از خرید سوالاتم را جواب دادند و راهنمایی کامل کردند.', 5],
        ['راضی هستم', 'همان چیزی بود که انتظار داشتم، نصب بدون مشکل انجام شد.', 4],
        ['کیفیت ساخت عالی', 'قطعات و فریم کاملاً اندازه بودند و هیچ تغییری لازم نشد.', 5],
    ];
    $authors = ['رضا محمدی', 'سارا کریمی', 'مهدی احمدی', 'نگار رضایی', 'امیر حسینی', 'حسین نوری', 'الهام صادقی'];
    $products = Database::all('SELECT id FROM products ORDER BY id');
    $created = 0;

    foreach ($products as $productIndex => $product) {
        $reviewCount = 3 + ($productIndex % 2);
        for ($i = 0; $i < $reviewCount; $i++) {
            [$title, $body, $rating] = $reviewTexts[($productIndex + $i) % count($reviewTexts)];
            Database::insert('product_reviews', [
                'product_id' => (int) $product['id'],
                'author_name' => $authors[($productIndex + $i) % count($authors)],
                'rating' => $rating,
                'title' => $title,
                'body' => $body,
                'status' => 'approved',
                'created_at' => date('Y-m-d H:i:s', strtotime('-' . ($productIndex * 2 + $i + 1) . ' days')),
            ]);
            $created++;
        }
    }

    Database::insert('product_reviews', [
        'product_id' => (int) ($products[0]['id'] ?? 1),
        'author_name' => 'حسین نوری',
        'rating' => 5,
        'title' => 'در انتظار تأیید',
        'body' => 'این نظر نمونه برای بررسی در پنل مدیریت است و هنوز تأیید نشده است.',
        'status' => 'pending',
    ]);

    Database::query(
        "UPDATE products p SET
            p.reviews_count = (SELECT COUNT(*) FROM product_reviews r WHERE r.product_id = p.id AND r.status = 'approved'),
            p.rating = COALESCE((SELECT ROUND(AVG(r.rating), 1) FROM product_reviews r WHERE r.product_id = p.id AND r.status = 'approved'), 0)"
    );

    echo "seeded reviews ({$created})\n";
}

if ((int) Database::value('SELECT COUNT(*) FROM product_questions', [], 0) === 0) {
    $firstProduct = (int) Database::value('SELECT id FROM products ORDER BY id LIMIT 1', [], 1);
    $questions = [
        ['آیا نصب این کلاستر نیاز به تغییر سیم‌کشی دارد؟', 'خیر، نصب کاملاً پلاگ‌اند‌پلی است و سیم‌کشی کارخانه دست‌نخورده می‌ماند.', 'کاربر دیجی کیلومتر'],
        ['گارانتی محصول چند ماه است؟', 'گارانتی این محصول ۱۸ ماه و شامل تعویض قطعه معیوب است.', 'پشتیبانی دیجی کیلومتر'],
        ['امکان ارسال به شهرستان وجود دارد؟', 'بله، ارسال با پست پیشتاز و تیپاکس به تمام نقاط کشور انجام می‌شود.', 'کاربر دیجی کیلومتر'],
    ];
    foreach ($questions as $index => [$question, $answer, $author]) {
        Database::insert('product_questions', [
            'product_id' => $firstProduct,
            'author_name' => $author,
            'question' => $question,
            'answer' => $answer,
            'answered_at' => date('Y-m-d H:i:s'),
            'is_published' => 1,
            'created_at' => date('Y-m-d H:i:s', strtotime('-' . ($index + 2) . ' days')),
        ]);
    }
}

/* ------------------------------------------------------- سفارش‌های نمونه */
if ((int) Database::value('SELECT COUNT(*) FROM orders', [], 0) === 0) {
    $demoUser = Database::one('SELECT id, name, email, phone FROM users WHERE email = ?', ['demo@digikilometer.ir']);
    $demoProducts = Database::all('SELECT id, name, sku, price, discount_price FROM products ORDER BY id LIMIT 3');
    if ($demoUser && $demoProducts) {
        $statuses = [
            ['processing', 'paid', 2],
            ['shipped', 'paid', 5],
            ['delivered', 'paid', 9],
            ['pending', 'unpaid', 0],
        ];
        foreach ($statuses as $index => [$status, $paymentStatus, $daysAgo]) {
            $items = [];
            $subtotal = 0;
            foreach ($demoProducts as $itemIndex => $product) {
                if (($itemIndex + $index) % 2 !== 0) {
                    continue;
                }
                $quantity = $itemIndex + 1;
                $unitPrice = product_price($product);
                $lineTotal = $unitPrice * $quantity;
                $subtotal += $lineTotal;
                $items[] = [
                    'product_id' => (int) $product['id'],
                    'product_name' => $product['name'],
                    'sku' => $product['sku'],
                    'unit_price' => $unitPrice,
                    'quantity' => $quantity,
                    'line_total' => $lineTotal,
                ];
            }
            if ($items === []) {
                continue;
            }
            $shipping = $subtotal >= 5000000 ? 0 : 45000;
            $orderId = Database::insert('orders', [
                'code' => 'DK-' . date('ymd', strtotime('-' . $daysAgo . ' days')) . '-D' . ($index + 1) . '01',
                'user_id' => (int) $demoUser['id'],
                'customer_name' => $demoUser['name'],
                'email' => $demoUser['email'],
                'phone' => $demoUser['phone'],
                'province' => 'تهران',
                'city' => 'تهران',
                'postal_code' => '1234567890',
                'address' => 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
                'shipping_method' => 'post',
                'shipping_cost' => $shipping,
                'subtotal' => $subtotal,
                'total' => $subtotal + $shipping,
                'payment_method' => 'online',
                'payment_status' => $paymentStatus,
                'status' => $status,
                'payment_ref' => $paymentStatus === 'paid' ? 'TEST-SEED' . ($index + 1) : null,
                'paid_at' => $paymentStatus === 'paid' ? date('Y-m-d H:i:s', strtotime('-' . $daysAgo . ' days')) : null,
                'created_at' => date('Y-m-d H:i:s', strtotime('-' . $daysAgo . ' days')),
            ]);
            foreach ($items as $item) {
                Database::insert('order_items', ['order_id' => $orderId] + $item);
            }
        }
        echo "seeded demo orders\n";
    }
}

if ((int) Database::value('SELECT COUNT(*) FROM newsletter_subscribers', [], 0) === 0) {
    foreach (['ali@example.com', 'maryam@example.com'] as $email) {
        Database::query('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [$email]);
    }
}

echo "seed done\n";
