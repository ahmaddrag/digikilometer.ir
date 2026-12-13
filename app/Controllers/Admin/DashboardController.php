<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;
use App\Models\Order;

final class DashboardController extends Controller
{
    public function index(): void
    {
        $stats = [
            'sales' => (int) Database::value("SELECT COALESCE(SUM(total), 0) FROM orders WHERE payment_status = 'paid'", [], 0),
            'orders' => (int) Database::value('SELECT COUNT(*) FROM orders', [], 0),
            'products' => (int) Database::value('SELECT COUNT(*) FROM products', [], 0),
            'customers' => (int) Database::value("SELECT COUNT(*) FROM users WHERE role = 'customer'", [], 0),
            'pending_orders' => (int) Database::value("SELECT COUNT(*) FROM orders WHERE status IN ('pending','processing')", [], 0),
            'low_stock' => (int) Database::value('SELECT COUNT(*) FROM products WHERE is_active = 1 AND stock <= 3', [], 0),
            'pending_reviews' => (int) Database::value("SELECT COUNT(*) FROM product_reviews WHERE status = 'pending'", [], 0),
            'subscribers' => (int) Database::value('SELECT COUNT(*) FROM newsletter_subscribers', [], 0),
        ];

        $this->view('admin/dashboard', [
            'title' => 'داشبورد مدیریت | دیجی کیلومتر',
            'stats' => $stats,
            'recentOrders' => (new Order())->recent(8),
            'lowStockProducts' => Database::all('SELECT id, name, sku, stock FROM products WHERE is_active = 1 AND stock <= 3 ORDER BY stock ASC, id DESC LIMIT 8'),
            'salesSeries' => $this->salesSeries(),
            'pendingReviews' => Database::all(
                "SELECT r.*, p.name AS product_name FROM product_reviews r JOIN products p ON p.id = r.product_id
                 WHERE r.status = 'pending' ORDER BY r.created_at DESC LIMIT 5"
            ),
            'section' => 'dashboard',
        ], 'admin');
    }

    /** خروجی JSON برای نمودار فروش (۱۴ روز اخیر) */
    public function sales(): void
    {
        $series = $this->salesSeries();
        $this->json([
            'labels' => array_column($series, 'label'),
            'values' => array_column($series, 'total'),
            'orders' => array_column($series, 'orders'),
        ]);
    }

    private function salesSeries(): array
    {
        $rows = Database::all(
            "SELECT DATE(created_at) AS day, SUM(total) AS total, COUNT(*) AS orders
             FROM orders
             WHERE payment_status = 'paid' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
             GROUP BY DATE(created_at)"
        );
        $map = [];
        foreach ($rows as $row) {
            $map[$row['day']] = $row;
        }

        $series = [];
        for ($i = 13; $i >= 0; $i--) {
            $date = date('Y-m-d', strtotime('-' . $i . ' days'));
            $series[] = [
                'day' => $date,
                'label' => jdate($date),
                'total' => (int) ($map[$date]['total'] ?? 0),
                'orders' => (int) ($map[$date]['orders'] ?? 0),
            ];
        }

        return $series;
    }
}
