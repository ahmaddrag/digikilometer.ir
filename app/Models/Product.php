<?php
declare(strict_types=1);

namespace App\Models;

use App\Database;

final class Product extends Model
{
    protected string $table = 'products';

    private const SELECT = 'SELECT p.*, pi.path AS primary_image, c.name AS category_name, c.slug AS category_slug,
            b.name AS brand_name, b.slug AS brand_slug,
            COALESCE(NULLIF(p.discount_price, 0), p.price) AS final_price
        FROM products p
        LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
        LEFT JOIN categories c ON c.id = p.category_id
        LEFT JOIN brands b ON b.id = p.brand_id';

    public function findBySlug(string $slug): ?array
    {
        return Database::one(self::SELECT . ' WHERE p.slug = ? AND p.is_active = 1', [$slug]);
    }

    public function findActive(int $id): ?array
    {
        return Database::one(self::SELECT . ' WHERE p.id = ? AND p.is_active = 1', [$id]);
    }

    public function featured(int $limit = 8): array
    {
        return Database::all(self::SELECT . ' WHERE p.is_active = 1 AND p.is_featured = 1 ORDER BY p.sold_count DESC LIMIT ' . $limit);
    }

    public function bestsellers(int $limit = 8): array
    {
        return Database::all(self::SELECT . ' WHERE p.is_active = 1 AND p.is_bestseller = 1 ORDER BY p.sold_count DESC LIMIT ' . $limit);
    }

    public function latest(int $limit = 8): array
    {
        return Database::all(self::SELECT . ' WHERE p.is_active = 1 ORDER BY p.created_at DESC, p.id DESC LIMIT ' . $limit);
    }

