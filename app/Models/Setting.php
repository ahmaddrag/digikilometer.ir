<?php
declare(strict_types=1);

namespace App\Models;

use App\Database;

final class Setting extends Model
{
    protected string $table = 'settings';
    private static ?array $cache = null;

    public static function allValues(): array
    {
        if (self::$cache === null) {
            $rows = Database::all('SELECT setting_key, setting_value FROM settings');
            self::$cache = array_column($rows, 'setting_value', 'setting_key');
        }

        return self::$cache;
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        $all = self::allValues();
        $value = $all[$key] ?? null;

        return ($value === null || $value === '') ? $default : $value;
    }

    public static function set(string $key, mixed $value, string $group = 'general'): void
    {
        Database::query(
            'INSERT INTO settings (setting_key, setting_value, setting_group) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), setting_group = VALUES(setting_group)',
            [$key, (string) $value, $group]
        );
        self::$cache = null;
    }

    public static function forget(): void
    {
        self::$cache = null;
    }
}
