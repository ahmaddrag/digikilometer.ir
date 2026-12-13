<?php
declare(strict_types=1);

use App\Controllers\Admin\BannerController;
use App\Controllers\Admin\CategoryController;
use App\Controllers\Admin\CustomerController;
use App\Controllers\Admin\DashboardController;
use App\Controllers\Admin\OrderController;
use App\Controllers\Admin\ProductController;
use App\Controllers\Admin\ReviewController;
use App\Controllers\Admin\SettingController;
use App\Controllers\Admin\SlideController;
use App\Controllers\Admin\SubscriberController;

return static function (App\Router $router): void {
    $admin = ['admin'];

    $router->get('/admin', [DashboardController::class, 'index'], $admin);
    $router->get('/admin/stats/sales', [DashboardController::class, 'sales'], $admin);

    /* محصولات */
    $router->get('/admin/products', [ProductController::class, 'index'], $admin);
    $router->get('/admin/products/create', [ProductController::class, 'create'], $admin);
    $router->post('/admin/products', [ProductController::class, 'store'], $admin);
    $router->get('/admin/products/{id}/edit', [ProductController::class, 'edit'], $admin);
    $router->post('/admin/products/{id}', [ProductController::class, 'update'], $admin);
    $router->post('/admin/products/{id}/delete', [ProductController::class, 'destroy'], $admin);
    $router->post('/admin/products/{id}/images/{image}/delete', [ProductController::class, 'destroyImage'], $admin);

    /* دسته‌بندی‌ها */
    $router->get('/admin/categories', [CategoryController::class, 'index'], $admin);
    $router->post('/admin/categories', [CategoryController::class, 'store'], $admin);
    $router->post('/admin/categories/{id}', [CategoryController::class, 'update'], $admin);
    $router->post('/admin/categories/{id}/delete', [CategoryController::class, 'destroy'], $admin);

    /* سفارش‌ها */
    $router->get('/admin/orders', [OrderController::class, 'index'], $admin);
    $router->get('/admin/orders/{id}', [OrderController::class, 'show'], $admin);
    $router->post('/admin/orders/{id}/status', [OrderController::class, 'updateStatus'], $admin);

    /* مشتریان */
    $router->get('/admin/customers', [CustomerController::class, 'index'], $admin);
    $router->get('/admin/customers/{id}', [CustomerController::class, 'show'], $admin);

    /* اسلایدها و بنرها */
    $router->get('/admin/slides', [SlideController::class, 'index'], $admin);
    $router->post('/admin/slides', [SlideController::class, 'store'], $admin);
    $router->post('/admin/slides/{id}', [SlideController::class, 'update'], $admin);
    $router->post('/admin/slides/{id}/delete', [SlideController::class, 'destroy'], $admin);

    $router->get('/admin/banners', [BannerController::class, 'index'], $admin);
    $router->post('/admin/banners', [BannerController::class, 'store'], $admin);
    $router->post('/admin/banners/{id}', [BannerController::class, 'update'], $admin);
    $router->post('/admin/banners/{id}/delete', [BannerController::class, 'destroy'], $admin);

    /* نظرات و خبرنامه */
    $router->get('/admin/reviews', [ReviewController::class, 'index'], $admin);
    $router->post('/admin/reviews/{id}/approve', [ReviewController::class, 'approve'], $admin);
    $router->post('/admin/reviews/{id}/reject', [ReviewController::class, 'reject'], $admin);
    $router->post('/admin/reviews/{id}/delete', [ReviewController::class, 'destroy'], $admin);

    $router->get('/admin/subscribers', [SubscriberController::class, 'index'], $admin);
    $router->post('/admin/subscribers/{id}/delete', [SubscriberController::class, 'destroy'], $admin);

    /* تنظیمات */
    $router->get('/admin/settings', [SettingController::class, 'index'], $admin);
    $router->post('/admin/settings', [SettingController::class, 'update'], $admin);
};
