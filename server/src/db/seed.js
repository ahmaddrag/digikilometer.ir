import { q } from '../db.js';
import { hashPassword } from '../auth.js';

const CATEGORIES = [
  ['automatic-cluster', 'صفحه کیلومتر اتوماتیک', 'صفحه کیلومترهای اتوماتیک و نیمه‌دیجیتال خودروهای ایرانی', '/images/product-1.jpg', 1],
  ['digital-cluster', 'کلاستر دیجیتال', 'کلاستر تمام‌دیجیتال با نمایشگر LCD و رابط کاربری مدرن', '/images/product-2.jpg', 2],
  ['iranian-cluster', 'کلاستر خودروهای ایرانی', 'کلاستر و صفحه کیلومتر مخصوص خودروهای داخلی', '/images/product-6.jpg', 3],
  ['lcd-display', 'صفحه نمایش LCD', 'نمایشگرهای LCD و TFT کلاستر با کیفیت نمایش بالا', '/images/product-8.jpg', 4],
  ['foreign-cluster', 'کلاستر خودروهای خارجی', 'کلاستر دیجیتال و صفحه کیلومتر خودروهای وارداتی', '/images/product-11.jpg', 5],
  ['parts-accessories', 'قطعات و لوازم جانبی', 'فریم، سوکت، سیم‌کشی و لوازم جانبی کلاستر', '/images/product-12.jpg', 6],
];

const BRANDS = [
  {
    slug: 'ikco',
    name: 'ایران خودرو',
    models: [
      ['دنا پلاس', [1398, 1399, 1400, 1401, 1402, 1403], ['توربو', 'معمولی', 'اتوماتیک']],
      ['سمند سورن', [1395, 1396, 1397, 1398, 1399, 1400], ['پلاس', 'معمولی']],
      ['رانا پلاس', [1399, 1400, 1401, 1402, 1403], ['پلاس', 'معمولی']],
      ['تارا', [1400, 1401, 1402, 1403], ['اتوماتیک', 'دستی']],
      ['پژو پارس', [1395, 1396, 1397, 1398, 1399, 1400, 1401], ['ELX', 'معمولی']],
    ],
  },
  {
    slug: 'saipa',
    name: 'سایپا',
    models: [
      ['شاهین', [1399, 1400, 1401, 1402, 1403], ['G', 'GL', 'اتوماتیک']],
      ['کوییک', [1398, 1399, 1400, 1401, 1402], ['R', 'S', 'اتوماتیک']],
      ['ساینا', [1397, 1398, 1399, 1400, 1401], ['S', 'EX']],
      ['تیبا', [1395, 1396, 1397, 1398, 1399], ['صندوق‌دار', 'هاچبک']],
    ],
  },
  {
    slug: 'peugeot',
    name: 'پژو',
    models: [
      ['پژو ۲۰۶', [1385, 1390, 1395, 1398, 1400, 1402], ['تیپ ۲', 'تیپ ۵', 'V8', 'SD']],
      ['پژو ۲۰۷', [1395, 1396, 1397, 1398, 1399, 1400, 1401], ['اتوماتیک', 'دستی', 'پانوراما']],
      ['پژو ۴۰۵', [1380, 1385, 1390, 1395], ['GLX', 'GLi', 'دوگانه‌سوز']],
    ],
  },
  {
    slug: 'renault',
    name: 'رنو',
    models: [
      ['ال ۹۰', [1390, 1395, 1398, 1400], ['E2', 'E4']],
      ['تندر ۹۰', [1390, 1395, 1398], ['E2', 'پارس‌تندر']],
    ],
  },
  {
    slug: 'kia',
    name: 'کیا',
    models: [
      ['سراتو', [1395, 1398, 1400, 1402], ['S', 'SE', 'CERATO']],
      ['اسپورتیج', [1398, 1400, 1402], ['EX', 'SL']],
    ],
  },
  {
    slug: 'hyundai',
    name: 'هیوندای',
    models: [
      ['سوناتا', [1398, 1400, 1402], ['GL', 'GLS']],
      ['اکسنت', [1396, 1398, 1400], ['GL', 'SE']],
    ],
  },
  {
    slug: 'toyota',
    name: 'تویوتا',
    models: [
      ['کرولا', [1398, 1400, 1402], ['XLI', 'GLI']],
      ['کمری', [1398, 1400, 1402], ['LE', 'SE']],
    ],
  },
];