    public function onSale(int $limit = 8): array
    {
        return Database::all(self::SELECT . ' WHERE p.is_active = 1 AND p.discount_price > 0 AND p.discount_price < p.price
            ORDER BY (p.price - p.discount_price) / p.price DESC LIMIT ' . $limit);
    }

    public function related(array $product, int $limit = 4): array
    {
        return Database::all(
            self::SELECT . ' WHERE p.is_active = 1 AND p.id <> ? AND (p.category_id = ? OR p.brand_id = ?)
            ORDER BY p.sold_count DESC LIMIT ' . $limit,
            [(int) $product['id'], (int) $product['category_id'], (int) ($product['brand_id'] ?? 0)]
        );
    }

    /** لیست محصولات با فیلتر، مرتب‌سازی و صفحه‌بندی سمت سرور */
    public function paginate(array $filters, string $sort = 'newest', int $page = 1, int $perPage = 12): array
    {
        [$where, $params] = $this->buildWhere($filters);
        $order = $this->buildOrder($sort);

        $total = (int) Database::value(
            'SELECT COUNT(*) FROM products p LEFT JOIN categories c ON c.id = p.category_id
             LEFT JOIN brands b ON b.id = p.brand_id WHERE ' . implode(' AND ', $where),
            $params,
            0
        );

        $offset = max(0, ($page - 1) * $perPage);
        $items = Database::all(
            self::SELECT . ' WHERE ' . implode(' AND ', $where) . ' ORDER BY ' . $order . ' LIMIT ' . $perPage . ' OFFSET ' . $offset,
            $params
        );

        return [
            'items' => $items,
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => max(1, (int) ceil($total / $perPage)),
        ];
    }

    private function buildWhere(array $filters): array
    {
        $where = ['p.is_active = 1'];
        $params = [];

        if (!empty($filters['category'])) {
            $where[] = 'c.slug = ?';
            $params[] = $filters['category'];
        }
        if (!empty($filters['brand'])) {
            $where[] = 'b.slug = ?';
            $params[] = $filters['brand'];
        }
        if (!empty($filters['model'])) {
            $where[] = 'EXISTS (SELECT 1 FROM vehicle_compatibilities vc WHERE vc.product_id = p.id AND vc.vehicle_model_id = ?)';
            $params[] = (int) $filters['model'];
        }
        if (!empty($filters['cluster_type'])) {
            $where[] = 'p.cluster_type = ?';
            $params[] = $filters['cluster_type'];
        }
        if (!empty($filters['q'])) {
            $where[] = '(p.name LIKE ? OR p.sku LIKE ? OR p.short_description LIKE ?)';
            $like = '%' . $filters['q'] . '%';
            array_push($params, $like, $like, $like);
        }
        if (!empty($filters['min_price'])) {
            $where[] = 'COALESCE(NULLIF(p.discount_price, 0), p.price) >= ?';
            $params[] = (int) $filters['min_price'];
        }
        if (!empty($filters['max_price'])) {
            $where[] = 'COALESCE(NULLIF(p.discount_price, 0), p.price) <= ?';
            $params[] = (int) $filters['max_price'];
        }
        if (!empty($filters['in_stock'])) {
            $where[] = 'p.stock > 0';
        }
        if (!empty($filters['on_sale'])) {
            $where[] = 'p.discount_price > 0 AND p.discount_price < p.price';
        }

        return [$where, $params];
    }

    private function buildOrder(string $sort): string
    {
        return match ($sort) {
            'cheapest' => 'COALESCE(NULLIF(p.discount_price, 0), p.price) ASC',
            'expensive' => 'COALESCE(NULLIF(p.discount_price, 0), p.price) DESC',
            'popular' => 'p.sold_count DESC, p.rating DESC',
            'rating' => 'p.rating DESC, p.reviews_count DESC',
            'discount' => '(p.price - COALESCE(NULLIF(p.discount_price, 0), p.price)) / p.price DESC',
            default => 'p.created_at DESC, p.id DESC',
        };
    }

    public function images(int $productId): array
    {
        return Database::all('SELECT * FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC, id ASC', [$productId]);
    }

    public function specs(int $productId): array
    {
        return Database::all('SELECT * FROM product_specs WHERE product_id = ? ORDER BY sort_order ASC, id ASC', [$productId]);
    }

    public function compatibilities(int $productId): array
    {
        return Database::all(
            'SELECT vc.*, vm.name AS model_name, vb.name AS brand_name
             FROM vehicle_compatibilities vc
             JOIN vehicle_models vm ON vm.id = vc.vehicle_model_id
             JOIN vehicle_brands vb ON vb.id = vm.vehicle_brand_id
             WHERE vc.product_id = ?
             ORDER BY vb.sort_order, vm.name, vc.year',
            [$productId]
        );
    }

    public function reviews(int $productId, bool $onlyApproved = true): array
    {
        $sql = 'SELECT r.*, u.name AS user_name FROM product_reviews r
                LEFT JOIN users u ON u.id = r.user_id
                WHERE r.product_id = ?' . ($onlyApproved ? " AND r.status = 'approved'" : '') . '
                ORDER BY r.created_at DESC';

        return Database::all($sql, [$productId]);
    }

    public function questions(int $productId): array
    {
        return Database::all(
            'SELECT * FROM product_questions WHERE product_id = ? AND is_published = 1 ORDER BY created_at DESC',
            [$productId]
        );
    }

    public function clusterTypes(): array
    {
        return array_column(
            Database::all('SELECT DISTINCT cluster_type FROM products WHERE cluster_type IS NOT NULL AND cluster_type <> "" ORDER BY cluster_type'),
            'cluster_type'
        );
    }

    public function priceBounds(): array
    {
        $row = Database::one('SELECT MIN(COALESCE(NULLIF(discount_price, 0), price)) AS min_price, MAX(COALESCE(NULLIF(discount_price, 0), price)) AS max_price FROM products WHERE is_active = 1');

        return ['min' => (int) ($row['min_price'] ?? 0), 'max' => (int) ($row['max_price'] ?? 0)];
    }

    public function adminList(string $q = '', ?int $categoryId = null): array
    {
        $sql = self::SELECT . ' WHERE 1 = 1';
        $params = [];
        if ($q !== '') {
            $sql .= ' AND (p.name LIKE ? OR p.sku LIKE ?)';
            $params[] = '%' . $q . '%';
            $params[] = '%' . $q . '%';
        }
        if ($categoryId) {
            $sql .= ' AND p.category_id = ?';
            $params[] = $categoryId;
        }
        $sql .= ' ORDER BY p.id DESC';

        return Database::all($sql, $params);
    }
}
