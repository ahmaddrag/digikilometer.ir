<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Controllers\Controller;
use App\Database;

final class CustomerController extends Controller
{
    public function index(): void
    {
        $customers = Database::all(
            "SELECT u.*,
                    (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders_count,
                    (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.user_id = u.id AND o.payment_status = 'paid') AS total_spent
             FROM users u WHERE u.role = 'customer' ORDER BY u.created_at DESC"
        );

        $this->view('admin/customers/index', [
            'title' => 'مدیریت مشتریان | دیجی کیلومتر',
            'customers' => $customers,
            'section' => 'customers',
        ], 'admin');
    }

    public function show(string $id): void
    {
        $customer = Database::one("SELECT * FROM users WHERE id = ? AND role = 'customer'", [(int) $id]);
        if (!$customer) {
            abort(404, 'مشتری یافت نشد.');
        }

        $this->view('admin/customers/show', [
            'title' => 'مشتری ' . $customer['name'] . ' | دیجی کیلومتر',
            'customer' => $customer,
            'orders' => Database::all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [(int) $id]),
            'addresses' => Database::all('SELECT * FROM addresses WHERE user_id = ?', [(int) $id]),
            'section' => 'customers',
        ], 'admin');
    }
}