const PRODUCTS = [
  {
    slug: 'dena-plus-digital-cluster',
    name: 'کلاستر دیجیتال دنا پلاس',
    category: 'digital-cluster',
    sku: 'DK-DENA-DIG-01',
    price: 8900000,
    discount: 7565000,
    stock: 12,
    rating: 4.8,
    reviews: 77,
    sold: 148,
    image: '/images/product-2.jpg',
    brand: 'ikco',
    model: 'دنا پلاس',
    years: [1398, 1403],
    trims: ['توربو', 'معمولی', 'اتوماتیک'],
    featured: true,
    bestseller: true,
    clusterType: 'تمام دیجیتال',
    short:
      'کلاستر تمام‌دیجیتال دنا پلاس با نمایشگر ۱۲.۳ اینچی، رابط کاربری قابل شخصی‌سازی و پشتیبانی کامل از کنترل‌های فرمان.',
    description:
      'کلاستر دیجیتال دنا پلاس محصولی تخصصی برای ارتقای کابین خودرو شماست. نمایشگر با کیفیت بالا، خوانایی کامل در نور روز، سازگاری با ECU اصلی خودرو و نصب بدون تغییر در سیم‌کشی از ویژگی‌های اصلی این محصول است. تمام اطلاعات خودرو شامل سرعت، دور موتور، دمای آب، مصرف سوخت و هشدارهای فنی به‌صورت گرافیکی و دقیق نمایش داده می‌شود.',
    specs: [
      ['نوع نمایشگر', 'LCD IPS ۱۲.۳ اینچ'],
      ['رزولوشن', '۱۹۲۰ × ۷۲۰'],
      ['ولتاژ کاری', '۱۲ ولت'],
      ['رابط ارتباطی', 'CAN Bus'],
      ['گارانتی', '۱۸ ماه'],
      ['کشور سازنده', 'ایران'],
    ],
    features: ['پشتیبانی از کنترل فرمان', 'حالت روز و شب', 'نمایش فشار باد تایر', 'به‌روزرسانی نرم‌افزار'],
  },
  {
    slug: 'samand-soren-speedometer',
    name: 'صفحه کیلومتر سمند سورن',
    category: 'automatic-cluster',
    sku: 'DK-SOREN-AUT-02',
    price: 6400000,
    discount: 5440000,
    stock: 8,
    rating: 4.6,
    reviews: 54,
    sold: 96,
    image: '/images/product-1.jpg',
    brand: 'ikco',
    model: 'سمند سورن',
    years: [1395, 1400],
    trims: ['پلاس', 'معمولی'],
    featured: true,
    bestseller: true,
    clusterType: 'نیمه دیجیتال',
    short:
      'صفحه کیلومتر اتوماتیک سمند سورن با صفحه نمایش مرکزی رنگی و سازگاری کامل با سیم‌کشی کارخانه.',
    description:
      'صفحه کیلومتر سمند سورن با طراحی اورجینال و قطعات الکترونیکی درجه یک تولید شده است. این محصول جایگزین مستقیم کلاستر کارخانه بوده و بدون نیاز به تغییر در سوکت‌ها نصب می‌شود. صفحه نمایش مرکزی اطلاعات سفر، مصرف سوخت و هشدارهای خودرو را نمایش می‌دهد.',
    specs: [
      ['نوع نمایشگر', 'TFT ۳.۵ اینچ'],
      ['ولتاژ کاری', '۱۲ ولت'],
      ['سازگاری', 'سمند سورن پلاس و معمولی'],
      ['گارانتی', '۱۲ ماه'],
      ['نصب', 'بدون تغییر سیم‌کشی'],
    ],
    features: ['صفحه نمایش مرکزی رنگی', 'هشدار صوتی', 'نمایش مصرف لحظه‌ای'],
  },
  {
    slug: 'peugeot-pars-digital-cluster',
    name: 'کلاستر دیجیتال پژو پارس',
    category: 'digital-cluster',
    sku: 'DK-PARS-DIG-03',
    price: 7900000,
    discount: 6715000,
    stock: 5,
    rating: 4.7,
    reviews: 62,
    sold: 83,
    image: '/images/product-3.jpg',
    brand: 'ikco',
    model: 'پژو پارس',
    years: [1395, 1401],
    trims: ['ELX', 'معمولی'],
    featured: true,
    bestseller: true,
    clusterType: 'تمام دیجیتال',
    short:
      'کلاستر دیجیتال پژو پارس با دو گیج اصلی و نمایشگر میانی، طراحی اسپرت و نصب آسان.',
    description:
      'کلاستر دیجیتال پژو پارس ترکیبی از ظاهر کلاسیک و فناوری مدرن است. دو گیج اصلی با نورپردازی سفید و نمایشگر مرکزی رنگی، کابین خودرو را به‌روز می‌کند. تمام هشدارهای خودرو پشتیبانی شده و کیفیت قطعات الکترونیکی مطابق استانداردهای خودرویی است.',
    specs: [
      ['نوع نمایشگر', 'LCD مرکزی ۴.۲ اینچ'],
      ['ولتاژ کاری', '۱۲ ولت'],
      ['رابط ارتباطی', 'CAN Bus'],
      ['گارانتی', '۱۲ ماه'],
    ],
    features: ['نورپردازی سفید', 'سازگار با ECU اصلی', 'طراحی اسپرت'],
  },
  {
    slug: 'peugeot-206-digital-speedometer',
    name: 'صفحه کیلومتر دیجیتال پژو ۲۰۶',
    category: 'automatic-cluster',
    sku: 'DK-206-DIG-04',
    price: 7200000,
    discount: 6120000,
    stock: 9,
    rating: 4.5,
    reviews: 78,
    sold: 121,
    image: '/images/product-4.jpg',
    brand: 'peugeot',
    model: 'پژو ۲۰۶',
    years: [1385, 1402],
    trims: ['تیپ ۲', 'تیپ ۵', 'V8'],
    featured: true,
    bestseller: true,
    clusterType: 'نیمه دیجیتال',
    short:
      'صفحه کیلومتر دیجیتال پژو ۲۰۶ با نمایشگر رنگی و سازگاری با تمام تیپ‌های این خودرو.',
    description:
      'این کلاستر برای پژو ۲۰۶ طراحی شده و با تمام تیپ‌های این خودرو سازگار است. نمایشگر رنگی مرکزی، خوانایی عالی و نورپردازی یکنواخت از ویژگی‌های آن است. نصب توسط تعمیرکاران مجاز در کمتر از یک ساعت انجام می‌شود.',
    specs: [
      ['نوع نمایشگر', 'TFT رنگی ۳.۵ اینچ'],
      ['سازگاری', 'تیپ ۲، ۵ و V8'],
      ['ولتاژ کاری', '۱۲ ولت'],
      ['گارانتی', '۱۲ ماه'],
    ],
    features: ['نمایشگر رنگی', 'نصب سریع', 'سازگاری کامل'],
  },
  {
    slug: 'peugeot-207-digital-cluster',
    name: 'کلاستر دیجیتال پژو ۲۰۷',
    category: 'digital-cluster',
    sku: 'DK-207-DIG-05',
    price: 8200000,
    discount: 6970000,
    stock: 6,
    rating: 4.9,
    reviews: 41,
    sold: 64,
    image: '/images/product-5.jpg',
    brand: 'peugeot',
    model: 'پژو ۲۰۷',
    years: [1395, 1401],
    trims: ['اتوماتیک', 'دستی', 'پانوراما'],
    featured: true,
    bestseller: true,
    clusterType: 'تمام دیجیتال',
    short:
      'کلاستر دیجیتال پژو ۲۰۷ با نمایشگر تمام‌رنگی، طراحی مدرن و پشتیبانی از دوربین دنده عقب.',
    description:
      'کلاستر دیجیتال پژو ۲۰۷ با صفحه نمایش تمام‌رنگی و رابط کاربری اختصاصی، تجربه رانندگی را دگرگون می‌کند. امکان نمایش تصویر دوربین دنده عقب و سنسورهای پارک از قابلیت‌های ویژه این مدل است.',
    specs: [
      ['نوع نمایشگر', 'LCD IPS ۱۰.۲ اینچ'],
      ['رابط ارتباطی', 'CAN Bus'],
      ['پشتیبانی دوربین', 'دارد'],
      ['گارانتی', '۱۸ ماه'],
    ],
    features: ['پشتیبانی دوربین دنده عقب', 'نمایش سنسور پارک', 'حالت اسپرت'],
  },
  {
    slug: 'domestic-cars-speedometer',
    name: 'صفحه کیلومتر خودروهای داخلی',
    category: 'iranian-cluster',
    sku: 'DK-IRAN-GEN-06',
    price: 5600000,
    discount: 4760000,
    stock: 15,
    rating: 4.4,
    reviews: 36,
    sold: 72,
    image: '/images/product-6.jpg',
    brand: 'ikco',
    model: 'سمند سورن',
    years: [1395, 1400],
    trims: ['معمولی'],
    featured: false,
    bestseller: false,
    clusterType: 'آنالوگ',
    short:
      'صفحه کیلومتر باکیفیت برای خودروهای داخلی با قطعات الکترونیکی استاندارد و گارانتی معتبر.',
    description:
      'صفحه کیلومتر خودروهای داخلی با استفاده از قطعات الکترونیکی استاندارد و تست عملکرد کامل عرضه می‌شود. مناسب برای جایگزینی کلاستر فرسوده یا معیوب.',
    specs: [
      ['نوع', 'آنالوگ با نمایشگر دیجیتال'],
      ['ولتاژ کاری', '۱۲ ولت'],
      ['گارانتی', '۱۲ ماه'],
    ],
    features: ['قطعات استاندارد', 'تست عملکرد', 'قیمت مناسب'],
  },
  {
    slug: 'shahin-digital-cluster',
    name: 'کلاستر دیجیتال شاهین',
    category: 'digital-cluster',
    sku: 'DK-SHAHIN-DIG-07',
    price: 9400000,
    discount: 7990000,
    stock: 4,
    rating: 4.7,
    reviews: 29,
    sold: 51,
    image: '/images/product-7.jpg',
    brand: 'saipa',
    model: 'شاهین',
    years: [1399, 1403],
    trims: ['G', 'GL', 'اتوماتیک'],
    featured: true,
    bestseller: false,
    clusterType: 'تمام دیجیتال',
    short:
      'کلاستر دیجیتال شاهین با نمایشگر بزرگ، گرافیک اختصاصی و سازگاری با نسخه‌های G و GL.',
    description:
      'کلاستر دیجیتال شاهین با گرافیک اختصاصی و نمایشگر با کیفیت، اطلاعات خودرو را با خوانایی بالا نمایش می‌دهد. نصب بدون تغییر در سیم‌کشی و پشتیبانی کامل از هشدارهای کارخانه.',
    specs: [
      ['نوع نمایشگر', 'LCD ۱۰.۲۵ اینچ'],
      ['سازگاری', 'شاهین G و GL'],
      ['ولتاژ کاری', '۱۲ ولت'],
      ['گارانتی', '۱۸ ماه'],
    ],
    features: ['گرافیک اختصاصی', 'کنترل از فرمان', 'حالت شب'],
  },
  {
    slug: 'quick-lcd-display',
    name: 'صفحه نمایش LCD کلاستر کوییک',
    category: 'lcd-display',
    sku: 'DK-QUICK-LCD-08',
    price: 4800000,
    discount: 4080000,
    stock: 11,
    rating: 4.3,
    reviews: 22,
    sold: 44,
    image: '/images/product-8.jpg',
    brand: 'saipa',
    model: 'کوییک',
    years: [1398, 1402],
    trims: ['R', 'S', 'اتوماتیک'],
    featured: false,
    bestseller: false,
    clusterType: 'LCD',
    short:
      'صفحه نمایش LCD کلاستر کوییک با کیفیت تصویر بالا و نور پس‌زمینه یکنواخت.',
    description:
      'این نمایشگر LCD جایگزین مستقیم نمایشگر کلاستر کوییک است و با کیفیت تصویر بالا و نور پس‌زمینه یکنواخت، خوانایی اطلاعات را بهبود می‌دهد.',
    specs: [
      ['نوع نمایشگر', 'LCD TFT'],
      ['سازگاری', 'کوییک R و S'],
      ['گارانتی', '۶ ماه'],
    ],
    features: ['کیفیت تصویر بالا', 'نصب آسان'],
  },
  {
    slug: 'tara-digital-cluster',
    name: 'کلاستر دیجیتال تارا',
    category: 'digital-cluster',
    sku: 'DK-TARA-DIG-09',
    price: 10200000,
    discount: 8670000,
    stock: 3,
    rating: 4.9,
    reviews: 18,
    sold: 33,
    image: '/images/product-9.jpg',
    brand: 'ikco',
    model: 'تارا',
    years: [1400, 1403],
    trims: ['اتوماتیک', 'دستی'],
    featured: true,
    bestseller: false,
    clusterType: 'تمام دیجیتال',
    short:
      'کلاستر دیجیتال تارا با نمایشگر ۱۲ اینچی، رابط کاربری مدرن و نصب تخصصی.',
    description:
      'کلاستر دیجیتال تارا با نمایشگر بزرگ و رابط کاربری مدرن، تمام اطلاعات خودرو را در یک نگاه نمایش می‌دهد. این محصول با نسخه‌های اتوماتیک و دستی تارا سازگار است.',
    specs: [
      ['نوع نمایشگر', 'LCD IPS ۱۲ اینچ'],
      ['رزولوشن', '۱۹۲۰ × ۷۲۰'],
      ['گارانتی', '۱۸ ماه'],
    ],
    features: ['نمایشگر بزرگ', 'رابط کاربری مدرن', 'پشتیبانی کامل'],
  },
  {
    slug: 'rana-plus-speedometer',
    name: 'صفحه کیلومتر رانا پلاس',
    category: 'automatic-cluster',
    sku: 'DK-RANA-AUT-10',
    price: 5900000,
    discount: 5015000,
    stock: 7,
    rating: 4.5,
    reviews: 31,
    sold: 58,
    image: '/images/product-10.jpg',
    brand: 'ikco',
    model: 'رانا پلاس',
    years: [1399, 1403],
    trims: ['پلاس', 'معمولی'],
    featured: false,
    bestseller: false,
    clusterType: 'نیمه دیجیتال',
    short:
      'صفحه کیلومتر رانا پلاس با نمایشگر مرکزی رنگی و سازگاری کامل با نسخه‌های پلاس.',
    description:
      'صفحه کیلومتر رانا پلاس با نمایشگر مرکزی رنگی و کیفیت ساخت بالا عرضه می‌شود. نصب ساده و سازگاری کامل با سیم‌کشی کارخانه از مزایای این محصول است.',
    specs: [
      ['نوع نمایشگر', 'TFT ۳.۵ اینچ'],
      ['سازگاری', 'رانا پلاس'],
      ['گارانتی', '۱۲ ماه'],
    ],
    features: ['نمایشگر رنگی', 'نصب ساده'],
  },
  {
    slug: 'kia-cerato-digital-cluster',
    name: 'کلاستر دیجیتال کیا سراتو',
    category: 'foreign-cluster',
    sku: 'DK-CERATO-DIG-11',
    price: 14500000,
    discount: 12325000,
    stock: 2,
    rating: 4.8,
    reviews: 14,
    sold: 21,
    image: '/images/product-11.jpg',
    brand: 'kia',
    model: 'سراتو',
    years: [1395, 1402],
    trims: ['S', 'SE', 'CERATO'],
    featured: true,
    bestseller: false,
    clusterType: 'تمام دیجیتال',
    short:
      'کلاستر دیجیتال کیا سراتو با نمایشگر تمام‌دیجیتال و سازگاری کامل با نسخه‌های وارداتی.',
    description:
      'کلاستر دیجیتال کیا سراتو با نمایشگر تمام‌دیجیتال و طراحی هماهنگ با کابین خودرو، تجربه‌ای مدرن و لوکس ایجاد می‌کند. تمام اطلاعات خودرو با گرافیک اختصاصی نمایش داده می‌شود.',
    specs: [
      ['نوع نمایشگر', 'LCD IPS ۱۲.۳ اینچ'],
      ['سازگاری', 'سراتو S و SE'],
      ['گارانتی', '۱۸ ماه'],
    ],
    features: ['گرافیک اختصاصی', 'کیفیت نمایش بالا', 'نصب تخصصی'],
  },
  {
    slug: 'cluster-frame-socket-kit',
    name: 'کیت فریم و سوکت کلاستر',
    category: 'parts-accessories',
    sku: 'DK-PART-KIT-12',
    price: 1450000,
    discount: 1232500,
    stock: 24,
    rating: 4.2,
    reviews: 9,
    sold: 37,
    image: '/images/product-12.jpg',
    brand: 'ikco',
    model: 'دنا پلاس',
    years: [1398, 1403],
    trims: ['معمولی'],
    featured: false,
    bestseller: false,
    clusterType: 'لوازم جانبی',
    short:
      'کیت کامل فریم، سوکت و سیم‌کشی کلاستر برای نصب آسان و بدون تغییر در خودرو.',
    description:
      'کیت فریم و سوکت کلاستر شامل تمام قطعات لازم برای نصب کلاستر دیجیتال است. جنس مواد مقاوم و اتصالات استاندارد، نصب بدون تغییر در سیم‌کشی خودرو را ممکن می‌کند.',
    specs: [
      ['محتویات', 'فریم، سوکت، سیم‌کشی'],
      ['جنس', 'ABS مقاوم'],
      ['گارانتی', '۶ ماه'],
    ],
    features: ['نصب بدون تغییر', 'مواد مقاوم'],
  },
];

