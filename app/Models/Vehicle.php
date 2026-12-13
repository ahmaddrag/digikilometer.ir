<?php
declare(strict_types=1);

namespace App\Models;

use App\Database;

final class Vehicle extends Model
{
    protected string $table = 'vehicle_models';

    public function brands(): array
    {
        return Database::all(
            'SELECT vb.*, (SELECT COUNT(*) FROM vehicle_models vm WHERE vm.vehicle_brand_id = vb.id) AS models_count
             FROM vehicle_brands vb ORDER BY vb.sort_order ASC, vb.name ASC'
        );
    }

    public function models(?int $brandId = null): array
    {
        if ($brandId) {
            return Database::all('SELECT * FROM vehicle_models WHERE vehicle_brand_id = ? ORDER BY name ASC', [$brandId]);
        }

        return Database::all('SELECT vm.*, vb.name AS brand_name FROM vehicle_models vm JOIN vehicle_brands vb ON vb.id = vm.vehicle_brand_id ORDER BY vb.sort_order, vm.name');
    }

    public function findModel(int $modelId): ?array
    {
        return Database::one('SELECT vm.*, vb.name AS brand_name FROM vehicle_models vm JOIN vehicle_brands vb ON vb.id = vm.vehicle_brand_id WHERE vm.id = ?', [$modelId]);
    }

    /** سال‌های تولید یک مدل بر اساس بازه ذخیره‌شده (نزولی) */
    public function years(int $modelId): array
    {
        $model = Database::one('SELECT year_start, year_end FROM vehicle_models WHERE id = ?', [$modelId]);
        if (!$model) {
            return [];
        }
        $years = [];
        for ($year = (int) $model['year_end']; $year >= (int) $model['year_start']; $year--) {
            $years[] = $year;
        }

        return $years;
    }

    /** تیپ‌های موجود برای یک مدل (ستون JSON) */
    public function trims(int $modelId, ?int $year = null): array
    {
        $model = Database::one('SELECT trims FROM vehicle_models WHERE id = ?', [$modelId]);
        $trims = json_decode((string) ($model['trims'] ?? '[]'), true);
        if (!is_array($trims)) {
            return [];
        }
        if ($year) {
            $rows = Database::all(
                'SELECT DISTINCT trim FROM vehicle_compatibilities WHERE vehicle_model_id = ? AND year = ? AND trim IS NOT NULL',
                [$modelId, $year]
            );
            $available = array_filter(array_column($rows, 'trim'));
            if ($available !== []) {
                return array_values(array_intersect($trims, $available)) ?: $trims;
            }
        }

        return $trims;
    }

    /** محصولات سازگار با مدل/سال/تیپ انتخاب‌شده */
    public function compatibleProducts(int $modelId, ?int $year = null, ?string $trim = null): array
    {
        $sql = 'SELECT DISTINCT p.*, pi.path AS primary_image, c.name AS category_name, c.slug AS category_slug,
                       COALESCE(NULLIF(p.discount_price, 0), p.price) AS final_price
                FROM products p
                JOIN vehicle_compatibilities vc ON vc.product_id = p.id
                LEFT JOIN product_images pi ON pi.product_id = p.id AND pi.is_primary = 1
                LEFT JOIN categories c ON c.id = p.category_id
                WHERE p.is_active = 1 AND vc.vehicle_model_id = ?';
        $params = [$modelId];

        if ($year) {
            $sql .= ' AND vc.year = ?';
            $params[] = $year;
        }
        if ($trim !== null && $trim !== '') {
            $sql .= ' AND (vc.trim = ? OR vc.trim IS NULL OR vc.trim = "")';
            $params[] = $trim;
        }
        $sql .= ' ORDER BY p.sold_count DESC';

        return Database::all($sql, $params);
    }

    public function compatibilityCount(int $productId): int
    {
        return (int) Database::value('SELECT COUNT(*) FROM vehicle_compatibilities WHERE product_id = ?', [$productId], 0);
    }
}
