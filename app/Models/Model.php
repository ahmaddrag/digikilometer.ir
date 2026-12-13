<?php
declare(strict_types=1);

namespace App\Models;

use App\Database;

/**
 * مدل پایه با عملیات مشترک PDO (جایگزین Eloquent در این پیاده‌سازی بدون فریم‌ورک).
 */
abstract class Model
{
    protected string $table = '';

    public function find(int $id): ?array
    {
        return Database::one("SELECT * FROM {$this->table} WHERE id = ?", [$id]);
    }

    public function findBy(string $column, mixed $value): ?array
    {
        return Database::one("SELECT * FROM {$this->table} WHERE {$column} = ?", [$value]);
    }

    public function all(string $orderBy = 'id ASC', array $where = []): array
    {
        $sql = "SELECT * FROM {$this->table}";
        $params = [];
        if ($where !== []) {
            $clauses = [];
            foreach ($where as $column => $value) {
                $clauses[] = "{$column} = ?";
                $params[] = $value;
            }
            $sql .= ' WHERE ' . implode(' AND ', $clauses);
        }
        $sql .= ' ORDER BY ' . $orderBy;

        return Database::all($sql, $params);
    }

    public function create(array $data): int
    {
        return Database::insert($this->table, $data);
    }

    public function update(int $id, array $data): void
    {
        if ($data === []) {
            return;
        }
        Database::update($this->table, $data, 'id = ?', [$id]);
    }

    public function delete(int $id): void
    {
        Database::query("DELETE FROM {$this->table} WHERE id = ?", [$id]);
    }

    public function count(array $where = []): int
    {
        $sql = "SELECT COUNT(*) FROM {$this->table}";
        $params = [];
        if ($where !== []) {
            $clauses = [];
            foreach ($where as $column => $value) {
                $clauses[] = "{$column} = ?";
                $params[] = $value;
            }
            $sql .= ' WHERE ' . implode(' AND ', $clauses);
        }

        return (int) Database::value($sql, $params, 0);
    }
}