const SLIDES = [
  {
    eyebrow: 'دیجی کیلومتر',
    title: 'مرجع تخصصی خرید',
    accent: 'صفحه کیلومتر و کلاستر خودرو',
    description: 'کیفیت بالا | قیمت مناسب | ارسال سریع',
    cta: 'مشاهده محصولات',
    link: '/shop',
    image: '/images/hero-1.jpg',
  },
  {
    eyebrow: 'کلاستر دیجیتال',
    title: 'ارتقای کابین خودرو با',
    accent: 'نمایشگرهای تمام‌دیجیتال',
    description: 'سازگاری کامل با خودرو | گارانتی معتبر | نصب تخصصی',
    cta: 'خرید کلاستر دیجیتال',
    link: '/category/digital-cluster',
    image: '/images/hero-2.jpg',
  },
  {
    eyebrow: 'تضمین کیفیت',
    title: 'قطعات اورجینال برای',
    accent: 'خودروهای ایرانی و خارجی',
    description: 'ضمانت اصالت کالا | پشتیبانی تخصصی | ارسال به سراسر کشور',
    cta: 'مشاهده دسته‌بندی‌ها',
    link: '/shop',
    image: '/images/hero-3.jpg',
  },
];

const BANNERS = [
  {
    badge: 'تضمین کیفیت',
    title: 'انتخاب مطمئن برای خودروی شما',
    description: 'با دیجی کیلومتر، از کیفیت و اصالت کالا مطمئن باشید',
    cta: 'اطلاعات بیشتر',
    link: '/about',
    image: '/images/promo-banner.jpg',
  },
  {
    badge: 'ارسال سریع',
    title: 'ارسال به سراسر کشور',
    description: 'سفارش خود را با پست پیشتاز یا تیپاکس در کوتاه‌ترین زمان دریافت کنید',
    cta: 'شرایط ارسال',
    link: '/contact',
    image: '/images/hero-2.jpg',
  },
];

