<?php
declare(strict_types=1);

namespace App\Services;

use App\Database;

/**
 * سبد خرید: مهمان در session، کاربر واردشده در جدول carts/cart_items.
 * ادغام سبد مهمان با سبد کاربر در زمان ورود انجام می‌شود.
 */
final class CartService
{
    private const SESSION_KEY = 'cart';

    /** @return array<int,int> product_id => quantity */
    public static function raw(): array
    {
        $user = auth_user();
        if (!$user) {
            return $_SESSION[self::SESSION_KEY] ?? [];
        }

        $cartId = self::cartId((int) $user['id']);
        if (!$cartId) {
            return [];
        }
        $rows = Database::all('SELECT product_id, quantity FROM cart_items WHERE cart_id = ?', [$cartId]);

        return array_map('intval', array_column($rows, 'quantity', 'product_id'));
    }

    /** @return array<int, array{product: array, quantity: int, line_total: int}> */
    public static function items(): array
    {
        $raw = self::raw();
        if ($raw === []) {
            return [];
        }
        $ids = array_keys($raw);
        $placeholders = implode(', ', array_fill(0, count($ids), '?'));
        $products = Database::all(
            'SELECT p.*, pi.path AS primary_image, COALESCE(NULLIF(p.discount_price, 0), p.price) AS final_price
             FROM products p LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
             WHERE p.id IN (' . $placeholders . ') AND p.is_active = 1',
            $ids
        );

        $items = [];
        foreach ($products as $product) {
            $quantity = (int) ($raw[(int) $product['id']] ?? 0);
            if ($quantity < 1) {
                continue;
            }
            $items[] = [
                'product' => $product,
                'quantity' => $quantity,
                'line_total' => product_price($product) * $quantity,
            ];
        }

        return $items;
    }

    public static function count(): int
    {
        return array_sum(self::raw());
    }

    public static function add(int $productId, int $quantity = 1): bool
    {
        $product = Database::one('SELECT id, stock FROM products WHERE id = ? AND is_active = 1', [$productId]);
        if (!$product || (int) $product['stock'] < 1) {
            return false;
        }
        $quantity = max(1, $quantity);
        $user = auth_user();

        if (!$user) {
            $current = (int) ($_SESSION[self::SESSION_KEY][$productId] ?? 0);
            $_SESSION[self::SESSION_KEY][$productId] = min((int) $product['stock'], $current + $quantity);

            return true;
        }

        $cartId = self::ensureCart((int) $user['id']);
        $existing = Database::one('SELECT quantity FROM cart_items WHERE cart_id = ? AND product_id = ?', [$cartId, $productId]);
        $newQuantity = min((int) $product['stock'], (int) ($existing['quantity'] ?? 0) + $quantity);
        Database::query(
            'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)',
            [$cartId, $productId, $newQuantity]
        );

        return true;
    }

    public static function setQuantity(int $productId, int $quantity): void
    {
        $user = auth_user();
        if (!$user) {
            if ($quantity < 1) {
                unset($_SESSION[self::SESSION_KEY][$productId]);
            } else {
                $_SESSION[self::SESSION_KEY][$productId] = $quantity;
            }

            return;
        }

        $cartId = self::ensureCart((int) $user['id']);
        if ($quantity < 1) {
            Database::query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [$cartId, $productId]);

            return;
        }
        Database::query(
            'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)',
            [$cartId, $productId, $quantity]
        );
    }

    public static function remove(int $productId): void
    {
        self::setQuantity($productId, 0);
    }

    public static function clear(): void
    {
        unset($_SESSION[self::SESSION_KEY]);
        $user = auth_user();
        if ($user) {
            $cartId = self::cartId((int) $user['id']);
            if ($cartId) {
                Database::query('DELETE FROM cart_items WHERE cart_id = ?', [$cartId]);
            }
        }
    }

    public static function mergeGuestCart(int $userId): void
    {
        $guest = $_SESSION[self::SESSION_KEY] ?? [];
        unset($_SESSION[self::SESSION_KEY]);
        if ($guest === []) {
            return;
        }
        $cartId = self::ensureCart($userId);
        foreach ($guest as $productId => $quantity) {
            $stock = (int) Database::value('SELECT stock FROM products WHERE id = ?', [(int) $productId], 0);
            if ($stock < 1) {
                continue;
            }
            Database::query(
                'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE quantity = LEAST(quantity + VALUES(quantity), ?)',
                [$cartId, (int) $productId, min($stock, (int) $quantity), $stock]
            );
        }
    }

    public static function subtotal(): int
    {
        return array_sum(array_column(self::items(), 'line_total'));
    }

    public static function shippingCost(?string $method = null): int
    {
        $methods = config('shipping.methods', []);
        $method = $method ?: 'post';
        $cost = (int) ($methods[$method]['cost'] ?? config('shipping.cost', 0));
        $threshold = (int) config('shipping.free_threshold', 0);
        $subtotal = self::subtotal();

        if ($subtotal <= 0) {
            return 0;
        }
        if ($threshold > 0 && $subtotal >= $threshold) {
            return 0;
        }

        return $cost;
    }

    private static function cartId(int $userId): ?int
    {
        $id = Database::value('SELECT id FROM carts WHERE user_id = ?', [$userId]);

        return $id === null ? null : (int) $id;
    }

    private static function ensureCart(int $userId): int
    {
        $id = self::cartId($userId);
        if ($id) {
            return $id;
        }

        return Database::insert('carts', ['user_id' => $userId, 'session_id' => session_id()]);
    }
}
