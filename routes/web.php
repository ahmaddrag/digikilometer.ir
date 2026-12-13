<?php
declare(strict_types=1);

use App\Controllers\AccountController;
use App\Controllers\AccountOrderController;
use App\Controllers\AddressController;
use App\Controllers\AuthController;
use App\Controllers\CartController;
use App\Controllers\CheckoutController;
use App\Controllers\CompatibilityController;
use App\Controllers\HomeController;
use App\Controllers\NewsletterController;
use App\Controllers\PageController;
use App\Controllers\ProductController;
use App\Controllers\SearchController;
use App\Controllers\ShopController;
use App\Controllers\WishlistController;

return static function (App\Router $router): void {
    $router->get('/health', static function (): void {
        header('Content-Type: text/plain; charset=utf-8');
        echo 'ok';
    });

    /* فروشگاه */
    $router->get('/', [HomeController::class, 'index']);
    $router->get('/shop', [ShopController::class, 'index']);
    $router->get('/shop/filter', [ShopController::class, 'filter']);
    $router->get('/category/{slug}', [ShopController::class, 'category']);
    $router->get('/product/{slug}', [ProductController::class, 'show']);
    $router->post('/product/{slug}/review', [ProductController::class, 'storeReview']);
    $router->post('/product/{slug}/question', [ProductController::class, 'storeQuestion']);

    /* سازگاری خودرو */
    $router->get('/compatibility', [CompatibilityController::class, 'index']);
    $router->get('/compatibility/results', [CompatibilityController::class, 'results']);
    $router->get('/vehicles/brands', [CompatibilityController::class, 'brands']);
    $router->get('/vehicles/models', [CompatibilityController::class, 'models']);
    $router->get('/vehicles/years', [CompatibilityController::class, 'years']);
    $router->get('/vehicles/trims', [CompatibilityController::class, 'trims']);

    /* جستجو */
    $router->get('/search', [SearchController::class, 'index']);
    $router->get('/search/suggest', [SearchController::class, 'suggest']);

    /* سبد خرید */
    $router->get('/cart', [CartController::class, 'index']);
    $router->post('/cart/add', [CartController::class, 'add']);
    $router->post('/cart/update', [CartController::class, 'update']);
    $router->post('/cart/remove', [CartController::class, 'remove']);
    $router->get('/cart/count', [CartController::class, 'count']);

    /* پرداخت و سفارش */
    $router->get('/checkout', [CheckoutController::class, 'index'], ['auth']);
    $router->post('/checkout', [CheckoutController::class, 'store'], ['auth']);
    $router->get('/checkout/pay/{code}', [CheckoutController::class, 'pay'], ['auth']);
    $router->post('/checkout/pay/{code}', [CheckoutController::class, 'payConfirm'], ['auth']);
    $router->get('/checkout/success/{code}', [CheckoutController::class, 'success'], ['auth']);

    /* ورود و ثبت‌نام */
    $router->get('/login', [AuthController::class, 'showLogin'], ['guest']);
    $router->post('/login', [AuthController::class, 'login'], ['guest']);
    $router->get('/register', [AuthController::class, 'showRegister'], ['guest']);
    $router->post('/register', [AuthController::class, 'register'], ['guest']);
    $router->post('/logout', [AuthController::class, 'logout']);

    /* حساب کاربری */
    $router->get('/account', [AccountController::class, 'dashboard'], ['auth']);
    $router->post('/account/profile', [AccountController::class, 'updateProfile'], ['auth']);
    $router->post('/account/password', [AccountController::class, 'updatePassword'], ['auth']);
    $router->get('/account/orders', [AccountOrderController::class, 'index'], ['auth']);
    $router->get('/account/orders/{code}', [AccountOrderController::class, 'show'], ['auth']);
    $router->get('/account/addresses', [AddressController::class, 'index'], ['auth']);
    $router->post('/account/addresses', [AddressController::class, 'store'], ['auth']);
    $router->post('/account/addresses/{id}', [AddressController::class, 'update'], ['auth']);
    $router->post('/account/addresses/{id}/delete', [AddressController::class, 'destroy'], ['auth']);
    $router->get('/account/wishlist', [WishlistController::class, 'index'], ['auth']);
    $router->post('/wishlist/toggle', [WishlistController::class, 'toggle'], ['auth']);

    /* صفحات ثابت و خبرنامه */
    $router->get('/page/{slug}', [PageController::class, 'show']);
    $router->post('/contact', [PageController::class, 'contact']);
    $router->post('/newsletter', [NewsletterController::class, 'subscribe']);
};
