# دیجی کیلومتر — فروشگاه تخصصی کلاستر و صفحه کیلومتر

پیاده‌سازی کامل فروشگاه اینترنتی **دیجی کیلومتر** با **PHP 8.2 + PDO + MySQL 8** و قالب‌های سمت سرور (بدون React/TypeScript/SPA). رابط کاربری کاملاً فارسی و RTL است.

## پشته فنی

| بخش | فناوری |
| --- | --- |
| زبان | PHP 8.2 (بدون فریم‌ورک، معماری MVC سبک) |
| دیتابیس | MySQL 8 / MariaDB 10.6+ با PDO و prepared statements |
| قالب | فایل‌های PHP سمت سرور با layout/partial/component (معادل Blade) |
| CSS | CSS دست‌نویس با متغیرهای طراحی (`public/assets/css/app.css`) |
| JS | Vanilla JS (`public/assets/js/app.js`) — اسلایدر، autocomplete، AJAX سبد، فیلتر، تب‌ها |
| احراز هویت | Session + `password_hash()` / `password_verify()` با نقش `admin` / `customer` |
| پرداخت | `PaymentService` مستقل از درگاه + درایور زرین‌پال (استاب) در حالت آزمایشی |

> **یادداشت انحراف از مشخصات:** پروژه عمداً روی «PHP خالص + PDO» پیاده شده است (گزینه مجاز در مشخصات) تا بدون نیاز به Composer/فریم‌ورک روی هر هاست PHP اجرا شود. Blade با موتور قالب‌های PHP (layout/partial/component) و Tailwind با CSS دست‌نویس دارای design tokens جایگزین شده است. هیچ وابستگی npm یا Composer برای اجرا لازم نیست.

## ساختار پروژه

```
public/                 ورودی وب (index.php، assets، uploads، تصاویر نمونه)
app/
  bootstrap.php         بارگذاری env، autoloader، session، config
  Database.php          لایه PDO
  Router.php            مسیرها + میدل‌ور auth/admin/guest + CSRF
  helpers.php           toman()، fa_number()، jdate()، view()، csrf، flash…
  Models/               Product, Category, Order, Vehicle, Setting (روابط و کوئری‌ها)
  Services/             CartService, PaymentService, CompatibilityService, Payment/ZarinpalDriver
  Support/              Validator, Uploader
  Controllers/          Home, Shop, Product, Compatibility, Search, Cart, Checkout, Auth, Account, Address, Wishlist, Page, Newsletter
  Controllers/Admin/    Dashboard, Product, Category, Order, Customer, Slide, Banner, Review, Subscriber, Setting
config/                 digikilometer.php (تنظیمات فروشگاه) و pages.php (صفحات ثابت)
routes/                 web.php و admin.php
views/                  layouts, partials, components, home, shop, product, compatibility, cart, checkout, auth, account, admin, errors
database/               migrations/*.sql، migrate.php، seed.php، install.php
```

## اجرا در محیط توسعه (Docker)

```sh
docker compose -f docker-compose.base44.yml up -d --build
```

- `db` — MySQL 8 با کاراکترست `utf8mb4` (داده در volume `db_data`).
- `setup` — یک‌بار مایگریشن‌ها و داده‌های نمونه را اجرا می‌کند (`php database/install.php`).
- `web` — PHP built-in server روی پورت **۳۰۰۰** (فایل‌های `public/`).
- آپلودها در volume `uploads_data` روی `public/uploads` نگه‌داری می‌شوند.

اجرای مجدد مایگریشن/داده نمونه:

```sh
docker compose -f docker-compose.base44.yml exec -T web php database/migrate.php
docker compose -f docker-compose.base44.yml exec -T web php database/seed.php   # فقط اگر محصولات خالی باشد
```

## اجرا روی هاست PHP معمولی

1. فایل‌ها را در ریشه وب‌سرور قرار دهید و `DocumentRoot` را روی `public/` تنظیم کنید (یا `.htaccess` موجود استفاده می‌شود).
2. `.env.example` را به `.env` کپی و مقادیر دیتابیس را وارد کنید.
3. `php database/install.php` را اجرا کنید (مایگریشن + داده نمونه).
4. دسترسی نوشتن به `public/uploads` بدهید.

## حساب‌های نمونه

| نقش | ایمیل | رمز |
| --- | --- | --- |
| مدیر | `admin@digikilometer.ir` | `Admin@1234` |
| مشتری | `demo@digikilometer.ir` | `Demo@1234` |

پنل مدیریت: `/admin` — پیش از استفاده واقعی رمزها را تغییر دهید.

## پرداخت — فقط حالت آزمایشی

