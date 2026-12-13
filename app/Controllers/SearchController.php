<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Database;

final class SearchController extends Controller
{
    public function index(): void
    {
        $query = trim((string) ($_GET['q'] ?? ''));
        if ($query === '') {
            $this->redirect('/shop');
        }
        $this->redirect('/shop?q=' . urlencode($query));
    }

    /** پیشنهادهای زنده جستجو (JSON) */
    public function suggest(): void
    {
        $query = trim((string) ($_GET['q'] ?? ''));
        if (mb_strlen($query) < 2) {
            $this->json(['products' => [], 'categories' => [], 'vehicles' => []]);
        }

        $like = '%' . $query . '%';

        $products = Database::all(
            'SELECT p.id, p.name, p.slug, p.price, p.discount_price, p.stock,
                    (SELECT path FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) AS image
             FROM products p
             WHERE p.is_active = 1 AND (p.name LIKE ? OR p.sku LIKE ?)
             ORDER BY p.sold_count DESC LIMIT 6',
            [$like, $like]
        );

        $categories = Database::all(
            'SELECT name, slug FROM categories WHERE is_active = 1 AND name LIKE ? LIMIT 3',
            [$like]
        );

        $vehicles = Database::all(
            'SELECT vm.id, vm.name, vb.name AS brand_name FROM vehicle_models vm
             JOIN vehicle_brands vb ON vb.id = vm.vehicle_brand_id
             WHERE vm.name LIKE ? OR vb.name LIKE ? LIMIT 4',
            [$like, $like]
        );

        $this->json([
            'products' => array_map(static fn ($p) => [
                'id' => (int) $p['id'],
                'name' => $p['name'],
                'slug' => $p['slug'],
                'url' => url('/product/' . $p['slug']),
                'image' => $p['image'] ?: '/images/product-1.jpg',
                'price' => toman(product_price($p)),
                'old_price' => (int) $p['discount_price'] > 0 ? toman($p['price']) : null,
                'available' => (int) $p['stock'] > 0,
            ], $products),
            'categories' => array_map(static fn ($c) => [
                'name' => $c['name'],
                'url' => url('/category/' . $c['slug']),
            ], $categories),
            'vehicles' => array_map(static fn ($v) => [
                'id' => (int) $v['id'],
                'name' => $v['brand_name'] . ' — ' . $v['name'],
                'url' => url('/compatibility/results?model=' . $v['id']),
            ], $vehicles),
        ]);
    }
}
