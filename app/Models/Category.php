<?php
declare(strict_types=1);

namespace App\Models;

use App\Database;

final class Category extends Model
{
    protected string $table = 'categories';

    public function allActive(): array
    {
        return Database::all(
            'SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS products_count
             FROM categories c WHERE c.is_active = 1 ORDER BY c.sort_order ASC, c.id ASC'
        );
    }

    public function adminList(): array
    {
        return Database::all(
            'SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS products_count
             FROM categories c ORDER BY c.sort_order ASC, c.id ASC'
        );
    }

    public function findBySlug(string $slug): ?array
    {
        return Database::one('SELECT * FROM categories WHERE slug = ? AND is_active = 1', [$slug]);
    }

    public function options(): array
    {
        return Database::all('SELECT id, name FROM categories ORDER BY sort_order ASC, name ASC');
    }
}
