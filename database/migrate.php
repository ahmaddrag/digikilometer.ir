<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/app/bootstrap.php';

use App\Database;

$pdo = Database::pdo();
$pdo->exec('CREATE TABLE IF NOT EXISTS migrations (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    migration VARCHAR(190) NOT NULL,
    applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY migrations_unique (migration)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');

$applied = array_column(Database::all('SELECT migration FROM migrations'), 'migration');
$files = glob(__DIR__ . '/migrations/*.sql') ?: [];
sort($files);

foreach ($files as $file) {
    $name = basename($file);
    if (in_array($name, $applied, true)) {
        echo "skip  {$name}\n";
        continue;
    }
    $sql = (string) file_get_contents($file);
    $statements = array_filter(array_map('trim', preg_split('/;\s*\n/', $sql) ?: []));
    foreach ($statements as $statement) {
        if ($statement === '' || str_starts_with($statement, '--')) {
            // حذف خطوط توضیح ابتدای هر دستور
            $statement = trim(preg_replace('/^--.*$/m', '', $statement) ?? '');
        }
        if ($statement !== '') {
            $pdo->exec($statement);
        }
    }
    Database::insert('migrations', ['migration' => $name]);
    echo "apply {$name}\n";
}

echo "migrations done\n";