const SETTINGS = {
  storeName: 'دیجی کیلومتر',
  slogan: 'انتخاب حرفه‌ای‌ها',
  phone: '۰۲۱-۹۱۳۴۵۶۷۸',
  mobile: '۰۹۱۲۳۴۵۶۷۸۹',
  email: 'info@digikilometer.ir',
  address: 'تهران، خیابان ولیعصر، پاساژ تخصصی خودرو، طبقه دوم',
  instagram: 'https://instagram.com/digikilometer',
  telegram: 'https://t.me/digikilometer',
  whatsapp: 'https://wa.me/989123456789',
  shippingCost: 85000,
  freeShippingThreshold: 5000000,
  about:
    'دیجی کیلومتر مرجع تخصصی فروش صفحه کیلومتر، کلاستر دیجیتال و نمایشگرهای خودرویی است. ما با تکیه بر دانش فنی و تجربه چندساله، قطعات اورجینال و باکیفیت را همراه با مشاوره تخصصی و گارانتی معتبر به مشتریان ارائه می‌دهیم.',
  seoTitle: 'دیجی کیلومتر | مرجع تخصصی صفحه کیلومتر و کلاستر خودرو',
  seoDescription:
    'خرید صفحه کیلومتر، کلاستر دیجیتال و نمایشگر LCD خودرو با ضمانت اصالت کالا، قیمت مناسب و ارسال سریع به سراسر کشور.',
};

