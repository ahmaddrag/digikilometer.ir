<?php
declare(strict_types=1);

/**
 * تنها ورودی برنامه — همه درخواست‌ها از اینجا مسیریابی می‌شوند.
 */
if (PHP_SAPI === 'cli-server') {
    $requested = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    if ($requested !== '/' && is_file(__DIR__ . $requested)) {
        return false; // فایل‌های ثابت (CSS/JS/تصاویر) توسط وب‌سرور داخلی سرو می‌شوند
    }
}

require dirname(__DIR__) . '/app/bootstrap.php';

$router = new App\Router();
(require BASE_PATH . '/routes/web.php')($router);
(require BASE_PATH . '/routes/admin.php')($router);

try {
    $router->dispatch(
        $_SERVER['REQUEST_METHOD'] ?? 'GET',
        parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/'
    );
} catch (Throwable $e) {
    error_log('[digikilometer] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    abort(500, getenv('APP_DEBUG') === '1' ? $e->getMessage() : null);
} finally {
    clear_old();
}
