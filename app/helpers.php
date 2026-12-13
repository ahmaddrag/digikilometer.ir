<?php
declare(strict_types=1);

use App\Database;

/* -------------------------------------------------------------------------
 |  خروجی و قالب
 * ---------------------------------------------------------------------- */

function e(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function config(string $key, mixed $default = null): mixed
{
    $config = $GLOBALS['__dk_config'] ?? [];
    foreach (explode('.', $key) as $segment) {
        if (!is_array($config) || !array_key_exists($segment, $config)) {
            return $default;
        }
        $config = $config[$segment];
    }

    return $config;
}

function render_template(string $template, array $data = []): string
{
    $file = VIEW_PATH . '/' . str_replace('.', '/', $template) . '.php';
    if (!is_file($file)) {
        throw new RuntimeException('قالب یافت نشد: ' . $template);
    }
    extract($data, EXTR_SKIP);
    ob_start();
    require $file;

    return (string) ob_get_clean();
}

function view(string $template, array $data = [], string $layout = 'app'): string
{
    $content = render_template($template, $data);
    if ($layout === '') {
        return $content;
    }
    $data['content'] = $content;

    return render_template('layouts.' . $layout, $data);
}

function partial(string $template, array $data = []): void
{
    echo render_template('partials.' . $template, $data);
}

function component(string $name, array $data = []): string
{
    return render_template('components.' . $name, $data);
}

function url(string $path = '/'): string
{
    $path = '/' . ltrim($path, '/');

    return $path === '/' ? '/' : rtrim($path, '/');
}

function asset(string $path): string
{
    $path = '/' . ltrim($path, '/');
    $file = PUBLIC_PATH . $path;
    $version = is_file($file) ? '?v=' . filemtime($file) : '';

    return $path . $version;
}

function redirect(string $path): never
{
    header('Location: ' . url($path), true, 302);
    exit;
}

function current_path(): string
{
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

    return rtrim($path, '/') ?: '/';
}

function is_active_path(string $path, string $class = 'is-active'): string
{
    $current = current_path();
    $path = url($path);
    $match = $path === '/' ? $current === '/' : str_starts_with($current, $path);

    return $match ? $class : '';
}

function abort(int $status, ?string $message = null): never
{
    http_response_code($status);
    $titles = [
        403 => 'دسترسی غیرمجاز',
        404 => 'صفحه پیدا نشد',
        419 => 'نشست منقضی شده',
        500 => 'خطای سرور',
    ];
    echo view('errors/error', [
        'status' => $status,
        'title' => $titles[$status] ?? 'خطا',
        'message' => $message ?? 'متأسفانه درخواست شما قابل انجام نیست.',
        'layout' => 'app',
    ]);
    exit;
}

/* -------------------------------------------------------------------------
 |  اعداد، قیمت و تاریخ شمسی
 * ---------------------------------------------------------------------- */

function fa_number(mixed $value, int $decimals = 0): string
{
    $string = number_format((float) $value, $decimals, '.', ',');
    $string = str_replace([',', '.'], ['٬', '٫'], $string);

    return strtr($string, [
        '0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴',
        '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹',
    ]);
}

function fa_digits(string $value): string
{
    return strtr($value, [
        '0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴',
        '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹',
    ]);
}

function en_digits(mixed $value): string
{
    $value = strtr((string) $value, [
        '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4',
        '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
        '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
        '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
    ]);

    return str_replace(['٬', ',', ' '], '', $value);
}

function toman(mixed $amount): string
{
    return fa_number((float) $amount) . ' تومان';
}

/** تبدیل تاریخ میلادی به شمسی */
function gregorian_to_jalali(int $gy, int $gm, int $gd): array
{
    $gDaysInMonth = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    $gy2 = ($gm > 2) ? ($gy + 1) : $gy;
    $days = 355666 + (365 * $gy) + intdiv($gy2 + 3, 4) - intdiv($gy2 + 99, 100)
        + intdiv($gy2 + 399, 400) + $gd + $gDaysInMonth[$gm - 1];
    $jy = -1595 + (33 * intdiv($days, 12053));
    $days %= 12053;
    $jy += 4 * intdiv($days, 1461);
    $days %= 1461;
    if ($days > 365) {
        $jy += intdiv($days - 1, 365);
        $days = ($days - 1) % 365;
    }
    if ($days < 186) {
        $jm = 1 + intdiv($days, 31);
        $jd = 1 + ($days % 31);
    } else {
        $jm = 7 + intdiv($days - 186, 30);
        $jd = 1 + (($days - 186) % 30);
    }

    return [$jy, $jm, $jd];
}

function jdate(?string $datetime, bool $withTime = false): string
{
    if (!$datetime) {
        return '—';
    }
    $timestamp = strtotime($datetime);
    if ($timestamp === false) {
        return '—';
    }
    $months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
    [$jy, $jm, $jd] = gregorian_to_jalali((int) date('Y', $timestamp), (int) date('n', $timestamp), (int) date('j', $timestamp));
    $out = fa_digits((string) $jd) . ' ' . $months[$jm - 1] . ' ' . fa_digits((string) $jy);
    if ($withTime) {
        $out .= ' — ' . fa_digits(date('H:i', $timestamp));
    }

    return $out;
}

function slugify(string $text): string
{
    $text = trim(strip_tags($text));
    $text = str_replace(['ي', 'ك', 'ۀ', 'ة', 'أ', 'إ', 'آ', 'ٱ'], ['ی', 'ک', 'ه', 'ه', 'ا', 'ا', 'ا', 'ا'], $text);
    $text = preg_replace('/[^\p{L}\p{N}]+/u', '-', $text) ?? '';
    $text = trim($text, '-');
    $text = preg_replace('/-+/', '-', $text) ?? '';

    return $text !== '' ? mb_strtolower($text) : 'item-' . substr(md5(uniqid('', true)), 0, 6);
}

/* -------------------------------------------------------------------------
 |  اعتبارسنجی فرم، CSRF، پیام‌های فلش و ورودی قدیمی
 * ---------------------------------------------------------------------- */

function csrf_token(): string
{
    if (empty($_SESSION['_csrf'])) {
        $_SESSION['_csrf'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['_csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="_token" value="' . e(csrf_token()) . '">';
}

function csrf_verify(): bool
{
    $token = $_POST['_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

    return is_string($token) && $token !== '' && hash_equals(csrf_token(), $token);
}

function flash(string $key, ?string $value = null): ?string
{
    if ($value !== null) {
        $_SESSION['_flash'][$key] = $value;

        return null;
    }
    $message = $_SESSION['_flash'][$key] ?? null;
    unset($_SESSION['_flash'][$key]);

    return $message;
}

function flash_error(string $message): void
{
    flash('error', $message);
}

function flash_success(string $message): void
{
    flash('success', $message);
}

function old(string $key, mixed $default = ''): mixed
{
    return $_SESSION['_old'][$key] ?? $default;
}

function remember_old(array $data): void
{
    unset($data['_token'], $data['password'], $data['password_confirmation'], $data['current_password']);
    $_SESSION['_old'] = $data;
}

function clear_old(): void
{
    unset($_SESSION['_old']);
}

function errors(): array
{
    return $_SESSION['_errors'] ?? [];
}

function error_for(string $field): ?string
{
    return $_SESSION['_errors'][$field] ?? null;
}

function with_errors(array $errors): void
{
    $_SESSION['_errors'] = $errors;
}

function input(string $key, mixed $default = null): mixed
{
    $value = $_POST[$key] ?? $_GET[$key] ?? $default;

    return is_string($value) ? trim($value) : $value;
}

/* -------------------------------------------------------------------------
 |  احراز هویت و دسترسی
 * ---------------------------------------------------------------------- */

function auth_user(): ?array
{
    static $resolved = false;
    static $user = null;
    if ($resolved) {
        return $user;
    }
    $resolved = true;
    $id = $_SESSION['user_id'] ?? null;
    if (!$id) {
        return $user = null;
    }
    $user = Database::one('SELECT * FROM users WHERE id = ? AND is_active = 1', [(int) $id]);
    if (!$user) {
        unset($_SESSION['user_id']);
    }

    return $user;
}

function is_admin(): bool
{
    $user = auth_user();

    return $user !== null && $user['role'] === 'admin';
}

function login_user(array $user): void
{
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    \App\Services\CartService::mergeGuestCart((int) $user['id']);
}

function logout_user(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', (bool) $params['secure'], (bool) $params['httponly']);
    }
    session_destroy();
}

/* -------------------------------------------------------------------------
 |  محصول و سبد خرید
 * ---------------------------------------------------------------------- */

function product_price(array $product): int
{
    $discount = (int) ($product['discount_price'] ?? 0);
    $price = (int) ($product['price'] ?? 0);

    return ($discount > 0 && $discount < $price) ? $discount : $price;
}

function discount_percent(array $product): int
{
    $price = (int) ($product['price'] ?? 0);
    $discount = (int) ($product['discount_price'] ?? 0);
    if ($price <= 0 || $discount <= 0 || $discount >= $price) {
        return 0;
    }

    return (int) round((1 - ($discount / $price)) * 100);
}

function product_image(array $product, ?string $path = null): string
{
    $path = $path ?? ($product['primary_image'] ?? $product['image'] ?? null);

    return $path ?: '/images/product-1.jpg';
}

function cart_count(): int
{
    return \App\Services\CartService::count();
}

function wishlist_ids(): array
{
    $user = auth_user();
    if (!$user) {
        return [];
    }
    static $ids = null;
    if ($ids === null) {
        $ids = array_map(
            static fn ($row) => (int) $row['product_id'],
            Database::all('SELECT product_id FROM wishlists WHERE user_id = ?', [(int) $user['id']])
        );
    }

    return $ids;
}

function setting(string $key, mixed $default = null): mixed
{
    return \App\Models\Setting::get($key, $default);
}

function star_rating(float $rating): string
{
    $rating = max(0, min(5, $rating));

    return component('rating-stars', ['rating' => $rating]);
}