export async function seedQuestions() {
  const count = await q('SELECT count(*)::int AS c FROM product_questions');
  if (count.rows[0].c > 0) return;
  const products = await q('SELECT id FROM products ORDER BY id LIMIT 3');
  const samples = [
    [
      'آیا نصب این کلاستر به سیم‌کشی خودرو آسیب می‌زند؟',
      'خیر، نصب کاملاً بدون تغییر در سیم‌کشی کارخانه انجام می‌شود و از سوکت اصلی خودرو استفاده می‌کند.',
    ],
    [
      'گارانتی محصول شامل چه مواردی می‌شود؟',
      'گارانتی شامل ایرادات فنی و عملکردی قطعه است و در صورت بروز مشکل، تعویض یا تعمیر انجام می‌شود.',
    ],
  ];
  for (const product of products.rows) {
    for (const [question, answer] of samples) {
      await q(
        `INSERT INTO product_questions (product_id, author_name, question, answer)
         VALUES ($1,$2,$3,$4)`,
        [product.id, 'پشتیبانی دیجی کیلومتر', question, answer],
      );
    }
  }
}

export async function seedOrders() {
  const count = await q('SELECT count(*)::int AS c FROM orders');
  if (count.rows[0].c > 0) return;
  const demo = await q("SELECT id FROM users WHERE email = 'demo@digikilometer.ir'");
  const userId = demo.rows[0]?.id;
  if (!userId) return;
  const products = (
    await q(
      `SELECT p.id, p.name, p.price, p.discount_price,
              (SELECT url FROM product_images pi WHERE pi.product_id = p.id ORDER BY sort_order LIMIT 1) AS image
       FROM products p ORDER BY p.id LIMIT 6`,
    )
  ).rows;
  if (!products.length) return;

  const orders = [
    { code: 'DK-100145', status: 'completed', payment: 'paid', days: 96, picks: [0, 2] },
    { code: 'DK-100246', status: 'shipped', payment: 'paid', days: 44, picks: [1], tracking: 'IR-4587123' },
    { code: 'DK-100347', status: 'processing', payment: 'paid', days: 13, picks: [4, 5] },
    { code: 'DK-100448', status: 'awaiting_payment', payment: 'unpaid', days: 2, picks: [3] },
  ];

  for (const order of orders) {
    const items = order.picks
      .map((index) => products[index])
      .filter(Boolean)
      .map((product) => {
        const price = product.discount_price || product.price;
        return {
          product_id: product.id,
          name: product.name,
          price,
          quantity: 1,
          image: product.image,
          original: product.price,
        };
      });
    const subtotal = items.reduce((sum, item) => sum + item.original, 0);
    const payable = items.reduce((sum, item) => sum + item.price, 0);
    const shipping = 85000;
    const total = payable + shipping;

    const { rows } = await q(
      `INSERT INTO orders (code, user_id, status, payment_status, customer_name, phone, email,
         province, city, address, postal_code, subtotal, discount_total, shipping_cost, total,
         tracking_code, created_at)
       VALUES ($1,$2,$3,$4,'کاربر نمونه','09120000000','demo@digikilometer.ir',
         'تهران','تهران','خیابان ولیعصر، پلاک ۱۲۰، واحد ۵','1234567890',$5,$6,$7,$8,$9,
         now() - ($10 || ' days')::interval)
       RETURNING id`,
      [
        order.code,
        userId,
        order.status,
        order.payment,
        subtotal,
        subtotal - payable,
        shipping,
        total,
        order.tracking || null,
        String(order.days),
      ],
    );
    for (const item of items) {
      await q(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity, image_url)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [rows[0].id, item.product_id, item.name, item.price, item.quantity, item.image],
      );
    }
  }
}

