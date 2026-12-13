<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;

final class WishlistController extends Controller
{
    public function index(): void
    {
        $user = auth_user();
        $products = Database::all(
            'SELECT p.*, pi.path AS primary_image, COALESCE(NULLIF(p.discount_price, 0), p.price) AS final_price
             FROM wishlists w
             JOIN products p ON p.id = w.product_id AND p.is_active = 1
             LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
             WHERE w.user_id = ? ORDER BY w.created_at DESC',
            [(int) $user['id']]
        );

        $this->view('account/wishlist', [
            'title' => 'علاقه‌مندی‌های من | دیجی کیلومتر',
            'metaDescription' => 'محصولات مورد علاقه شما در دیجی کیلومتر.',
            'products' => $products,
            'section' => 'wishlist',
        ], 'account');
    }

    public function toggle(): void
    {
        $user = auth_user();
        $productId = (int) en_digits((string) input('product_id', '0'));
        if ($productId < 1 || !Database::one('SELECT id FROM products WHERE id = ? AND is_active = 1', [$productId])) {
            $this->json(['ok' => false, 'message' => 'محصول یافت نشد.'], 422);
        }

        $exists = Database::one('SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?', [(int) $user['id'], $productId]);
        if ($exists) {
            Database::query('DELETE FROM wishlists WHERE id = ?', [(int) $exists['id']]);
            $wished = false;
            $message = 'از علاقه‌مندی‌ها حذف شد.';
        } else {
            Database::insert('wishlists', ['user_id' => (int) $user['id'], 'product_id' => $productId]);
            $wished = true;
            $message = 'به علاقه‌مندی‌ها اضافه شد.';
        }

        $count = (int) Database::value('SELECT COUNT(*) FROM wishlists WHERE user_id = ?', [(int) $user['id']], 0);

        if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'XMLHttpRequest' || !empty($_POST['ajax'])) {
            $this->json(['ok' => true, 'wished' => $wished, 'count' => $count, 'message' => $message]);
        }

        flash_success($message);
        $this->redirect($_SERVER['HTTP_REFERER'] ?? '/account/wishlist');
    }
}
