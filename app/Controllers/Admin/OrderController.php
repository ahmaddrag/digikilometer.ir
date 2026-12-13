<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;
use App\Models\Order;

final class OrderController extends Controller
{
    public function index(): void
    {
        $status = trim((string) ($_GET['status'] ?? ''));
        $query = trim((string) ($_GET['q'] ?? ''));

        $this->view('admin/orders/index', [
            'title' => 'مدیریت سفارش‌ها | دیجی کیلومتر',
            'orders' => (new Order())->adminList($status !== '' ? $status : null, $query),
            'statuses' => Order::STATUSES,
            'paymentStatuses' => Order::PAYMENT_STATUSES,
            'status' => $status,
            'query' => $query,
            'section' => 'orders',
        ], 'admin');
    }

    public function show(string $id): void
    {
        $order = (new Order())->find((int) $id);
        if (!$order) {
            abort(404, 'سفارش یافت نشد.');
        }

        $this->view('admin/orders/show', [
            'title' => 'سفارش ' . $order['code'] . ' | دیجی کیلومتر',
            'order' => $order,
            'items' => (new Order())->items((int) $order['id']),
            'customer' => $order['user_id'] ? Database::one('SELECT * FROM users WHERE id = ?', [(int) $order['user_id']]) : null,
            'statuses' => Order::STATUSES,
            'paymentStatuses' => Order::PAYMENT_STATUSES,
            'section' => 'orders',
        ], 'admin');
    }

    public function updateStatus(string $id): void
    {
        $order = (new Order())->find((int) $id);
        if (!$order) {
            abort(404, 'سفارش یافت نشد.');
        }

        $status = (string) input('status', $order['status']);
        $paymentStatus = (string) input('payment_status', $order['payment_status']);
        if (!array_key_exists($status, Order::STATUSES) || !array_key_exists($paymentStatus, Order::PAYMENT_STATUSES)) {
            flash_error('وضعیت انتخاب‌شده معتبر نیست.');
            $this->redirect('/admin/orders/' . (int) $id);
        }

        $update = [
            'status' => $status,
            'payment_status' => $paymentStatus,
            'tracking_code' => trim((string) input('tracking_code')) ?: null,
            'admin_note' => trim((string) input('admin_note')) ?: null,
        ];

        /* با لغو سفارش، موجودی محصولات بازگردانده می‌شود */
        if ($status === 'cancelled' && $order['status'] !== 'cancelled') {
            foreach ((new Order())->items((int) $id) as $item) {
                if ($item['product_id']) {
                    Database::query(
                        'UPDATE products SET stock = stock + ?, sold_count = GREATEST(sold_count - ?, 0) WHERE id = ?',
                        [(int) $item['quantity'], (int) $item['quantity'], (int) $item['product_id']]
                    );
                }
            }
        }

        Database::update('orders', $update, 'id = ?', [(int) $id]);
        flash_success('سفارش به‌روزرسانی شد.');
        $this->redirect('/admin/orders/' . (int) $id);
    }
}