export async function seed() {
  // users
  await q(
    `INSERT INTO users (name, email, phone, password_hash, role) VALUES
      ('مدیر دیجی کیلومتر', 'admin@digikilometer.ir', '09123456789', $1, 'admin'),
      ('کاربر نمونه', 'demo@digikilometer.ir', '09120000000', $2, 'customer')
     ON CONFLICT (email) DO NOTHING`,
    [hashPassword('Admin@1234'), hashPassword('Demo@1234')],
  );

  // categories
  for (const [slug, name, description, image, sort] of CATEGORIES) {
    await q(
      `INSERT INTO categories (slug, name, description, image_url, sort_order)
       VALUES ($1,$2,$3,$4,$5) ON CONFLICT (slug) DO NOTHING`,
      [slug, name, description, image, sort],
    );
  }

  // vehicle brands + models
  const modelIds = {};
  for (const brand of BRANDS) {
    const { rows } = await q(
      `INSERT INTO vehicle_brands (slug, name) VALUES ($1,$2)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
      [brand.slug, brand.name],
    );
    const brandId = rows[0].id;
    for (const [name, years, trims] of brand.models) {
      const existing = await q(
        'SELECT id FROM vehicle_models WHERE brand_id = $1 AND name = $2',
        [brandId, name],
      );
      let id = existing.rows[0]?.id;
      if (!id) {
        const inserted = await q(
          `INSERT INTO vehicle_models (brand_id, name, years, trims)
           VALUES ($1,$2,$3,$4) RETURNING id`,
          [brandId, name, JSON.stringify(years), JSON.stringify(trims)],
        );
        id = inserted.rows[0].id;
      }
      modelIds[name] = id;
    }
  }

  // products
  for (const p of PRODUCTS) {
    const cat = await q('SELECT id FROM categories WHERE slug = $1', [p.category]);
    const { rows } = await q(
      `INSERT INTO products
        (slug, name, category_id, sku, price, discount_price, stock, rating, review_count,
         sold_count, short_description, description, specs, features, cluster_type,
         is_featured, is_bestseller)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       ON CONFLICT (slug) DO NOTHING RETURNING id`,
      [
        p.slug,
        p.name,
        cat.rows[0]?.id,
        p.sku,
        p.price,
        p.discount,
        p.stock,
        p.rating,
        p.reviews,
        p.sold,
        p.short,
        p.description,
        JSON.stringify(p.specs.map(([label, value]) => ({ label, value }))),
        JSON.stringify(p.features),
        p.clusterType,
        p.featured,
        p.bestseller,
      ],
    );
    if (!rows[0]) continue;
    const productId = rows[0].id;

    const gallery = [
      p.image,
      '/images/product-' + (((Number(p.image.match(/\d+/)[0]) + 3) % 12) + 1) + '.jpg',
      '/images/product-' + (((Number(p.image.match(/\d+/)[0]) + 6) % 12) + 1) + '.jpg',
    ];
    for (let i = 0; i < gallery.length; i += 1) {
      await q(
        'INSERT INTO product_images (product_id, url, sort_order) VALUES ($1,$2,$3)',
        [productId, gallery[i], i],
      );
    }

    if (modelIds[p.model]) {
      await q(
        `INSERT INTO product_compatibility (product_id, model_id, year_from, year_to, trim, notes)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          productId,
          modelIds[p.model],
          p.years[0],
          p.years[1],
          p.trims.join('، '),
          'نصب بدون تغییر در سیم‌کشی کارخانه',
        ],
      );
    }
  }

  // demo reviews (approved)
  const demoUser = await q('SELECT id FROM users WHERE email = $1', [
    'demo@digikilometer.ir',
  ]);
  const productRows = await q('SELECT id, name FROM products ORDER BY id LIMIT 4');
  const sampleComments = [
    'کیفیت ساخت عالی بود، دقیقاً مطابق تصویر و کاملاً سازگار با خودرو.',
    'ارسال سریع و بسته‌بندی مناسب. نصبش ساده بود و از خریدم راضی‌ام.',
    'نمایشگر شفاف و خوانا، پیشنهاد می‌کنم.',
    'پشتیبانی خوبی داشتند و راهنمایی کامل کردند.',
  ];
  for (let i = 0; i < productRows.rows.length; i += 1) {
    const prod = productRows.rows[i];
    const exists = await q('SELECT 1 FROM reviews WHERE product_id = $1', [prod.id]);
    if (exists.rows.length) continue;
    await q(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, comment, status)
       VALUES ($1,$2,$3,$4,$5,'approved')`,
      [
        prod.id,
        demoUser.rows[0]?.id,
        ['امیر رضایی', 'سارا محمدی', 'حسین کریمی', 'مریم احمدی'][i],
        5 - (i % 2),
        sampleComments[i],
      ],
    );
  }

  // slides + banners
  const slideCount = await q('SELECT count(*)::int AS c FROM hero_slides');
  if (slideCount.rows[0].c === 0) {
    for (let i = 0; i < SLIDES.length; i += 1) {
      const s = SLIDES[i];
      await q(
        `INSERT INTO hero_slides (eyebrow, title, title_accent, description, cta_text, cta_link, image_url, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [s.eyebrow, s.title, s.accent, s.description, s.cta, s.link, s.image, i],
      );
    }
  }

  const bannerCount = await q('SELECT count(*)::int AS c FROM promotional_banners');
  if (bannerCount.rows[0].c === 0) {
    for (const b of BANNERS) {
      await q(
        `INSERT INTO promotional_banners (badge_text, title, description, cta_text, cta_link, image_url)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [b.badge, b.title, b.description, b.cta, b.link, b.image],
      );
    }
  }

  await q(
    `INSERT INTO settings (key, value) VALUES ('store', $1)
     ON CONFLICT (key) DO NOTHING`,
    [JSON.stringify(SETTINGS)],
  );
}
