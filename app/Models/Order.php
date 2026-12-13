<?php
declare(strict_types=1);

namespace App\Models;

use App\Database;

final class Order extends Model
{
    protected string $table = 'orders';

    public const STATUSES = [
        'pending' => 'در انتظار پرداخت',
        'processing' => 'در حال پردازش',
        'shipped' => 'ارسال شده',
        'delivered' => 'تحویل داده شده',
        'cancelled' => 'لغو شده',
    ];

    public const PAYMENT_STATUSES = [
        'unpaid' => 'پرداخت‌نشده',
        'paid' => 'پرداخت‌شده',
        'refunded' => 'بازگشت داده شده',
    ];

    public static function generateCode(): string
    {
        return 'DK-' . date('ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));
    }

    public function findByCode(string $code): ?array
    {
        return Database::one('SELECT * FROM orders WHERE code = ?', [$code]);
    }

    public function items(int $orderId): array
    {
        return Database::all('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC', [$orderId]);
    }

    public function forUser(int $userId): array
    {
        return Database::all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [$userId]);
    }

    public function recent(int $limit = 8): array
    {
        return Database::all(
            'SELECT o.*, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS items_count
             FROM orders o ORDER BY o.created_at DESC LIMIT ' . $limit
        );
    }

    public function adminList(?string $status = null, string $q = ''): array
    {
        $sql = 'SELECT o.*, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS items_count FROM orders o WHERE 1 = 1';
        $params = [];
        if ($status) {
            $sql .= ' AND o.status = ?';
            $params[] = $status;
        }
        if ($q !== '') {
            $sql .= ' AND (o.code LIKE ? OR o.customer_name LIKE ? OR o.phone LIKE ?)';
            $params[] = '%' . $q . '%';
            $params[] = '%' . $q . '%';
            $params[] = '%' . $q . '%';
        }
        $sql .= ' ORDER BY o.created_at DESC LIMIT 200';

        return Database::all($sql, $params);
    }
}
