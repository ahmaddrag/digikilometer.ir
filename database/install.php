<?php
declare(strict_types=1);

/**
 * نصب کامل: اجرای مایگریشن‌ها و سپس داده‌های نمونه.
 * اجرا: php database/install.php
 */
require __DIR__ . '/migrate.php';
require __DIR__ . '/seed.php';
