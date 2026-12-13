<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Models\Order;

final class AccountOrderController extends Controller
{
    public function index(): void
    {
        $user = auth_user();

        $this->view('account/orders', [
            'title' => 'سفارش‌های من | دیجی کیلومتر',
            'metaDescription' => 'لیست سفارش‌های شما در دیجی کیلومتر.',
            'orders' => (new Order())->forUser((int) $user['id']),
            'section' => 'orders',
        ], 'account');
    }

    public function show(string $code): void
    {
        $user = auth_user();
        $order = Database::one('SELECT * FROM orders WHERE code = ? AND user_id = ?', [$code, (int) $user['id']]);
        if (!$order) {
            abort(404, 'سفارش مورد نظر یافت نشد.');
        }

        $this->view('account/order', [
            'title' => 'سفارش ' . $order['code'] . ' | دیجی کیلومتر',
            'metaDescription' => 'جزئیات سفارش ' . $order['code'],
            'order' => $order,
            'items' => (new Order())->items((int) $order['id']),
            'section' => 'orders',
        ], 'account');
    }
}