- درگاه بانکی واقعی متصل نیست. `PaymentService` با درایور `test` سفارش را «پرداخت‌شده (آزمایشی)» علامت می‌زند، موجودی را کسر می‌کند و کد پیگیری `TEST-…` ثبت می‌کند. هیچ مبلغی برداشت نمی‌شود.
- برای اتصال واقعی، `PAYMENT_DRIVER=zarinpal` و `ZARINPAL_MERCHANT_ID` را تنظیم کنید؛ پیاده‌سازی `ZarinpalDriver` به‌صورت استاب است و تا تکمیل callback واقعی، پرداخت موفق جعلی ثبت **نمی‌کند**.
- «پرداخت در محل» نیز به‌عنوان روش مستقل موجود است.

## داده‌های نمونه

۶ دسته‌بندی، ۱۴ محصول با مشخصات و تصاویر، ۳ اسلاید، ۲ بنر، ۷ برند و ۲۰ مدل خودرو با ردیف‌های سازگاری، ۱۵ نظر (شامل یک نظر در انتظار تأیید)، پرسش‌وپاسخ، ۴ سفارش نمونه و تنظیمات فروشگاه. تصاویر نمونه در `public/images/` قرار دارند و در پنل مدیریت با برچسب «داده‌های نمونه» مشخص شده‌اند.

## نکات امنیتی

- تمام فرم‌ها `@csrf` معادل (`csrf_field()`) دارند و روتر هر درخواست غیر GET را بررسی می‌کند.
- قیمت، جمع کل و وضعیت پرداخت هرگز از کلاینت پذیرفته نمی‌شود؛ در تراکنش سمت سرور با `SELECT … FOR UPDATE` محاسبه و موجودی کسر می‌شود.
- اعتبارسنجی سمت سرور با `App\Support\Validator` و پیام‌های فارسی.
- آپلود تصویر با بررسی MIME واقعی، محدودیت ۵ مگابایت و نام‌گذاری تصادفی.
- کوئری‌ها همگی prepared statement هستند.

## بررسی نهایی (۲۰ مورد)

| # | مورد | محل پیاده‌سازی |
| --- | --- | --- |
| ۱ | RTL و فونت Vazirmatn محلی | `views/layouts/app.php`، `public/assets/css/app.css` (`@font-face`) |
| ۲ | توکن‌های طراحی (رنگ/سایه/شعاع) | `:root` در `public/assets/css/app.css` |
| ۳ | هدر، ناوبری، جستجو و autocomplete | `views/partials/header.php`، `SearchController@suggest`، `public/assets/js/app.js` |
| ۴ | صفحه اصلی (اسلایدر، دسته‌ها، پرفروش‌ها، بنرها) | `HomeController`، `views/home.php`، `hero_slides`/`banners` |
| ۵ | فروشگاه، فیلتر، مرتب‌سازی، صفحه‌بندی (+AJAX) | `ShopController`، `views/shop/*`، `Product::paginate()` |
| ۶ | صفحه محصول با گالری، تب‌ها، نظرات، Q&A | `ProductController@show`، `views/product/show.php` |
| ۷ | جستجوی سازگاری خودرو (آبشاری) | `CompatibilityController`، `views/compatibility/*`، `Vehicle` |
| ۸ | سبد خرید (مهمان + کاربر، ادغام در ورود) | `CartService`، `views/cart/index.php`، `/cart/count` |
| ۹ | تسویه حساب با اعتبارسنجی و تراکنش | `CheckoutController`، `views/checkout/*` |
| ۱۰ | حساب کاربری، سفارش‌ها، نشانی‌ها، علاقه‌مندی | `AccountController`، `AccountOrderController`، `AddressController`، `WishlistController` |
| ۱۱ | پنل مدیریت کامل + نمودار فروش | `app/Controllers/Admin/*`، `views/admin/*`، `/admin/stats/sales` |
| ۱۲ | ۱۸+ موجودیت با مایگریشن، FK و ایندکس | `database/migrations/001…007` |
| ۱۳ | واکنش‌گرایی (۶ ستون دسته، ۴ محصول، ۲ موبایل) | `@media` در `app.css` |
| ۱۴ | انیمیشن‌ها و میکروتعامل‌ها | `@keyframes`، کلاس‌های `.reveal`/`.toast`، JS سبد و علاقه‌مندی |
| ۱۵ | سئو: title، meta، canonical، OG، JSON-LD، breadcrumb، lazy | `views/layouts/app.php`، `views/product/show.php`، `components/breadcrumbs.php` |
| ۱۶ | امنیت: CSRF، اعتبارسنجی، مجوزدهی، هش رمز | `Router.php`، `Validator`، `Controller::authorized`، `AddressController@owned` |
| ۱۷ | داده نمونه مطابق مشخصات | `database/seed.php` |
| ۱۸ | کیفیت کد: سرویس/کامپوننت/تنظیمات متمرکز | `app/Services/*`، `views/components/*`، `config/digikilometer.php` |
| ۱۹ | تاریخ شمسی، اعداد فارسی، `toman()` | `app/helpers.php` (`jdate`, `fa_number`, `toman`) |
| ۲۰ | بررسی دستی دسکتاپ/تبلت/موبایل | بخش «تست» در `AGENTS.md` |
